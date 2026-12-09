/**
 * Robosa 2D Arduino Sandbox — Dual Blockly Themes (Obsidian Dark & Daylight Light)
 *
 * Designed for Blockly's rounded Zelos renderer with startHats enabled so
 * `On Start (setup)` and `Forever (loop)` carry authentic hat caps.
 */

import * as Blockly from 'blockly';

const SHARED_BLOCK_STYLES = {
  structure_blocks: {
    colourPrimary: '#D97706',
    colourSecondary: '#B45309',
    colourTertiary: '#92400E',
  },
  output_blocks: {
    colourPrimary: '#16A34A',
    colourSecondary: '#15803D',
    colourTertiary: '#166534',
  },
  sensor_blocks: {
    colourPrimary: '#0891B2',
    colourSecondary: '#0E7490',
    colourTertiary: '#155E75',
  },
  display_blocks: {
    colourPrimary: '#6D28D9',
    colourSecondary: '#5B21B6',
    colourTertiary: '#4C1D95',
  },
  logic_ic_blocks: {
    colourPrimary: '#0F766E',
    colourSecondary: '#115E59',
    colourTertiary: '#134E4A',
  },
  io_blocks: {
    colourPrimary: '#0D9488',
    colourSecondary: '#0F766E',
    colourTertiary: '#115E59',
  },
  serial_blocks: {
    colourPrimary: '#2563EB',
    colourSecondary: '#1D4ED8',
    colourTertiary: '#1E40AF',
  },
  control_blocks: {
    colourPrimary: '#E17009',
    colourSecondary: '#C25E07',
    colourTertiary: '#9A4A06',
  },
  logic_blocks: {
    colourPrimary: '#0284C7',
    colourSecondary: '#0369A1',
    colourTertiary: '#075985',
  },
  math_blocks: {
    colourPrimary: '#4F46E5',
    colourSecondary: '#4338CA',
    colourTertiary: '#3730A3',
  },
  text_blocks: {
    colourPrimary: '#059669',
    colourSecondary: '#047857',
    colourTertiary: '#065F46',
  },
  variable_blocks: {
    colourPrimary: '#DB2777',
    colourSecondary: '#BE185D',
    colourTertiary: '#9D174D',
  },
  procedure_blocks: {
    colourPrimary: '#7C3AED',
    colourSecondary: '#6D28D9',
    colourTertiary: '#5B21B6',
  },
};

const SHARED_CATEGORY_STYLES = {
  mat_category: { colour: '#84CC16' },
  structure_category: { colour: '#D97706' },
  output_category: { colour: '#16A34A' },
  sensor_category: { colour: '#0891B2' },
  display_category: { colour: '#6D28D9' },
  logic_ic_category: { colour: '#0F766E' },
  io_category: { colour: '#0D9488' },
  serial_category: { colour: '#2563EB' },
  control_category: { colour: '#E17009' },
  logic_category: { colour: '#0284C7' },
  math_category: { colour: '#4F46E5' },
  text_category: { colour: '#059669' },
  variable_category: { colour: '#DB2777' },
  procedure_category: { colour: '#7C3AED' },
};

const SHARED_FONT_STYLE = {
  family: 'Inter, system-ui, -apple-system, sans-serif',
  weight: '600',
  size: 11,
};

let darkThemeInstance: Blockly.Theme | null = null;
let lightThemeInstance: Blockly.Theme | null = null;

export function getRobosaBlocklyTheme(mode: 'dark' | 'light'): Blockly.Theme {
  if (mode === 'dark') {
    if (!darkThemeInstance) {
      darkThemeInstance = Blockly.Theme.defineTheme('robosaDark', {
        name: 'robosaDark',
        base: Blockly.Themes.Zelos,
        blockStyles: SHARED_BLOCK_STYLES,
        categoryStyles: SHARED_CATEGORY_STYLES,
        fontStyle: SHARED_FONT_STYLE,
        startHats: true,
        componentStyles: {
          workspaceBackgroundColour: '#0B100D',
          toolboxBackgroundColour: '#070A08',
          toolboxForegroundColour: '#E2ECE5',
          flyoutBackgroundColour: '#111814',
          flyoutForegroundColour: '#E2ECE5',
          flyoutOpacity: 0.96,
          scrollbarColour: '#28382E',
          scrollbarOpacity: 0.75,
          insertionMarkerColour: '#BEFF0A',
          insertionMarkerOpacity: 0.45,
          cursorColour: '#BEFF0A',
        },
      });
    }
    return darkThemeInstance;
  }

  if (!lightThemeInstance) {
    lightThemeInstance = Blockly.Theme.defineTheme('robosaLight', {
      name: 'robosaLight',
      base: Blockly.Themes.Zelos,
      blockStyles: SHARED_BLOCK_STYLES,
      categoryStyles: SHARED_CATEGORY_STYLES,
      fontStyle: SHARED_FONT_STYLE,
      startHats: true,
      componentStyles: {
        workspaceBackgroundColour: '#F6F8F5',
        toolboxBackgroundColour: '#FFFFFF',
        toolboxForegroundColour: '#18241C',
        flyoutBackgroundColour: '#EDF2EB',
        flyoutForegroundColour: '#18241C',
        flyoutOpacity: 0.97,
        scrollbarColour: '#B8C9BC',
        scrollbarOpacity: 0.8,
        insertionMarkerColour: '#16A34A',
        insertionMarkerOpacity: 0.4,
        cursorColour: '#16A34A',
      },
    });
  }
  return lightThemeInstance;
}
