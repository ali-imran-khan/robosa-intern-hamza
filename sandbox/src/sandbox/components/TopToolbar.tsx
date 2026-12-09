import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Code2,
  FolderOpen,
  HelpCircle,
  Menu,
  Moon,
  Palette,
  Play,
  Redo2,
  Save,
  Square,
  Sun,
  Undo2,
  Volume2,
  VolumeX,
  Wrench,
  X,
} from 'lucide-react';
import { isCircuitEditable } from '../sandboxReducer';
import { formatStudentValidationIssue } from '../studentCopy';
import type {
  SandboxComponent,
  SandboxExecutionMode,
  ValidationIssue,
} from '../types';
import {
  RoboButton,
  RobosaBotMascot,
  playSoundFx,
  usePartArtStyle,
  useSoundFxMuted,
  type RobosaBotMood,
} from '../ui';

export interface TopToolbarProps {
  circuitName: string;
  components: readonly SandboxComponent[];
  mode: SandboxExecutionMode;
  canUndo: boolean;
  canRedo: boolean;
  hasCompileError?: boolean;
  celebrating?: boolean;
  validationIssues: readonly ValidationIssue[];
  validationPopoverOpen: boolean;
  codeDrawerOpen: boolean;
  rightDockOpen?: boolean;
  onRenameCircuit: (name: string) => void;
  onUndo: () => void;
  onRedo: () => void;
  onExportJson: () => void;
  onImportJsonFile: (file: File) => void;
  onToggleValidationPopover: () => void;
  onCloseValidationPopover: () => void;
  onAutoFixValidationIssue?: (issue: ValidationIssue) => void;
  onToggleCodeDrawer: () => void;
  onToggleRightDock?: () => void;
  onStartSimulation: () => void;
  onStopSimulation: () => void;
  onOpenTour?: () => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
}

