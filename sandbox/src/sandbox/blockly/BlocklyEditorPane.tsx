/**
 * Robosa 2D Arduino Sandbox — Blockly Visual Workspace React Component
 *
 * Mounts Google Blockly with the rounded Zelos renderer, dual Obsidian/Daylight
 * Robosa themes, automatic ResizeObserver layout syncing, live C++ emission,
 * and active-block selection reporting for `Blocks + Text` line highlighting.
 */

import React, { useEffect, useMemo, useRef } from 'react';
import * as Blockly from 'blockly';
import type { CircuitState } from '../types';
import {
  generateArduinoFromWorkspace,
  type BlockLineRange,
} from './arduinoGenerator';
import { setBlocklyCircuitContext } from './blocklyContext';
import {
  DEFAULT_BLOCKLY_STARTER_WORKSPACE,
  registerCoreBlocks,
} from './blocks/coreBlocks';
import { registerDisplayBlocks } from './blocks/displayBlocks';
import { registerOutputBlocks } from './blocks/ioOutputBlocks';
import { registerLogicIcBlocks } from './blocks/logicIcBlocks';
import { registerSensorBlocks } from './blocks/sensorInputBlocks';
import { getRobosaBlocklyTheme } from './robosaBlocklyTheme';
import { buildRobosaToolbox } from './toolboxBuilder';

export interface BlocklyWorkspaceChangePayload {
  workspaceJson: Record<string, unknown>;
  code: string;
  blockLineMap: Record<string, BlockLineRange>;
}

export interface BlocklyEditorPaneProps {
  circuit: CircuitState;
  workspaceJson?: Record<string, unknown>;
  theme: 'dark' | 'light';
  editable: boolean;
  onWorkspaceChange: (payload: BlocklyWorkspaceChangePayload) => void;
  onSelectBlock?: (blockId: string | null) => void;
}

const MUTATION_EVENT_TYPES = new Set<string>([
  Blockly.Events.BLOCK_CREATE,
  Blockly.Events.BLOCK_DELETE,
  Blockly.Events.BLOCK_CHANGE,
  Blockly.Events.BLOCK_MOVE,
  Blockly.Events.VAR_CREATE,
  Blockly.Events.VAR_DELETE,
  Blockly.Events.VAR_RENAME,
]);

