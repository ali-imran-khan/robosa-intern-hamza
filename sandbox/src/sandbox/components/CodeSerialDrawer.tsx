import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Blocks,
  Check,
  ChevronDown,
  ChevronUp,
  Columns2,
  Copy,
  Cpu,
  Crosshair,
  FileCode2,
  Lightbulb,
  PanelRightClose,
  PanelRightOpen,
  Send,
  Terminal,
  Trash2,
  X,
} from 'lucide-react';
import { m } from 'motion/react';
import {
  BlocklyEditorPane,
  type BlocklyWorkspaceChangePayload,
} from '../blockly/BlocklyEditorPane';
import type { BlockLineRange } from '../blockly/arduinoGenerator';
import {
  generateCircuitSketch,
  getComponentCodeExample,
  resolveComponentWiredUnoPins,
} from '../componentCodeLibrary';
import { COMPONENT_TYPES, type ComponentType } from '../componentRegistry';
import { isCircuitEditable } from '../sandboxReducer';
import { STUDENT_PART_PROFILES } from '../studentCopy';
import type { CircuitState, CodeEditorMode, SandboxExecutionMode } from '../types';
import {
  ArduinoCodeMirror,
  RoboButton,
  RobosaBotMascot,
  explainArduinoCppLines,
  playSoundFx,
  translateCompileError,
} from '../ui';

export interface SandboxSerialEntry {
  id: number;
  timestamp: string;
  text: string;
  direction?: 'tx' | 'rx';
}

export interface CodeSerialDrawerProps {
  isOpen: boolean;
  circuit: CircuitState;
  sketch: string;
  mode: SandboxExecutionMode;
  theme: 'dark' | 'light';
  compileError: string | null;
  serialEntries: readonly SandboxSerialEntry[];
  onChangeSketch: (nextSketch: string) => void;
  onChangeCodeMode: (nextMode: CodeEditorMode) => void;
  onChangeBlocklyWorkspace: (
    workspace: Record<string, unknown>,
    generatedSketch: string
  ) => void;
  onAddUnoBoard: () => void;
  onSendSerial: (text: string) => void;
  onClearSerial: () => void;
  partsDockOpen?: boolean;
  onTogglePartsDock?: () => void;
  onClose: () => void;
}

type LineEndingMode = 'nl' | 'crlf' | 'none';

const DEFAULT_WIDTH_BY_MODE: Record<CodeEditorMode, number> = {
  text: 460,
  blocks: 640,
  'blocks-text': 900,
};

function clampDrawerWidth(desired: number): number {
  const maxAllowed =
    typeof window !== 'undefined' ? Math.max(420, window.innerWidth - 240) : 1100;
  return Math.min(maxAllowed, Math.max(380, Math.round(desired)));
}