export const TopToolbar: React.FC<TopToolbarProps> = ({
  circuitName,
  components,
  mode,
  canUndo,
  canRedo,
  hasCompileError = false,
  celebrating = false,
  validationIssues,
  validationPopoverOpen,
  codeDrawerOpen,
  onRenameCircuit,
  onUndo,
  onRedo,
  onExportJson,
  onImportJsonFile,
  onToggleValidationPopover,
  onCloseValidationPopover,
  onAutoFixValidationIssue,
  onToggleCodeDrawer,
  onStartSimulation,
  onStopSimulation,
  onOpenTour,
  theme,
  onToggleTheme,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const popoverAnchorRef = useRef<HTMLDivElement | null>(null);
  const menuAnchorRef = useRef<HTMLDivElement | null>(null);
  const [projectMenuOpen, setProjectMenuOpen] = useState(false);
  const [sfxMuted, toggleSfxMuted] = useSoundFxMuted();
  const { artStyle, toggleArtStyle } = usePartArtStyle();

  const editable = isCircuitEditable(mode);
  const isCompiling = mode === 'COMPILING' || mode === 'VALIDATING';
  const isSimActive = mode === 'RUNNING' || isCompiling;

  const errorCount = validationIssues.filter((i) => i.severity === 'error').length;
  const warningCount = validationIssues.filter((i) => i.severity === 'warning').length;

  const mascotMood: RobosaBotMood =
    hasCompileError || errorCount > 0
      ? 'error'
      : celebrating
        ? 'celebrating'
        : isCompiling
          ? 'thinking'
          : mode === 'RUNNING'
            ? 'running'
            : 'idle';

  useEffect(() => {
    if (!validationPopoverOpen && !projectMenuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (
        validationPopoverOpen &&
        popoverAnchorRef.current &&
        !popoverAnchorRef.current.contains(e.target as Node)
      ) {
        onCloseValidationPopover();
      }
      if (
        projectMenuOpen &&
        menuAnchorRef.current &&
        !menuAnchorRef.current.contains(e.target as Node)
      ) {
        setProjectMenuOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (validationPopoverOpen) onCloseValidationPopover();
        if (projectMenuOpen) setProjectMenuOpen(false);
      }
    };
    window.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      window.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, [validationPopoverOpen, projectMenuOpen, onCloseValidationPopover]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (file) {
      onImportJsonFile(file);
    }
  };

  let checkAccent = 'var(--rb-mint)';
  let checkBg = 'var(--rb-mint-soft)';
  let checkBorder = 'rgba(26, 209, 165, 0.36)';
  let checkLabel = 'Ready';

  if (errorCount > 0) {
    checkAccent = 'var(--rb-coral)';
    checkBg = 'var(--rb-coral-soft)';
    checkBorder = 'rgba(255, 82, 82, 0.48)';
    checkLabel = errorCount === 1 ? '1 Fix Needed' : `${errorCount} Fixes Needed`;
  } else if (warningCount > 0) {
    checkAccent = 'var(--rb-amber)';
    checkBg = 'var(--rb-amber-soft)';
    checkBorder = 'rgba(255, 176, 32, 0.45)';
    checkLabel = warningCount === 1 ? '1 Tip' : `${warningCount} Tips`;
  }

  return (
    <header
      style={{
        height: '54px',
        backgroundColor: 'var(--rb-bg-void)',
        borderBottom: '1px solid var(--rb-border)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 14px',
        gap: '12px',
        flexShrink: 0,
        zIndex: 60,
      }}
    >
      {/* Left: Authentic ROBOSA Brand + Live Bot Mascot + Project Title + Undo + Save / Open */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '7px',
            flexShrink: 0,
            paddingRight: '2px',
          }}
        >
          <RobosaBotMascot mood={mascotMood} size={28} />
          <div
            style={{
              fontFamily: 'var(--font-mono)',
              fontWeight: 800,
              fontSize: '16px',
              letterSpacing: '0.14em',
              lineHeight: 1,
            }}
          >
            <span style={{ color: 'var(--rb-wordmark-robo)' }}>ROBO</span>
            <span style={{ color: 'var(--rb-wordmark-sa)' }}>SA</span>
          </div>
        </div>

        <div
          style={{
            width: '1px',
            height: '22px',
            backgroundColor: 'var(--rb-border)',
            flexShrink: 0,
          }}
        />

        {/* Editable Invention Title */}
        <input
          data-tour-id="tour-project-name"
          type="text"
          aria-label="Invention name"
          value={circuitName}
          disabled={!editable}
          onChange={(e) => onRenameCircuit(e.target.value)}
          placeholder="Name your invention"
          title="Type a custom name for the circuit you are building."
          style={{
            height: '34px',
            width: '205px',
            padding: '0 11px',
            borderRadius: '7px',
            border: '1px solid var(--rb-border-strong)',
            backgroundColor: editable ? 'var(--rb-bg-canvas)' : 'var(--rb-bg-card)',
            color: editable ? 'var(--rb-text-main)' : 'var(--rb-text-secondary)',
            fontFamily: 'var(--font-sans)',
            fontSize: '13px',
            fontWeight: 600,
            outline: 'none',
          }}
        />

        {/* Undo & Redo Buttons */}
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
          <RoboButton
            data-tour-id="tour-undo"
            variant="icon"
            sfx="undo"
            disabled={!editable || !canUndo}
            onClick={onUndo}
            title="Step back to undo your last circuit change (Ctrl+Z)."
            aria-label="Undo last change"
          >
            <Undo2 size={16} strokeWidth={2.1} />
          </RoboButton>

          <RoboButton
            data-tour-id="tour-redo"
            variant="icon"
            sfx="undo"
            disabled={!editable || !canRedo}
            onClick={onRedo}
            title="Step forward to redo a change you just undid (Ctrl+Y)."
            aria-label="Redo undone change"
          >
            <Redo2 size={16} strokeWidth={2.1} />
          </RoboButton>
        </div>

        {/* Hidden file input for Open Circuit inside Project Menu */}
        <input
          ref={fileInputRef}
          type="file"
          accept=".json,.robosa.json,application/json"
          onChange={handleFileChange}
          style={{ display: 'none' }}
        />
      </div>

      {/* Right: Streamlined Primary Controls (Circuit Check + RoboBrain + Run + Project Menu) */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '9px', flexShrink: 0 }}>
        {/* Rectangular Circuit Check Button + Student Coaching Popover */}
        <div ref={popoverAnchorRef} style={{ position: 'relative' }}>
          <RoboButton
            data-tour-id="tour-circuit-check"
            variant="secondary"
            sfx="tick"
            onClick={onToggleValidationPopover}
            aria-expanded={validationPopoverOpen}
            title="Check whether every part on your board has the power and ground wires it needs."
            style={{
              height: '34px',
              padding: '0 12px',
              backgroundColor: checkBg,
              borderColor: checkBorder,
              color: checkAccent,
              boxShadow: 'none',
            }}
          >
            {errorCount > 0 ? (
              <AlertCircle size={15} strokeWidth={2.2} />
            ) : warningCount > 0 ? (
              <AlertTriangle size={15} strokeWidth={2.2} />
            ) : (
              <CheckCircle2 size={15} strokeWidth={2.2} />
            )}
            <span>{checkLabel}</span>
          </RoboButton>

          {validationPopoverOpen && (
            <div
              role="dialog"
              aria-label="Circuit wiring check"
              className="rb-popover-panel"
              style={{
                position: 'absolute',
                top: '42px',
                right: 0,
                width: '370px',
                maxHeight: '360px',
                overflowY: 'auto',
                backgroundColor: 'var(--rb-bg-panel)',
                border: '1px solid var(--rb-border-strong)',
                borderRadius: '10px',
                padding: '14px',
                boxShadow: '0 18px 42px rgba(0, 0, 0, 0.72)',
                zIndex: 120,
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  borderBottom: '1px solid var(--rb-border)',
                  paddingBottom: '8px',
                }}
              >
                <span
                  style={{
                    fontSize: '14px',
                    fontWeight: 700,
                    color: 'var(--rb-text-main)',
                  }}
                >
                  Circuit Check
                </span>
                <button
                  type="button"
                  onClick={onCloseValidationPopover}
                  aria-label="Close circuit check"
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--rb-text-secondary)',
                    padding: '2px 4px',
                    display: 'inline-flex',
                    alignItems: 'center',
                  }}
                >
                  <X size={15} strokeWidth={2.2} />
                </button>
              </div>

              {validationIssues.length === 0 ? (
                <div
                  style={{
                    padding: '10px 12px',
                    borderRadius: '8px',
                    backgroundColor: 'var(--rb-mint-soft)',
                    border: '1px solid rgba(26, 209, 165, 0.35)',
                    color: 'var(--rb-mint-ink)',
                    fontSize: '12.5px',
                    lineHeight: 1.5,
                  }}
                >
                  Every wire on your board looks great! Press Run Circuit whenever you are ready to test your invention.
                </div>
              ) : (
                validationIssues.map((issue, idx) => {
                  const card = formatStudentValidationIssue(issue, components);
                  const isErr = card.severity === 'error';
                  const canAutoFix =
                    editable &&
                    Boolean(onAutoFixValidationIssue) &&
                    Boolean(issue.componentId && issue.componentPin) &&
                    (issue.code === 'MISSING_GROUND' || issue.code === 'MISSING_POWER');
                  return (
                    <div
                      key={`${issue.code}-${idx}`}
                      style={{
                        padding: '10px 12px',
                        borderRadius: '8px',
                        backgroundColor: isErr
                          ? 'var(--rb-coral-soft)'
                          : 'var(--rb-amber-soft)',
                        border: `1px solid ${
                          isErr
                            ? 'rgba(255, 82, 82, 0.42)'
                            : 'rgba(255, 176, 32, 0.42)'
                        }`,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '6px',
                      }}
                    >
                      <div
                        style={{
                          fontSize: '12.5px',
                          fontWeight: 700,
                          color: isErr ? 'var(--rb-coral-ink)' : 'var(--rb-amber-ink)',
                        }}
                      >
                        {card.title}
                      </div>
                      <div
                        style={{
                          fontSize: '12px',
                          color: 'var(--rb-text-main)',
                          lineHeight: 1.48,
                        }}
                      >
                        {card.guidance}
                      </div>
                      {canAutoFix && (
                        <RoboButton
                          variant="primary"
                          sfx="snap"
                          onClick={() => onAutoFixValidationIssue?.(issue)}
                          style={{
                            alignSelf: 'flex-start',
                            height: '27px',
                            padding: '0 10px',
                            fontSize: '11.5px',
                            marginTop: '2px',
                          }}
                        >
                          <Wrench size={12} strokeWidth={2.2} />
                          <span>
                            {issue.code === 'MISSING_GROUND'
                              ? 'Auto-Fix GND Wire'
                              : 'Auto-Fix 5V Power Wire'}
                          </span>
                        </RoboButton>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>

        {/* RoboBrain Blocks & Code Studio Button (Highlights Red on Code Error While Closed) */}
        <RoboButton
          data-tour-id="tour-code"
          variant={hasCompileError && !codeDrawerOpen ? 'danger' : 'secondary'}
          active={codeDrawerOpen}
          sfx="tick"
          className={
            hasCompileError && !codeDrawerOpen ? 'rb-robobrain-error-alert' : ''
          }
          onClick={onToggleCodeDrawer}
          title={
            hasCompileError && !codeDrawerOpen
              ? 'Your code has an error! Click RoboBrain to view and fix the highlighted line.'
              : 'Open the RoboBrain blocks and Arduino C++ studio.'
          }
          style={
            hasCompileError && !codeDrawerOpen
              ? {
                  backgroundColor: 'var(--rb-coral)',
                  borderColor: '#FF8A8A',
                  color: '#FFFFFF',
                }
              : undefined
          }
        >
          {hasCompileError && !codeDrawerOpen ? (
            <AlertCircle size={15} strokeWidth={2.3} />
          ) : (
            <Code2 size={15} strokeWidth={2.1} />
          )}
          <span>RoboBrain</span>
        </RoboButton>

        {/* Primary Fast-Forward Volt-Lime Run Circuit / Coral Stop CTA */}
        {isSimActive ? (
          <RoboButton
            data-tour-id="tour-run"
            variant="stop"
            sfx="stop"
            onClick={onStopSimulation}
            title="Turn off the power so you can move parts and rewire your circuit."
          >
            {isCompiling ? (
              <>
                <span
                  className="robosa-spinner"
                  style={{
                    width: '12px',
                    height: '12px',
                    borderColor: 'rgba(255, 255, 255, 0.35)',
                    borderTopColor: '#ffffff',
                  }}
                />
                <span>Uploading...</span>
              </>
            ) : (
              <>
                <Square size={12} fill="currentColor" strokeWidth={2} />
                <span>Stop</span>
              </>
            )}
          </RoboButton>
        ) : (
          <RoboButton
            data-tour-id="tour-run"
            variant="hero"
            fastForward
            sfx="run"
            onClick={onStartSimulation}
            title="Upload your code and power up your Arduino circuit!"
          >
            <Play size={13} fill="currentColor" strokeWidth={2.2} />
            <span>Run Circuit</span>
          </RoboButton>
        )}

        {/* Consolidated Project & Settings Menu (Hick's Law decluttering) */}
        <div ref={menuAnchorRef} style={{ position: 'relative' }}>
          <RoboButton
            data-tour-id="tour-project-menu"
            variant="icon"
            active={projectMenuOpen}
            sfx="tick"
            aria-expanded={projectMenuOpen}
            aria-haspopup="menu"
            onClick={() => setProjectMenuOpen((prev) => !prev)}
            title="Open project files, sound settings, theme switcher, and walkthrough."
            aria-label="Open project and settings menu"
          >
            <Menu size={16} strokeWidth={2.1} />
          </RoboButton>

          {projectMenuOpen && (
            <div
              role="menu"
              aria-label="Project and workbench settings"
              className="rb-popover-panel"
              style={{
                position: 'absolute',
                top: '42px',
                right: 0,
                width: '242px',
                backgroundColor: 'var(--rb-bg-panel)',
                border: '1px solid var(--rb-border-strong)',
                borderRadius: '10px',
                padding: '6px',
                boxShadow: 'var(--rb-shadow-elevated)',
                zIndex: 130,
                display: 'flex',
                flexDirection: 'column',
                gap: '3px',
              }}
            >
              <button
                type="button"
                role="menuitem"
                className="rb-menu-row"
                onClick={() => {
                  playSoundFx('click');
                  setProjectMenuOpen(false);
                  onExportJson();
                }}
              >
                <span className="rb-menu-row__lead">
                  <Save size={15} strokeWidth={2} />
                  <span>Save Circuit File</span>
                </span>
              </button>

              <button
                type="button"
                role="menuitem"
                className="rb-menu-row"
                disabled={!editable}
                onClick={() => {
                  playSoundFx('click');
                  setProjectMenuOpen(false);
                  fileInputRef.current?.click();
                }}
              >
                <span className="rb-menu-row__lead">
                  <FolderOpen size={15} strokeWidth={2} />
                  <span>Open Circuit File</span>
                </span>
              </button>

              <div
                style={{
                  height: '1px',
                  backgroundColor: 'var(--rb-border)',
                  margin: '4px 6px',
                }}
              />

              <button
                type="button"
                role="menuitem"
                className="rb-menu-row"
                onClick={() => toggleSfxMuted()}
              >
                <span className="rb-menu-row__lead">
                  {sfxMuted ? (
                    <VolumeX size={15} strokeWidth={2} />
                  ) : (
                    <Volume2 size={15} strokeWidth={2} />
                  )}
                  <span>Robotic Sound FX</span>
                </span>
                <span className="rb-menu-row__badge">
                  {sfxMuted ? 'Muted' : 'On'}
                </span>
              </button>

              <button
                type="button"
                role="menuitem"
                className="rb-menu-row"
                onClick={() => {
                  playSoundFx('tick');
                  toggleArtStyle();
                }}
              >
                <span className="rb-menu-row__lead">
                  <Palette size={15} strokeWidth={2} />
                  <span>Part Visual Style</span>
                </span>
                <span className="rb-menu-row__badge">
                  {artStyle === 'studio' ? 'Studio Art' : 'Real Parts'}
                </span>
              </button>

              <button
                type="button"
                role="menuitem"
                className="rb-menu-row"
                onClick={() => {
                  playSoundFx('tick');
                  onToggleTheme();
                }}
              >
                <span className="rb-menu-row__lead">
                  {theme === 'dark' ? (
                    <Sun size={15} strokeWidth={2} />
                  ) : (
                    <Moon size={15} strokeWidth={2} />
                  )}
                  <span>Workbench Theme</span>
                </span>
                <span className="rb-menu-row__badge">
                  {theme === 'dark' ? 'Dark' : 'Light'}
                </span>
              </button>

              {onOpenTour && (
                <button
                  type="button"
                  role="menuitem"
                  className="rb-menu-row"
                  onClick={() => {
                    playSoundFx('tick');
                    setProjectMenuOpen(false);
                    onOpenTour();
                  }}
                >
                  <span className="rb-menu-row__lead">
                    <HelpCircle size={15} strokeWidth={2} />
                    <span>Quick Walkthrough</span>
                  </span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