export const BlocklyEditorPane: React.FC<BlocklyEditorPaneProps> = ({
  circuit,
  workspaceJson,
  theme,
  editable,
  onWorkspaceChange,
  onSelectBlock,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const workspaceRef = useRef<Blockly.WorkspaceSvg | null>(null);
  const suppressEmitRef = useRef(false);
  const lastEmittedSerializedRef = useRef<string>('');
  const latestWorkspaceJsonRef = useRef<Record<string, unknown> | undefined>(workspaceJson);
  latestWorkspaceJsonRef.current = workspaceJson;
  const latestCircuitRef = useRef<CircuitState>(circuit);
  latestCircuitRef.current = circuit;

  // Keep module-level circuit context synchronously up to date for dynamic dropdowns & codegen
  setBlocklyCircuitContext(circuit);

  // Structural fingerprint of placed parts, labels, relevant props, and wires
  const circuitFingerprint = useMemo(
    () =>
      JSON.stringify({
        board: circuit.board,
        comps: circuit.components.map((c) => ({
          id: c.id,
          type: c.type,
          label: c.label ?? '',
          common: 'common' in c.props ? c.props.common : undefined,
          pinMode: 'pinMode' in c.props ? c.props.pinMode : undefined,
          i2cAddress: 'i2cAddress' in c.props ? c.props.i2cAddress : undefined,
        })),
        wires: circuit.wires.map((w) => [w.from, w.to]),
      }),
    [circuit.board, circuit.components, circuit.wires]
  );

  const onChangeCbRef = useRef(onWorkspaceChange);
  const onSelectCbRef = useRef(onSelectBlock);
  useEffect(() => {
    onChangeCbRef.current = onWorkspaceChange;
    onSelectCbRef.current = onSelectBlock;
  }, [onWorkspaceChange, onSelectBlock]);

  // Mount & configure Blockly workspace (re-injects cleanly on editable/readOnly toggle)
  useEffect(() => {
    const host = containerRef.current;
    if (!host) return;

    registerCoreBlocks();
    registerOutputBlocks();
    registerSensorBlocks();
    registerDisplayBlocks();
    registerLogicIcBlocks();
    setBlocklyCircuitContext(latestCircuitRef.current);

    const ws = Blockly.inject(host, {
      renderer: 'zelos',
      theme: getRobosaBlocklyTheme(theme),
      toolbox: editable ? buildRobosaToolbox(latestCircuitRef.current) : undefined,
      readOnly: !editable,
      trashcan: editable,
      sounds: false,
      grid: {
        spacing: 22,
        length: 2,
        colour: theme === 'dark' ? '#1E2A22' : '#CBD8C9',
        snap: true,
      },
      move: {
        scrollbars: { horizontal: true, vertical: true },
        drag: true,
        wheel: false,
      },
      zoom: {
        controls: true,
        wheel: true,
        startScale: 0.86,
        maxScale: 1.8,
        minScale: 0.45,
        scaleSpeed: 1.12,
      },
    });

    workspaceRef.current = ws;

    const initialState = latestWorkspaceJsonRef.current ?? DEFAULT_BLOCKLY_STARTER_WORKSPACE;
    suppressEmitRef.current = true;
    try {
      Blockly.serialization.workspaces.load(initialState, ws);
    } catch {
      Blockly.serialization.workspaces.load(DEFAULT_BLOCKLY_STARTER_WORKSPACE, ws);
    } finally {
      suppressEmitRef.current = false;
    }

    // Emit initial generated C++ & line map right after mounting so Blocks + Text is immediately synced
    const initialSaved = Blockly.serialization.workspaces.save(ws) as Record<string, unknown>;
    lastEmittedSerializedRef.current = JSON.stringify(initialSaved);
    const initialGen = generateArduinoFromWorkspace(ws);
    if (editable) {
      onChangeCbRef.current({
        workspaceJson: initialSaved,
        code: initialGen.code,
        blockLineMap: initialGen.blockLineMap,
      });
    }

    const handleEvent = (event: Blockly.Events.Abstract) => {
      if (event.type === Blockly.Events.SELECTED) {
        const sel = event as Blockly.Events.Selected;
        onSelectCbRef.current?.(sel.newElementId ?? null);
        return;
      }

      if (suppressEmitRef.current || !editable || ws.isDragging()) return;
      if (event.isUiEvent || !MUTATION_EVENT_TYPES.has(event.type)) return;

      const saved = Blockly.serialization.workspaces.save(ws) as Record<string, unknown>;
      lastEmittedSerializedRef.current = JSON.stringify(saved);
      const gen = generateArduinoFromWorkspace(ws);
      onChangeCbRef.current({
        workspaceJson: saved,
        code: gen.code,
        blockLineMap: gen.blockLineMap,
      });
    };

    ws.addChangeListener(handleEvent);

    const resizeObserver = new ResizeObserver(() => {
      if (workspaceRef.current) {
        Blockly.svgResize(workspaceRef.current);
      }
    });
    resizeObserver.observe(host);

    // Ensure initial SVG sizing is exact after flex layout settles
    const rafId = requestAnimationFrame(() => {
      if (workspaceRef.current) {
        Blockly.svgResize(workspaceRef.current);
      }
    });

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      ws.removeChangeListener(handleEvent);
      ws.dispose();
      workspaceRef.current = null;
    };
  }, [editable]);

  // Sync Dark / Light theme live without recreating workspace
  useEffect(() => {
    const ws = workspaceRef.current;
    if (!ws) return;
    ws.setTheme(getRobosaBlocklyTheme(theme));
  }, [theme]);

  // Refresh dynamic "On Your Mat" toolbox & regenerate C++ whenever components or wires change!
  useEffect(() => {
    const ws = workspaceRef.current;
    if (!ws || !editable) return;
    setBlocklyCircuitContext(latestCircuitRef.current);
    ws.updateToolbox(buildRobosaToolbox(latestCircuitRef.current));
    if (!ws.isDragging()) {
      const saved = Blockly.serialization.workspaces.save(ws) as Record<string, unknown>;
      lastEmittedSerializedRef.current = JSON.stringify(saved);
      const gen = generateArduinoFromWorkspace(ws);
      onChangeCbRef.current({
        workspaceJson: saved,
        code: gen.code,
        blockLineMap: gen.blockLineMap,
      });
    }
  }, [circuitFingerprint, editable]);

  // Sync external workspace changes (e.g. Undo/Redo, Load JSON, Switch Preset)
  useEffect(() => {
    const ws = workspaceRef.current;
    if (!ws) return;
    const target = workspaceJson ?? DEFAULT_BLOCKLY_STARTER_WORKSPACE;
    const serialized = JSON.stringify(target);
    if (serialized === lastEmittedSerializedRef.current) return;

    suppressEmitRef.current = true;
    try {
      ws.clear();
      Blockly.serialization.workspaces.load(target, ws);
      lastEmittedSerializedRef.current = serialized;
    } catch {
      // Ignore malformed external workspace JSON
    } finally {
      suppressEmitRef.current = false;
    }
  }, [workspaceJson]);

  return (
    <div
      ref={containerRef}
      className="rb-blockly-host"
      aria-label="Blockly visual programming workspace"
      style={{
        width: '100%',
        height: '100%',
        minHeight: 0,
        minWidth: 0,
        position: 'relative',
      }}
    />
  );
};