export const CodeSerialDrawer: React.FC<CodeSerialDrawerProps> = ({
  isOpen,
  circuit,
  sketch,
  mode,
  theme,
  compileError,
  serialEntries,
  onChangeSketch,
  onChangeCodeMode,
  onChangeBlocklyWorkspace,
  onAddUnoBoard,
  onSendSerial,
  onClearSerial,
  partsDockOpen = false,
  onTogglePartsDock,
  onClose,
}) => {
  const serialBottomRef = useRef<HTMLDivElement | null>(null);
  const editable = isCircuitEditable(mode);
  const isRunning = mode === 'RUNNING';
  const activeCodeMode: CodeEditorMode = circuit.codeMode ?? 'blocks';

  const [drawerWidth, setDrawerWidth] = useState<number>(() =>
    clampDrawerWidth(DEFAULT_WIDTH_BY_MODE[activeCodeMode])
  );
  const [isResizing, setIsResizing] = useState(false);
  const resizeDragRef = useRef<{
    pointerId: number;
    startClientX: number;
    startWidth: number;
  } | null>(null);

  const [partsBarExpanded, setPartsBarExpanded] = useState(true);
  const [selectedSnippetTarget, setSelectedSnippetTarget] = useState<string | null>(null);
  const [catalogBrowseType, setCatalogBrowseType] = useState<ComponentType>('led');
  const [copiedFlag, setCopiedFlag] = useState(false);

  const [textEditedManually, setTextEditedManually] = useState(false);
  const [pendingModeConfirm, setPendingModeConfirm] = useState<CodeEditorMode | null>(null);

  const [blockLineMap, setBlockLineMap] = useState<Record<string, BlockLineRange>>({});
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [clickedPreviewLine, setClickedPreviewLine] = useState<number | null>(null);
  const [jumpToLine, setJumpToLine] = useState<{ line: number; seq: number } | null>(null);
  const [showRawCompileError, setShowRawCompileError] = useState(false);
  const rawErrorBoxRef = useRef<HTMLPreElement | null>(null);

  const translatedCompileError = useMemo(
    () => (compileError ? translateCompileError(compileError) : null),
    [compileError]
  );

  useEffect(() => {
    setShowRawCompileError(false);
  }, [compileError]);

  const handleJumpToErrorLine = () => {
    if (!translatedCompileError?.lineNumber) return;
    const targetLine = translatedCompileError.lineNumber;
    playSoundFx('click');
    if (activeCodeMode === 'blocks') {
      onChangeCodeMode('blocks-text');
    }
    setJumpToLine((prev) => ({ line: targetLine, seq: (prev?.seq ?? 0) + 1 }));
  };

  const [serialInput, setSerialInput] = useState('');
  const [lineEnding, setLineEnding] = useState<LineEndingMode>('nl');
  const [serialExpanded, setSerialExpanded] = useState(true);

  const botStatusLine = compileError
    ? 'Spotted a code hiccup below'
    : mode === 'COMPILING' || mode === 'VALIDATING'
      ? 'Uploading your program...'
      : isRunning
        ? 'Brain is live and running'
        : activeCodeMode === 'blocks'
          ? 'Snap blocks to program your board'
          : activeCodeMode === 'blocks-text'
            ? 'Blocks translate to live C++'
            : 'Direct Arduino C++ workspace';

  // Clear clicked preview line whenever the student selects a block
  const handleSelectBlock = useCallback((blockId: string | null) => {
    setSelectedBlockId(blockId);
    if (blockId) {
      setClickedPreviewLine(null);
    }
  }, []);

  // Snap drawer to smart default width whenever student switches coding mode
  useEffect(() => {
    setDrawerWidth(clampDrawerWidth(DEFAULT_WIDTH_BY_MODE[activeCodeMode]));
    if (activeCodeMode !== 'text') {
      setTextEditedManually(false);
      setPendingModeConfirm(null);
    }
  }, [activeCodeMode]);

  useEffect(() => {
    if (isOpen && serialExpanded) {
      serialBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [serialEntries.length, isOpen, serialExpanded]);

  const placedComponents = useMemo(() => circuit.components, [circuit.components]);

  const activeSnippet = useMemo(() => {
    if (!selectedSnippetTarget) return null;
    if (selectedSnippetTarget === '__catalog__') {
      return {
        label: STUDENT_PART_PROFILES[catalogBrowseType].friendlyName,
        example: getComponentCodeExample(catalogBrowseType),
      };
    }
    const comp = placedComponents.find((c) => c.id === selectedSnippetTarget);
    if (!comp) return null;
    const wired = resolveComponentWiredUnoPins(circuit, comp);
    return {
      label: comp.label?.trim() || STUDENT_PART_PROFILES[comp.type].friendlyName,
      example: getComponentCodeExample(comp.type, wired),
    };
  }, [selectedSnippetTarget, catalogBrowseType, placedComponents, circuit]);

  const handleBlocklyChange = useCallback(
    (payload: BlocklyWorkspaceChangePayload) => {
      setBlockLineMap(payload.blockLineMap);
      onChangeBlocklyWorkspace(payload.workspaceJson, payload.code);
    },
    [onChangeBlocklyWorkspace]
  );

  const handleRequestCodeMode = (targetMode: CodeEditorMode) => {
    if (!editable || targetMode === activeCodeMode) return;
    playSoundFx('tick');
    if (activeCodeMode === 'text' && targetMode !== 'text' && textEditedManually) {
      setPendingModeConfirm(targetMode);
      return;
    }
    setPendingModeConfirm(null);
    onChangeCodeMode(targetMode);
  };

  const handleResizePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    resizeDragRef.current = {
      pointerId: e.pointerId,
      startClientX: e.clientX,
      startWidth: drawerWidth,
    };
    setIsResizing(true);
  };

  const handleResizePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const active = resizeDragRef.current;
    if (!active || active.pointerId !== e.pointerId) return;
    const delta = active.startClientX - e.clientX;
    setDrawerWidth(clampDrawerWidth(active.startWidth + delta));
  };

  const handleResizePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const active = resizeDragRef.current;
    if (!active || active.pointerId !== e.pointerId) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    resizeDragRef.current = null;
    setIsResizing(false);
  };

  if (!isOpen) return null;

  const sketchLines = sketch.split('\n');
  const blockRange = selectedBlockId ? blockLineMap[selectedBlockId] ?? null : null;
  const activePreviewRange: BlockLineRange | null =
    blockRange ??
    (clickedPreviewLine
      ? { startLine: clickedPreviewLine, endLine: clickedPreviewLine }
      : null);

  const activeLineExplanation = activePreviewRange
    ? explainArduinoCppLines(
        sketchLines
          .slice(
            Math.max(0, activePreviewRange.startLine - 1),
            Math.min(sketchLines.length, activePreviewRange.endLine)
          )
          .join('\n')
      )
    : null;

  const handleGenerateCombined = () => {
    if (!editable) return;
    playSoundFx('click');
    setTextEditedManually(true);
    onChangeSketch(generateCircuitSketch(circuit));
  };

  const handleCopySnippet = (code: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(code).catch(() => {});
      playSoundFx('tick');
      setCopiedFlag(true);
      window.setTimeout(() => setCopiedFlag(false), 1400);
    }
  };

  const handleSubmitSerial = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isRunning || circuit.board !== 'uno') return;
    const suffix = lineEnding === 'nl' ? '\n' : lineEnding === 'crlf' ? '\r\n' : '';
    const payload = serialInput + suffix;
    if (payload.length === 0) return;
    playSoundFx('click');
    onSendSerial(payload);
    setSerialInput('');
  };

  const modeOptions: Array<{
    id: CodeEditorMode;
    label: string;
    tip: string;
    icon: React.ReactNode;
  }> = [
    {
      id: 'blocks',
      label: 'Blocks',
      tip: 'Build your Arduino program visually by snapping puzzle blocks together.',
      icon: <Blocks size={13} strokeWidth={2.2} />,
    },
    {
      id: 'blocks-text',
      label: 'Blocks and Code',
      tip: 'Snap blocks on the left while watching syntax-highlighted C++ update live on the right.',
      icon: <Columns2 size={13} strokeWidth={2.2} />,
    },
    {
      id: 'text',
      label: 'C++ Code',
      tip: 'Write and edit your Arduino C++ sketch directly in the syntax-highlighted editor.',
      icon: <FileCode2 size={13} strokeWidth={2.2} />,
    },
  ];

  return (
    <aside
      aria-label="RoboBrain blocks, C++ code, and Bot Console panel"
      style={{
        width: `${drawerWidth}px`,
        height: '100%',
        minHeight: 0,
        overflow: 'hidden',
        backgroundColor: 'var(--rb-bg-panel)',
        borderLeft: '1px solid var(--rb-border)',
        display: 'flex',
        flexDirection: 'column',
        flexShrink: 0,
        position: 'relative',
        zIndex: 48,
        boxShadow: 'var(--rb-shadow-elevated)',
        transition: isResizing ? 'none' : 'width 0.18s ease',
      }}
    >
      {/* Drag-to-Resize Left Edge Handle */}
      <div
        role="separator"
        aria-orientation="vertical"
        aria-label="Drag to resize RoboBrain"
        title="Drag left or right to make RoboBrain wider or narrower."
        className={`rb-code-resize-handle ${isResizing ? 'rb-code-resize-handle--active' : ''}`}
        onPointerDown={handleResizePointerDown}
        onPointerMove={handleResizePointerMove}
        onPointerUp={handleResizePointerUp}
        onPointerCancel={handleResizePointerUp}
      />

      {/* Top Header: Clean RoboBrain Title + 3-Way Switcher + Parts Toggle & Close */}
      <div
        style={{
          minHeight: '52px',
          padding: '7px 12px',
          borderBottom: '1px solid var(--rb-border)',
          backgroundColor: 'var(--rb-bg-void)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '8px',
          flexShrink: 0,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
            <span
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '14px',
                fontWeight: 800,
                letterSpacing: '0.04em',
                color: 'var(--rb-text-main)',
                lineHeight: 1.1,
              }}
            >
              Robo<span style={{ color: 'var(--rb-volt-ink)' }}>Brain</span>
            </span>
            <span
              style={{
                fontSize: '10.5px',
                fontWeight: 600,
                color: compileError ? 'var(--rb-coral-ink)' : 'var(--rb-text-muted)',
                lineHeight: 1.1,
              }}
            >
              {botStatusLine}
            </span>
          </div>

          {/* 3-Way Segmented Mode Switcher: Blocks | Blocks and Code | C++ Code */}
          <div
            role="tablist"
            aria-label="Choose RoboBrain coding mode"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '3px',
              padding: '3px',
              borderRadius: '8px',
              backgroundColor: 'var(--rb-bg-panel)',
              border: '1px solid var(--rb-border-strong)',
            }}
          >
            {modeOptions.map((opt) => {
              const active = activeCodeMode === opt.id;
              return (
                <button
                  key={opt.id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  disabled={!editable}
                  title={opt.tip}
                  onClick={() => handleRequestCodeMode(opt.id)}
                  style={{
                    height: '27px',
                    padding: '0 10px',
                    borderRadius: '6px',
                    border: active
                      ? '1px solid var(--rb-border-olive)'
                      : '1px solid transparent',
                    backgroundColor: active ? 'var(--rb-bg-olive)' : 'transparent',
                    color: active ? 'var(--rb-volt-ink)' : 'var(--rb-text-secondary)',
                    fontFamily: 'var(--font-sans)',
                    fontSize: '11.5px',
                    fontWeight: active ? 700 : 600,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '5px',
                    opacity: editable ? 1 : 0.55,
                    transition: 'background-color 0.14s ease, color 0.14s ease',
                  }}
                >
                  {opt.icon}
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
          {activeCodeMode === 'text' && (
            <RoboButton
              variant="primary"
              disabled={!editable}
              onClick={handleGenerateCombined}
              title="Automatically generate a starter Arduino sketch for all wired parts on your mat."
              style={{ height: '29px', padding: '0 10px', fontSize: '11.5px' }}
            >
              <Cpu size={13} strokeWidth={2.1} />
              <span>Auto-Fill Sketch</span>
            </RoboButton>
          )}

          {onTogglePartsDock && (
            <RoboButton
              variant="secondary"
              active={partsDockOpen}
              sfx="tick"
              onClick={onTogglePartsDock}
              title={
                partsDockOpen
                  ? 'Hide the Parts drawer to give RoboBrain extra room.'
                  : 'Open the Parts drawer alongside RoboBrain.'
              }
              style={{ height: '30px', padding: '0 9px', fontSize: '11.5px' }}
            >
              {partsDockOpen ? (
                <PanelRightClose size={14} strokeWidth={2.1} />
              ) : (
                <PanelRightOpen size={14} strokeWidth={2.1} />
              )}
              <span>Parts</span>
            </RoboButton>
          )}

          <RoboButton
            variant="icon"
            sfx="tick"
            onClick={onClose}
            aria-label="Close RoboBrain panel"
            title="Close RoboBrain so you can see more of your workbench."
            style={{ width: '30px', height: '30px' }}
          >
            <X size={15} strokeWidth={2.2} />
          </RoboButton>
        </div>
      </div>

      {/* Running Lock Reminder */}
      {!editable && (
        <div
          style={{
            padding: '6px 12px',
            backgroundColor: 'var(--rb-amber-soft)',
            borderBottom: '1px solid rgba(255, 176, 32, 0.35)',
            fontSize: '11.5px',
            color: 'var(--rb-amber)',
            flexShrink: 0,
          }}
        >
          Press Stop in the top bar whenever you want to edit your blocks or code.
        </div>
      )}

      {/* Boardless Helper Banner */}
      {circuit.board === 'none' && (
        <div
          style={{
            padding: '8px 12px',
            backgroundColor: 'var(--rb-bg-void)',
            borderBottom: '1px solid var(--rb-border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px',
            fontSize: '11.5px',
            color: 'var(--rb-text-secondary)',
            flexShrink: 0,
          }}
        >
          <span>Add an Arduino Uno board to your mat whenever you want to run blocks or C++ code.</span>
          <button
            type="button"
            disabled={!editable}
            onClick={onAddUnoBoard}
            style={{
              height: '26px',
              padding: '0 10px',
              borderRadius: '6px',
              border: '1px solid var(--rb-border-olive)',
              backgroundColor: 'var(--rb-bg-olive)',
              color: 'var(--rb-volt-ink)',
              fontFamily: 'var(--font-sans)',
              fontSize: '11px',
              fontWeight: 700,
              flexShrink: 0,
              opacity: editable ? 1 : 0.45,
            }}
          >
            Add Arduino Uno
          </button>
        </div>
      )}

      {/* Safe Mode-Switch Confirmation Banner */}
      {pendingModeConfirm && (
        <div
          role="alert"
          style={{
            padding: '9px 12px',
            backgroundColor: 'var(--rb-amber-soft)',
            borderBottom: '1px solid rgba(255, 176, 32, 0.45)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px',
            fontSize: '11.5px',
            color: 'var(--rb-text-main)',
            flexShrink: 0,
          }}
        >
          <span>
            Switching back to Blocks will restore your saved blocks and replace manual C++ edits.
          </span>
          <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
            <button
              type="button"
              onClick={() => setPendingModeConfirm(null)}
              style={{
                height: '26px',
                padding: '0 9px',
                borderRadius: '5px',
                border: '1px solid var(--rb-border-strong)',
                backgroundColor: 'var(--rb-bg-card)',
                color: 'var(--rb-text-secondary)',
                fontFamily: 'var(--font-sans)',
                fontSize: '11px',
                fontWeight: 600,
              }}
            >
              Stay in C++ Code
            </button>
            <button
              type="button"
              onClick={() => {
                const target = pendingModeConfirm;
                setPendingModeConfirm(null);
                setTextEditedManually(false);
                onChangeCodeMode(target);
              }}
              style={{
                height: '26px',
                padding: '0 9px',
                borderRadius: '5px',
                border: '1px solid var(--rb-border-olive)',
                backgroundColor: 'var(--rb-bg-olive)',
                color: 'var(--rb-volt-ink)',
                fontFamily: 'var(--font-sans)',
                fontSize: '11px',
                fontWeight: 700,
              }}
            >
              Switch to Blocks
            </button>
          </div>
        </div>
      )}

      {/* Component Code Explorer Strip (Text Mode Only) */}
      {activeCodeMode === 'text' && (
        <div
          style={{
            borderBottom: '1px solid var(--rb-border)',
            backgroundColor: 'var(--rb-bg-panel)',
            padding: '8px 12px',
            display: 'flex',
            flexDirection: 'column',
            gap: '7px',
            flexShrink: 0,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '8px',
            }}
          >
            <span
              style={{
                fontSize: '11.5px',
                fontWeight: 700,
                color: 'var(--rb-text-secondary)',
              }}
            >
              Component Code ({placedComponents.length} on mat)
            </span>

            <button
              type="button"
              onClick={() => setPartsBarExpanded((prev) => !prev)}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--rb-text-muted)',
                fontFamily: 'var(--font-sans)',
                fontSize: '11px',
                fontWeight: 600,
                padding: '0 4px',
              }}
            >
              {partsBarExpanded ? 'Hide' : 'Show'}
            </button>
          </div>

          {partsBarExpanded && (
            <>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
                {placedComponents.map((comp) => {
                  const label =
                    comp.label?.trim() || STUDENT_PART_PROFILES[comp.type].friendlyName;
                  const active = selectedSnippetTarget === comp.id;
                  return (
                    <button
                      key={comp.id}
                      type="button"
                      onClick={() =>
                        setSelectedSnippetTarget((prev) => (prev === comp.id ? null : comp.id))
                      }
                      title={`View ready-to-run Arduino code for ${label}.`}
                      style={{
                        borderRadius: '6px',
                        border: active
                          ? '1px solid var(--rb-border-olive)'
                          : '1px solid var(--rb-border-strong)',
                        backgroundColor: active ? 'var(--rb-bg-olive)' : 'var(--rb-bg-card)',
                        color: active ? 'var(--rb-volt-ink)' : 'var(--rb-text-secondary)',
                        fontFamily: 'var(--font-sans)',
                        fontSize: '11px',
                        fontWeight: 600,
                        padding: '3px 8px',
                      }}
                    >
                      {label}
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={() =>
                    setSelectedSnippetTarget((prev) =>
                      prev === '__catalog__' ? null : '__catalog__'
                    )
                  }
                  title="Browse ready-to-run Arduino code examples for every part in the catalog."
                  style={{
                    borderRadius: '6px',
                    border:
                      selectedSnippetTarget === '__catalog__'
                        ? '1px solid var(--rb-border-olive)'
                        : '1px dashed var(--rb-border-strong)',
                    backgroundColor:
                      selectedSnippetTarget === '__catalog__'
                        ? 'var(--rb-bg-olive)'
                        : 'var(--rb-bg-void)',
                    color:
                      selectedSnippetTarget === '__catalog__'
                        ? 'var(--rb-volt-ink)'
                        : 'var(--rb-text-muted)',
                    fontFamily: 'var(--font-sans)',
                    fontSize: '11px',
                    fontWeight: 600,
                    padding: '3px 8px',
                  }}
                >
                  All {COMPONENT_TYPES.length} Parts Code
                </button>
              </div>

              {selectedSnippetTarget === '__catalog__' && (
                <select
                  aria-label="Choose a part to inspect its Arduino code"
                  value={catalogBrowseType}
                  onChange={(e) => setCatalogBrowseType(e.target.value as ComponentType)}
                  style={{
                    height: '28px',
                    borderRadius: '6px',
                    border: '1px solid var(--rb-border-strong)',
                    backgroundColor: 'var(--rb-bg-void)',
                    color: 'var(--rb-text-main)',
                    fontFamily: 'var(--font-sans)',
                    fontSize: '11.5px',
                    padding: '0 8px',
                    outline: 'none',
                  }}
                >
                  {COMPONENT_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {STUDENT_PART_PROFILES[t].friendlyName}
                    </option>
                  ))}
                </select>
              )}

              {activeSnippet && (
                <div
                  style={{
                    borderRadius: '7px',
                    border: '1px solid var(--rb-border-strong)',
                    backgroundColor: 'var(--rb-bg-void)',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      padding: '6px 9px',
                      borderBottom: '1px solid var(--rb-border)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '6px',
                    }}
                  >
                    <span
                      style={{
                        fontSize: '11px',
                        fontWeight: 700,
                        color: 'var(--rb-text-main)',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {activeSnippet.label}
                    </span>
                    <div style={{ display: 'flex', gap: '5px', flexShrink: 0 }}>
                      <button
                        type="button"
                        onClick={() => handleCopySnippet(activeSnippet.example.snippet)}
                        style={{
                          borderRadius: '5px',
                          border: '1px solid var(--rb-border-strong)',
                          backgroundColor: 'var(--rb-bg-card)',
                          color: 'var(--rb-text-secondary)',
                          fontFamily: 'var(--font-sans)',
                          fontSize: '10.5px',
                          fontWeight: 600,
                          padding: '2px 7px',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                        }}
                      >
                        {copiedFlag ? <Check size={11} /> : <Copy size={11} />}
                        <span>{copiedFlag ? 'Copied' : 'Copy'}</span>
                      </button>
                      <button
                        type="button"
                        disabled={!editable}
                        onClick={() => {
                          setTextEditedManually(true);
                          onChangeSketch(`${activeSnippet.example.snippet}\n`);
                          setSelectedSnippetTarget(null);
                        }}
                        title="Load this part's example code directly into the Arduino editor below."
                        style={{
                          borderRadius: '5px',
                          border: '1px solid var(--rb-border-olive)',
                          backgroundColor: 'var(--rb-bg-olive)',
                          color: 'var(--rb-volt-ink)',
                          fontFamily: 'var(--font-sans)',
                          fontSize: '10.5px',
                          fontWeight: 700,
                          padding: '2px 8px',
                          opacity: editable ? 1 : 0.45,
                        }}
                      >
                        Use in Editor
                      </button>
                    </div>
                  </div>
                  <div
                    style={{
                      padding: '5px 9px',
                      fontSize: '11px',
                      color: 'var(--rb-text-secondary)',
                      borderBottom: '1px solid var(--rb-border)',
                    }}
                  >
                    {activeSnippet.example.summary}
                  </div>
                  <pre
                    style={{
                      margin: 0,
                      padding: '8px 9px',
                      maxHeight: '135px',
                      overflowY: 'auto',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '11px',
                      lineHeight: 1.45,
                      color: 'var(--rb-text-main)',
                      userSelect: 'text',
                    }}
                  >
                    {activeSnippet.example.snippet}
                  </pre>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* Main Coding Workspace Area (Blocks | Blocks and Code Split | Editable C++ Code) */}
      <div
        style={{
          flex: serialExpanded ? '1 1 55%' : '1 1 auto',
          minHeight: '120px',
          display: 'flex',
          backgroundColor: 'var(--rb-bg-void)',
          overflow: 'hidden',
        }}
      >
        {/* Left/Full Pane: Blockly Workspace (Blocks or Blocks + Text) */}
        {(activeCodeMode === 'blocks' || activeCodeMode === 'blocks-text') && (
          <div
            style={{
              flex: activeCodeMode === 'blocks-text' ? '1.35 1 0%' : '1 1 100%',
              minWidth: 0,
              minHeight: 0,
              height: '100%',
              position: 'relative',
            }}
          >
            <BlocklyEditorPane
              circuit={circuit}
              workspaceJson={circuit.blocklyWorkspace}
              theme={theme}
              editable={editable}
              onWorkspaceChange={handleBlocklyChange}
              onSelectBlock={handleSelectBlock}
            />
          </div>
        )}

        {/* Right Split Pane: Live Syntax-Highlighted C++ Mirror + Plain-English Explainer */}
        {activeCodeMode === 'blocks-text' && (
          <div
            style={{
              flex: '0.88 1 0%',
              minWidth: '240px',
              height: '100%',
              borderLeft: '1px solid var(--rb-border)',
              display: 'flex',
              flexDirection: 'column',
              backgroundColor: 'var(--rb-bg-void)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                height: '32px',
                padding: '0 10px',
                borderBottom: '1px solid var(--rb-border)',
                backgroundColor: 'var(--rb-bg-panel)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '6px',
                flexShrink: 0,
              }}
            >
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: 700,
                  color: 'var(--rb-text-secondary)',
                }}
              >
                Live C++ Translation
              </span>
              <button
                type="button"
                disabled={!editable}
                onClick={() => handleRequestCodeMode('text')}
                title="Switch to C++ Code mode if you want to edit this code directly."
                style={{
                  height: '22px',
                  padding: '0 8px',
                  borderRadius: '5px',
                  border: '1px solid var(--rb-border-strong)',
                  backgroundColor: 'var(--rb-bg-card)',
                  color: 'var(--rb-mint)',
                  fontFamily: 'var(--font-sans)',
                  fontSize: '10.5px',
                  fontWeight: 700,
                  opacity: editable ? 1 : 0.45,
                }}
              >
                Edit C++ Directly
              </button>
            </div>

            <div style={{ flex: 1, minHeight: 0, overflow: 'hidden' }}>
              <ArduinoCodeMirror
                value={sketch}
                theme={theme}
                readOnly
                highlightedRange={activePreviewRange}
                errorLine={translatedCompileError?.lineNumber ?? null}
                jumpToLine={jumpToLine}
                onClickLine={(lineNum) => {
                  setSelectedBlockId(null);
                  setClickedPreviewLine(lineNum);
                  playSoundFx('tick');
                }}
                ariaLabel="Live syntax-highlighted Arduino C++ preview"
              />
            </div>

            {/* Plain-English Live Line Explainer Callout */}
            <div
              style={{
                padding: '7px 10px',
                borderTop: '1px solid var(--rb-border)',
                backgroundColor: activeLineExplanation
                  ? 'var(--rb-bg-olive)'
                  : 'var(--rb-bg-panel)',
                display: 'flex',
                alignItems: 'flex-start',
                gap: '7px',
                flexShrink: 0,
              }}
            >
              <Lightbulb
                size={14}
                strokeWidth={2.2}
                style={{
                  color: activeLineExplanation ? 'var(--rb-volt-ink)' : 'var(--rb-text-muted)',
                  flexShrink: 0,
                  marginTop: '2px',
                }}
              />
              <div style={{ fontSize: '11px', lineHeight: 1.42 }}>
                {activeLineExplanation && activePreviewRange ? (
                  <>
                    <span style={{ fontWeight: 700, color: 'var(--rb-volt-ink)' }}>
                      {activeLineExplanation.headline} (Line{' '}
                      {activePreviewRange.startLine === activePreviewRange.endLine
                        ? activePreviewRange.startLine
                        : `${activePreviewRange.startLine}-${activePreviewRange.endLine}`}
                      ):{' '}
                    </span>
                    <span style={{ color: 'var(--rb-text-main)' }}>
                      {activeLineExplanation.explanation}
                    </span>
                  </>
                ) : (
                  <span style={{ color: 'var(--rb-text-muted)' }}>
                    Click any block on the left or any line of C++ here to see a plain-English explanation.
                  </span>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Full Editable Syntax-Highlighted C++ Code Editor (C++ Code Mode Only) */}
        {activeCodeMode === 'text' && (
          <div style={{ flex: 1, minWidth: 0, height: '100%', overflow: 'hidden' }}>
            <ArduinoCodeMirror
              value={sketch}
              theme={theme}
              readOnly={!editable}
              errorLine={translatedCompileError?.lineNumber ?? null}
              jumpToLine={jumpToLine}
              onChange={(nextSketch) => {
                setTextEditedManually(true);
                onChangeSketch(nextSketch);
              }}
              ariaLabel="Arduino C++ code editor"
            />
          </div>
        )}
      </div>

      {/* Exaggerated Student-Friendly Compiler Feedback Card */}
      {translatedCompileError && (
        <m.div
          key={translatedCompileError.rawError}
          role="alert"
          initial={{ opacity: 0, y: 8, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: 'spring', stiffness: 420, damping: 24 }}
          style={{
            flex: '0 1 auto',
            maxHeight: showRawCompileError ? 'min(44vh, 330px)' : 'min(28vh, 210px)',
            overflowY: 'auto',
            backgroundColor: 'var(--rb-error-banner-bg)',
            borderTop: '2px solid var(--rb-coral)',
            padding: '10px 12px 12px',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
            <RobosaBotMascot mood="error" size={46} />
            <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '8px',
                  flexWrap: 'wrap',
                }}
              >
                <span
                  style={{
                    fontSize: '12.5px',
                    fontWeight: 800,
                    color: 'var(--rb-coral-ink)',
                  }}
                >
                  {translatedCompileError.title}
                </span>
                {translatedCompileError.lineNumber && (
                  <RoboButton
                    variant="danger"
                    sfx={false}
                    onClick={handleJumpToErrorLine}
                    style={{ height: '25px', padding: '0 9px', fontSize: '11px' }}
                  >
                    <Crosshair size={12} strokeWidth={2.2} />
                    <span>Show Me Line {translatedCompileError.lineNumber}</span>
                  </RoboButton>
                )}
              </div>

              <div
                style={{
                  fontSize: '11.5px',
                  color: 'var(--rb-text-main)',
                  lineHeight: 1.45,
                }}
              >
                {translatedCompileError.friendlyMessage}
              </div>

              <div
                style={{
                  fontSize: '11px',
                  color: 'var(--rb-amber-ink)',
                  lineHeight: 1.4,
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '5px',
                }}
              >
                <Lightbulb size={13} strokeWidth={2.2} style={{ flexShrink: 0, marginTop: '1px' }} />
                <span>{translatedCompileError.quickTip}</span>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <button
              type="button"
              onClick={() => {
                playSoundFx('tick');
                setShowRawCompileError((prev) => {
                  const next = !prev;
                  if (next) {
                    setSerialExpanded(false);
                    requestAnimationFrame(() => {
                      rawErrorBoxRef.current?.scrollIntoView({
                        block: 'nearest',
                        behavior: 'smooth',
                      });
                    });
                  }
                  return next;
                });
              }}
              style={{
                alignSelf: 'flex-start',
                background: 'none',
                border: 'none',
                padding: '2px 0',
                color: 'var(--rb-text-secondary)',
                fontFamily: 'var(--font-sans)',
                fontSize: '11px',
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
              }}
            >
              {showRawCompileError ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
              <span>{showRawCompileError ? 'Hide Technical Details' : 'Show Technical Details'}</span>
            </button>
            {showRawCompileError && (
              <pre
                ref={rawErrorBoxRef}
                style={{
                  margin: 0,
                  padding: '8px 10px',
                  maxHeight: '150px',
                  overflowY: 'auto',
                  overflowX: 'auto',
                  borderRadius: '6px',
                  backgroundColor: 'var(--rb-bg-void)',
                  border: '1px solid var(--rb-border-strong)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '10.5px',
                  lineHeight: 1.45,
                  color: 'var(--rb-coral-ink)',
                  whiteSpace: 'pre-wrap',
                  wordBreak: 'break-word',
                  userSelect: 'text',
                }}
              >
                {translatedCompileError.rawError}
              </pre>
            )}
          </div>
        </m.div>
      )}

      {/* Upgraded Live Interactive Bot Console (TX + RX, Collapsible) */}
      <div
        style={{
          flex: serialExpanded ? '0 1 190px' : '0 0 38px',
          minHeight: serialExpanded ? '110px' : '38px',
          borderTop: '1px solid var(--rb-border)',
          display: 'flex',
          flexDirection: 'column',
          backgroundColor: 'var(--rb-bg-serial)',
        }}
      >
        <div
          style={{
            height: '38px',
            padding: '0 12px',
            backgroundColor: 'var(--rb-bg-panel)',
            borderBottom: serialExpanded ? '1px solid var(--rb-border)' : 'none',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexShrink: 0,
          }}
        >
          <button
            type="button"
            onClick={() => {
              playSoundFx('tick');
              setSerialExpanded((prev) => !prev);
            }}
            style={{
              background: 'none',
              border: 'none',
              padding: 0,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
              fontSize: '12.5px',
              fontWeight: 700,
              color: 'var(--rb-text-main)',
              fontFamily: 'var(--font-sans)',
            }}
          >
            <Terminal size={14} strokeWidth={2.2} color="var(--rb-mint)" />
            <span>Bot Console</span>
            {serialEntries.length > 0 && (
              <span
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '10px',
                  fontWeight: 700,
                  padding: '1px 6px',
                  borderRadius: '5px',
                  backgroundColor: 'var(--rb-bg-void)',
                  border: '1px solid var(--rb-border-strong)',
                  color: 'var(--rb-mint-ink)',
                }}
              >
                {serialEntries.length}
              </span>
            )}
            {serialExpanded ? (
              <ChevronDown size={14} color="var(--rb-text-muted)" />
            ) : (
              <ChevronUp size={14} color="var(--rb-text-muted)" />
            )}
          </button>

          {serialExpanded && (
            <button
              type="button"
              onClick={() => {
                playSoundFx('tick');
                onClearSerial();
              }}
              title="Clear all printed messages from the Bot Console."
              style={{
                backgroundColor: 'var(--rb-bg-card)',
                border: '1px solid var(--rb-border-strong)',
                borderRadius: '6px',
                color: 'var(--rb-text-secondary)',
                fontFamily: 'var(--font-sans)',
                fontSize: '11px',
                fontWeight: 600,
                padding: '3px 8px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
              }}
            >
              <Trash2 size={12} strokeWidth={2.1} />
              <span>Clear</span>
            </button>
          )}
        </div>

        {serialExpanded && (
          <>
            <div
              style={{
                flex: 1,
                overflowY: 'auto',
                padding: '9px 12px',
                fontFamily: 'var(--font-mono)',
                fontSize: '11.5px',
                lineHeight: 1.5,
                userSelect: 'text',
                display: 'flex',
                flexDirection: 'column',
                gap: '4px',
              }}
            >
              {serialEntries.length === 0 ? (
                <div
                  style={{
                    color: 'var(--rb-text-muted)',
                    fontFamily: 'var(--font-sans)',
                    fontSize: '12px',
                  }}
                >
                  Messages sent with Serial.print() or Print blocks will stream right here while your circuit runs.
                </div>
              ) : (
                serialEntries.map((entry) => {
                  const isUserInput = entry.direction === 'rx';
                  return (
                    <div
                      key={entry.id}
                      style={{
                        display: 'flex',
                        alignItems: 'baseline',
                        gap: '7px',
                        padding: '3px 7px',
                        borderRadius: '6px',
                        backgroundColor: isUserInput
                          ? 'var(--rb-mint-soft)'
                          : 'rgba(190, 255, 10, 0.04)',
                      }}
                    >
                      <span
                        style={{
                          fontSize: '9.5px',
                          fontWeight: 700,
                          padding: '1px 5px',
                          borderRadius: '4px',
                          backgroundColor: isUserInput
                            ? 'var(--rb-mint)'
                            : 'var(--rb-bg-olive)',
                          color: isUserInput ? '#041A14' : 'var(--rb-volt-ink)',
                          flexShrink: 0,
                        }}
                      >
                        {isUserInput ? 'YOU' : 'BOT'}
                      </span>
                      <span
                        style={{
                          fontSize: '10px',
                          color: 'var(--rb-text-muted)',
                          flexShrink: 0,
                        }}
                      >
                        {entry.timestamp}
                      </span>
                      <span
                        style={{
                          color: isUserInput ? 'var(--rb-mint-ink)' : 'var(--rb-text-main)',
                          whiteSpace: 'pre-wrap',
                          wordBreak: 'break-word',
                        }}
                      >
                        {entry.text}
                      </span>
                    </div>
                  );
                })
              )}
              <div ref={serialBottomRef} />
            </div>

            {/* Bot Console RX Input Bar */}
            <form
              onSubmit={handleSubmitSerial}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '7px 10px',
                borderTop: '1px solid var(--rb-border)',
                backgroundColor: 'var(--rb-bg-panel)',
                flexShrink: 0,
              }}
            >
              <input
                type="text"
                aria-label="Send message to Bot Console"
                value={serialInput}
                disabled={!isRunning || circuit.board !== 'uno'}
                onChange={(e) => setSerialInput(e.target.value)}
                placeholder={
                  !isRunning
                    ? 'Press Run Circuit to chat with Serial.read()'
                    : circuit.board !== 'uno'
                      ? 'Add an Arduino Uno board to use Bot Console'
                      : 'Send a message to your Arduino...'
                }
                style={{
                  flex: 1,
                  minWidth: 0,
                  height: '30px',
                  padding: '0 9px',
                  borderRadius: '6px',
                  border: '1px solid var(--rb-border-strong)',
                  backgroundColor: 'var(--rb-bg-void)',
                  color: 'var(--rb-text-main)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '11.5px',
                  outline: 'none',
                }}
              />
              <select
                aria-label="Console line ending"
                value={lineEnding}
                disabled={!isRunning || circuit.board !== 'uno'}
                onChange={(e) => setLineEnding(e.target.value as LineEndingMode)}
                style={{
                  height: '30px',
                  borderRadius: '6px',
                  border: '1px solid var(--rb-border-strong)',
                  backgroundColor: 'var(--rb-bg-card)',
                  color: 'var(--rb-text-secondary)',
                  fontFamily: 'var(--font-sans)',
                  fontSize: '11px',
                  padding: '0 6px',
                  outline: 'none',
                }}
              >
                <option value="nl">Newline</option>
                <option value="crlf">NL &amp; CR</option>
                <option value="none">No ending</option>
              </select>
              <RoboButton
                type="submit"
                variant="primary"
                sfx={false}
                disabled={!isRunning || circuit.board !== 'uno'}
                style={{ height: '30px', padding: '0 11px', fontSize: '11.5px' }}
              >
                <Send size={12} strokeWidth={2.2} />
                <span>Send</span>
              </RoboButton>
            </form>
          </>
        )}
      </div>
    </aside>
  );
};
