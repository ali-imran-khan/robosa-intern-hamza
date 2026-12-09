import React, { useMemo, useState } from 'react';
import Fuse from 'fuse.js';
import {
  ChevronDown,
  ChevronRight,
  Eye,
  Search,
  X,
} from 'lucide-react';
import {
  COMPONENT_REGISTRY,
  COMPONENT_TYPES,
  PALETTE_CATEGORIES,
  createDefaultComponentProps,
  type ComponentType,
  type PaletteCategoryId,
} from '../componentRegistry';
import { SANDBOX_PRESET_LIST, type SandboxPresetId } from '../presets';
import { STUDENT_PART_PROFILES } from '../studentCopy';
import type { SandboxComponent, SupportedBoardId } from '../types';
import { playSoundFx } from '../ui';
import { SandboxUnoBoard, WokwiPartRenderer } from './WokwiPartRenderer';

export type RightDockTab = 'parts' | 'presets';
export type PaletteScope = 'starter' | 'all';

/**
 * 12 hand-picked Starter Essentials for junior learners (Hick's Law).
 * Arduino Uno + 11 iconic starter parts cover LEDs, buttons, dials, sound,
 * motion, sensors, breadboarding, and standalone battery labs.
 */
export const STARTER_ESSENTIAL_COMPONENT_TYPES: readonly ComponentType[] = [
  'breadboard-full',
  'led',
  'rgb-led',
  'resistor',
  'pushbutton',
  'potentiometer',
  'buzzer',
  'micro-servo',
  'hcsr04',
  'tmp36',
  'battery-9v',
];

interface SearchIndexEntry {
  target: ComponentType | 'uno';
  friendlyName: string;
  label: string;
  categoryLabel: string;
  keywords: string;
  pins: string;
}

const SEARCH_INDEX_ITEMS: readonly SearchIndexEntry[] = [
  {
    target: 'uno',
    friendlyName: 'Arduino Uno Board',
    label: 'Arduino Uno R3 Microcontroller',
    categoryLabel: 'Controllers',
    keywords: 'arduino uno r3 board microcontroller controller brain computer',
    pins: 'D0 D1 D2 D3 D4 D5 D6 D7 D8 D9 D10 D11 D12 D13 A0 A1 A2 A3 A4 A5 5V 3.3V GND VIN',
  },
  ...COMPONENT_TYPES.map((type) => {
    const entry = COMPONENT_REGISTRY[type];
    const profile = STUDENT_PART_PROFILES[type];
    const cat = PALETTE_CATEGORIES.find((c) => c.id === entry.paletteCategory);
    return {
      target: type,
      friendlyName: profile.friendlyName,
      label: entry.label,
      categoryLabel: cat?.label ?? entry.paletteCategory,
      keywords: [profile.summary, ...entry.searchKeywords].join(' '),
      pins: entry.pins.map((p) => p.id).join(' '),
    };
  }),
];

const PARTS_FUSE = new Fuse(SEARCH_INDEX_ITEMS, {
  keys: [
    { name: 'friendlyName', weight: 0.42 },
    { name: 'label', weight: 0.25 },
    { name: 'keywords', weight: 0.2 },
    { name: 'categoryLabel', weight: 0.08 },
    { name: 'pins', weight: 0.05 },
  ],
  threshold: 0.44,
  ignoreLocation: true,
  minMatchCharLength: 2,
});

export interface ComponentPaletteProps {
  isOpen: boolean;
  disabled?: boolean;
  board: SupportedBoardId;
  activePresetId: SandboxPresetId | 'custom';
  onToggleOpen: () => void;
  onSetBoard: (board: SupportedBoardId) => void;
  onSpawnComponent: (type: ComponentType) => void;
  onObservePart: (target: ComponentType | 'uno') => void;
  onSelectPreset: (id: SandboxPresetId) => void;
}

const THUMBNAIL_SCALES: Record<ComponentType, number> = {
  resistor: 0.92,
  capacitor: 1.05,
  'polarized-capacitor': 0.96,
  diode: 0.92,
  'zener-diode': 0.92,
  inductor: 0.92,
  'slide-switch': 1.05,
  'dip-switch-8': 0.68,
  fuse: 0.92,
  led: 0.9,
  pushbutton: 0.72,
  potentiometer: 0.66,
  ldr: 0.34,
  tmp36: 0.42,
  hcsr04: 0.35,
  buzzer: 0.62,
  'breadboard-full': 0.1,
  'breadboard-half': 0.2,
  'breadboard-mini': 0.34,
  'header-8pin': 0.76,
  'usb-standard-a': 0.95,
  'battery-9v': 0.62,
  'battery-aa': 0.68,
  'battery-coin-3v': 0.85,
  'solar-cell': 0.62,
  'battery-potato': 0.72,
  'battery-lemon': 0.72,
  multimeter: 0.4,
  'bench-power-supply': 0.42,
  oscilloscope: 0.37,
  'npn-transistor': 0.96,
  'pnp-transistor': 0.96,
  'nmos-transistor': 0.86,
  'relay-spdt': 0.68,
  'regulator-5v': 0.86,
  'regulator-3v3': 0.86,
  l293d: 0.72,
  'ldr-bare': 1.0,
  photodiode: 1.0,
  'ambient-light-sensor': 0.85,
  'flex-sensor': 0.56,
  'force-sensor': 0.66,
  'ir-sensor': 0.55,
  'pir-sensor': 0.54,
  'soil-moisture': 0.56,
  'gas-sensor': 0.44,
  'tilt-sensor': 0.65,
  'keypad-4x4': 0.16,
  'rgb-led': 0.72,
  'light-bulb': 0.72,
  'vibration-motor': 0.85,
  'dc-motor': 0.65,
  'micro-servo': 0.36,
  'ir-remote': 0.24,
  'seven-segment': 0.62,
  'seven-segment-clock': 0.28,
  'lcd-16x2': 0.2,
  'ic-74hc00': 0.78,
  'ic-74hc08': 0.78,
  'ic-74hc32': 0.78,
  'ic-74hc02': 0.78,
  'ic-74hc86': 0.78,
  'ic-74hc04': 0.78,
  'ic-triple-3in': 0.78,
  'ic-dual-4in': 0.78,
  'ic-4bit-latch': 0.72,
  'ic-binary-counter': 0.78,
  'ic-4bit-adder': 0.72,
  'ic-shift-register': 0.72,
  'ic-7seg-decoder': 0.72,
  'ic-dual-jk-ff': 0.78,
  'ic-dual-d-ff': 0.78,
};

const PREVIEW_FIXTURES: Record<ComponentType, SandboxComponent> = {
  resistor: { id: 'preview-resistor', type: 'resistor', x: 0, y: 0, props: createDefaultComponentProps('resistor') },
  capacitor: { id: 'preview-cap', type: 'capacitor', x: 0, y: 0, props: createDefaultComponentProps('capacitor') },
  'polarized-capacitor': { id: 'preview-pcap', type: 'polarized-capacitor', x: 0, y: 0, props: createDefaultComponentProps('polarized-capacitor') },
  diode: { id: 'preview-diode', type: 'diode', x: 0, y: 0, props: createDefaultComponentProps('diode') },
  'zener-diode': { id: 'preview-zener', type: 'zener-diode', x: 0, y: 0, props: createDefaultComponentProps('zener-diode') },
  inductor: { id: 'preview-inductor', type: 'inductor', x: 0, y: 0, props: createDefaultComponentProps('inductor') },
  'slide-switch': { id: 'preview-slide-switch', type: 'slide-switch', x: 0, y: 0, props: createDefaultComponentProps('slide-switch') },
  'dip-switch-8': { id: 'preview-dip8', type: 'dip-switch-8', x: 0, y: 0, props: createDefaultComponentProps('dip-switch-8') },
  fuse: { id: 'preview-fuse', type: 'fuse', x: 0, y: 0, props: createDefaultComponentProps('fuse') },
  led: { id: 'preview-led', type: 'led', x: 0, y: 0, props: createDefaultComponentProps('led') },
  pushbutton: { id: 'preview-btn', type: 'pushbutton', x: 0, y: 0, props: createDefaultComponentProps('pushbutton') },
  potentiometer: { id: 'preview-pot', type: 'potentiometer', x: 0, y: 0, props: createDefaultComponentProps('potentiometer') },
  ldr: { id: 'preview-ldr', type: 'ldr', x: 0, y: 0, props: createDefaultComponentProps('ldr') },
  tmp36: { id: 'preview-tmp36', type: 'tmp36', x: 0, y: 0, props: createDefaultComponentProps('tmp36') },
  hcsr04: { id: 'preview-hcsr04', type: 'hcsr04', x: 0, y: 0, props: createDefaultComponentProps('hcsr04') },
  buzzer: { id: 'preview-buzzer', type: 'buzzer', x: 0, y: 0, props: createDefaultComponentProps('buzzer') },
  'breadboard-full': { id: 'preview-bb-full', type: 'breadboard-full', x: 0, y: 0, props: createDefaultComponentProps('breadboard-full') },
  'breadboard-half': { id: 'preview-bb-half', type: 'breadboard-half', x: 0, y: 0, props: createDefaultComponentProps('breadboard-half') },
  'breadboard-mini': { id: 'preview-bb-mini', type: 'breadboard-mini', x: 0, y: 0, props: createDefaultComponentProps('breadboard-mini') },
  'header-8pin': { id: 'preview-header-8pin', type: 'header-8pin', x: 0, y: 0, props: createDefaultComponentProps('header-8pin') },
  'usb-standard-a': { id: 'preview-usb-a', type: 'usb-standard-a', x: 0, y: 0, props: createDefaultComponentProps('usb-standard-a') },
  'battery-9v': { id: 'preview-bat-9v', type: 'battery-9v', x: 0, y: 0, props: createDefaultComponentProps('battery-9v') },
  'battery-aa': { id: 'preview-bat-aa', type: 'battery-aa', x: 0, y: 0, props: createDefaultComponentProps('battery-aa') },
  'battery-coin-3v': { id: 'preview-bat-coin', type: 'battery-coin-3v', x: 0, y: 0, props: createDefaultComponentProps('battery-coin-3v') },
  'solar-cell': { id: 'preview-solar', type: 'solar-cell', x: 0, y: 0, props: createDefaultComponentProps('solar-cell') },
  'battery-potato': { id: 'preview-potato', type: 'battery-potato', x: 0, y: 0, props: createDefaultComponentProps('battery-potato') },
  'battery-lemon': { id: 'preview-lemon', type: 'battery-lemon', x: 0, y: 0, props: createDefaultComponentProps('battery-lemon') },
  multimeter: { id: 'preview-dmm', type: 'multimeter', x: 0, y: 0, props: createDefaultComponentProps('multimeter') },
  'bench-power-supply': { id: 'preview-psu', type: 'bench-power-supply', x: 0, y: 0, props: createDefaultComponentProps('bench-power-supply') },
  oscilloscope: { id: 'preview-scope', type: 'oscilloscope', x: 0, y: 0, props: createDefaultComponentProps('oscilloscope') },
  'npn-transistor': { id: 'preview-npn', type: 'npn-transistor', x: 0, y: 0, props: createDefaultComponentProps('npn-transistor') },
  'pnp-transistor': { id: 'preview-pnp', type: 'pnp-transistor', x: 0, y: 0, props: createDefaultComponentProps('pnp-transistor') },
  'nmos-transistor': { id: 'preview-nmos', type: 'nmos-transistor', x: 0, y: 0, props: createDefaultComponentProps('nmos-transistor') },
  'relay-spdt': { id: 'preview-relay', type: 'relay-spdt', x: 0, y: 0, props: createDefaultComponentProps('relay-spdt') },
  'regulator-5v': { id: 'preview-7805', type: 'regulator-5v', x: 0, y: 0, props: createDefaultComponentProps('regulator-5v') },
  'regulator-3v3': { id: 'preview-3v3', type: 'regulator-3v3', x: 0, y: 0, props: createDefaultComponentProps('regulator-3v3') },
  l293d: { id: 'preview-l293d', type: 'l293d', x: 0, y: 0, props: createDefaultComponentProps('l293d') },
  'ldr-bare': { id: 'preview-ldr-bare', type: 'ldr-bare', x: 0, y: 0, props: createDefaultComponentProps('ldr-bare') },
  photodiode: { id: 'preview-photodiode', type: 'photodiode', x: 0, y: 0, props: createDefaultComponentProps('photodiode') },
  'ambient-light-sensor': { id: 'preview-ambient', type: 'ambient-light-sensor', x: 0, y: 0, props: createDefaultComponentProps('ambient-light-sensor') },
  'flex-sensor': { id: 'preview-flex', type: 'flex-sensor', x: 0, y: 0, props: createDefaultComponentProps('flex-sensor') },
  'force-sensor': { id: 'preview-force', type: 'force-sensor', x: 0, y: 0, props: createDefaultComponentProps('force-sensor') },
  'ir-sensor': { id: 'preview-ir', type: 'ir-sensor', x: 0, y: 0, props: createDefaultComponentProps('ir-sensor') },
  'pir-sensor': { id: 'preview-pir', type: 'pir-sensor', x: 0, y: 0, props: createDefaultComponentProps('pir-sensor') },
  'soil-moisture': { id: 'preview-soil', type: 'soil-moisture', x: 0, y: 0, props: createDefaultComponentProps('soil-moisture') },
  'gas-sensor': { id: 'preview-gas', type: 'gas-sensor', x: 0, y: 0, props: createDefaultComponentProps('gas-sensor') },
  'tilt-sensor': { id: 'preview-tilt', type: 'tilt-sensor', x: 0, y: 0, props: createDefaultComponentProps('tilt-sensor') },
  'keypad-4x4': { id: 'preview-keypad', type: 'keypad-4x4', x: 0, y: 0, props: createDefaultComponentProps('keypad-4x4') },
  'rgb-led': { id: 'preview-rgb', type: 'rgb-led', x: 0, y: 0, props: createDefaultComponentProps('rgb-led') },
  'light-bulb': { id: 'preview-bulb', type: 'light-bulb', x: 0, y: 0, props: createDefaultComponentProps('light-bulb') },
  'vibration-motor': { id: 'preview-vibe', type: 'vibration-motor', x: 0, y: 0, props: createDefaultComponentProps('vibration-motor') },
  'dc-motor': { id: 'preview-dcmotor', type: 'dc-motor', x: 0, y: 0, props: createDefaultComponentProps('dc-motor') },
  'micro-servo': { id: 'preview-servo', type: 'micro-servo', x: 0, y: 0, props: createDefaultComponentProps('micro-servo') },
  'ir-remote': { id: 'preview-ir-remote', type: 'ir-remote', x: 0, y: 0, props: createDefaultComponentProps('ir-remote') },
  'seven-segment': { id: 'preview-7seg', type: 'seven-segment', x: 0, y: 0, props: createDefaultComponentProps('seven-segment') },
  'seven-segment-clock': { id: 'preview-clock', type: 'seven-segment-clock', x: 0, y: 0, props: createDefaultComponentProps('seven-segment-clock') },
  'lcd-16x2': { id: 'preview-lcd', type: 'lcd-16x2', x: 0, y: 0, props: createDefaultComponentProps('lcd-16x2') },
  'ic-74hc00': { id: 'preview-74hc00', type: 'ic-74hc00', x: 0, y: 0, props: createDefaultComponentProps('ic-74hc00') },
  'ic-74hc08': { id: 'preview-74hc08', type: 'ic-74hc08', x: 0, y: 0, props: createDefaultComponentProps('ic-74hc08') },
  'ic-74hc32': { id: 'preview-74hc32', type: 'ic-74hc32', x: 0, y: 0, props: createDefaultComponentProps('ic-74hc32') },
  'ic-74hc02': { id: 'preview-74hc02', type: 'ic-74hc02', x: 0, y: 0, props: createDefaultComponentProps('ic-74hc02') },
  'ic-74hc86': { id: 'preview-74hc86', type: 'ic-74hc86', x: 0, y: 0, props: createDefaultComponentProps('ic-74hc86') },
  'ic-74hc04': { id: 'preview-74hc04', type: 'ic-74hc04', x: 0, y: 0, props: createDefaultComponentProps('ic-74hc04') },
  'ic-triple-3in': { id: 'preview-triple-3in', type: 'ic-triple-3in', x: 0, y: 0, props: createDefaultComponentProps('ic-triple-3in') },
  'ic-dual-4in': { id: 'preview-dual-4in', type: 'ic-dual-4in', x: 0, y: 0, props: createDefaultComponentProps('ic-dual-4in') },
  'ic-4bit-latch': { id: 'preview-latch', type: 'ic-4bit-latch', x: 0, y: 0, props: createDefaultComponentProps('ic-4bit-latch') },
  'ic-binary-counter': { id: 'preview-counter', type: 'ic-binary-counter', x: 0, y: 0, props: createDefaultComponentProps('ic-binary-counter') },
  'ic-4bit-adder': { id: 'preview-adder', type: 'ic-4bit-adder', x: 0, y: 0, props: createDefaultComponentProps('ic-4bit-adder') },
  'ic-shift-register': { id: 'preview-595', type: 'ic-shift-register', x: 0, y: 0, props: createDefaultComponentProps('ic-shift-register') },
  'ic-7seg-decoder': { id: 'preview-4511', type: 'ic-7seg-decoder', x: 0, y: 0, props: createDefaultComponentProps('ic-7seg-decoder') },
  'ic-dual-jk-ff': { id: 'preview-jkff', type: 'ic-dual-jk-ff', x: 0, y: 0, props: createDefaultComponentProps('ic-dual-jk-ff') },
  'ic-dual-d-ff': { id: 'preview-dff', type: 'ic-dual-d-ff', x: 0, y: 0, props: createDefaultComponentProps('ic-dual-d-ff') },
};

const PRESET_STUDENT_GUIDES: Record<
  SandboxPresetId,
  {
    headline: string;
    story: string;
    partsSummary: string;
  }
> = {
  'blank-uno': {
    headline: 'Fresh Empty Board',
    story:
      'Start from a clean Arduino Uno board so you can invent your very own circuit from scratch.',
    partsSummary: 'Includes an Arduino Uno ready for your parts',
  },
  'pushbutton-toggle': {
    headline: 'Button Light Switch',
    story:
      'Press the button on Pin D2 to flip the green LED on Pin D13 on and off like a real room light.',
    partsSummary: 'Uses 1 Push Button and 1 Glowing LED',
  },
  'analog-dimmer': {
    headline: 'Dimmer Dial & Alarm',
    story:
      'Turn the dial on Pin A0 to fade the yellow LED smoothly, and turn it high to ring the buzzer alarm.',
    partsSummary: 'Uses 1 Twist Dial, 1 Glowing LED, and 1 Piezo Buzzer',
  },
  'smart-distance-alarm': {
    headline: 'Smart Distance Alarm',
    story:
      'Slide the ultrasonic sensor closer to change the RGB LED from green to yellow to red and trigger a warning beep.',
    partsSummary: 'Uses 1 Ultrasonic Sensor, 1 RGB LED, and 1 Piezo Buzzer',
  },
  'potato-power-lab': {
    headline: 'Potato Battery LED Lab',
    story:
      'Chain three potato cells together to build enough voltage to light a red LED and watch it live on a voltmeter.',
    partsSummary: 'Uses 3 Potato Batteries, 1 Red LED, and 1 Digital Multimeter',
  },
  'logic-gate-lab': {
    headline: 'AND Logic Gate Lab',
    story:
      'Flip both slide switches right to feed HIGH into the 74HC08 chip and watch the green output LED light up.',
    partsSummary: 'Uses 1 Bench Supply, 2 Slide Switches, 1 74HC08 Chip, and 1 LED',
  },
  'motor-hbridge-lab': {
    headline: 'H-Bridge Motor Reverser',
    story:
      'Run the circuit and slide the switch back and forth to reverse a DC motor through a 74HC04 inverter and L293D chip.',
    partsSummary: 'Uses 1 Bench Supply, 1 Regulator, 1 Inverter, 1 L293D, and 1 DC Motor',
  },
};

export const ComponentPalette: React.FC<ComponentPaletteProps> = ({
  isOpen,
  disabled = false,
  board,
  activePresetId,
  onToggleOpen,
  onSetBoard,
  onSpawnComponent,
  onObservePart,
  onSelectPreset,
}) => {
  const [activeTab, setActiveTab] = useState<RightDockTab>('parts');
  const [paletteScope, setPaletteScope] = useState<PaletteScope>('starter');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [collapsedCategories, setCollapsedCategories] = useState<
    Partial<Record<PaletteCategoryId | 'controllers', boolean>>
  >({});

  const trimmedQuery = searchQuery.trim();
  const isSearching = trimmedQuery.length > 0;

  // Postel's Law typo-tolerant fuzzy search across all 73 catalog items
  const fuzzySearchTargets = useMemo((): readonly (ComponentType | 'uno')[] => {
    if (!isSearching) return [];
    if (trimmedQuery.length === 1) {
      const q = trimmedQuery.toLowerCase();
      return SEARCH_INDEX_ITEMS.filter(
        (item) =>
          item.friendlyName.toLowerCase().includes(q) ||
          item.label.toLowerCase().includes(q)
      ).map((item) => item.target);
    }
    return PARTS_FUSE.search(trimmedQuery).map((res) => res.item.target);
  }, [isSearching, trimmedQuery]);

  const groupedParts = useMemo(() => {
    return PALETTE_CATEGORIES.map((cat) => ({
      category: cat,
      types: COMPONENT_TYPES.filter(
        (type) => COMPONENT_REGISTRY[type].paletteCategory === cat.id
      ),
    })).filter((group) => group.types.length > 0);
  }, []);

  const toggleCategory = (id: PaletteCategoryId | 'controllers') => {
    playSoundFx('tick');
    setCollapsedCategories((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const totalCatalogCount = COMPONENT_TYPES.length + 1;
  const starterCount = STARTER_ESSENTIAL_COMPONENT_TYPES.length + 1;

  const renderUnoTile = () => (
    <div key="uno" className="rb-part-tile">
      <button
        type="button"
        className="rb-part-tile__body"
        disabled={disabled}
        onClick={() => onSetBoard(board === 'uno' ? 'none' : 'uno')}
        title={
          disabled
            ? 'Press Stop in the top bar before adding or removing the Arduino board.'
            : board === 'uno'
              ? 'Click to remove the Arduino Uno board for battery-only circuits.'
              : 'Click to place the Arduino Uno board onto your workbench.'
        }
      >
        <div className="rb-part-tile__thumb">
          <div
            style={{
              transform: 'scale(0.18)',
              transformOrigin: 'center center',
              pointerEvents: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <SandboxUnoBoard ledPower={board === 'uno'} />
          </div>
          <span
            style={{
              position: 'absolute',
              top: '4px',
              right: '4px',
              fontFamily: 'var(--font-mono)',
              fontSize: '9px',
              fontWeight: 700,
              padding: '1px 5px',
              borderRadius: '4px',
              border:
                board === 'uno'
                  ? '1px solid var(--rb-border-olive)'
                  : '1px solid var(--rb-border-strong)',
              backgroundColor:
                board === 'uno' ? 'var(--rb-bg-olive)' : 'var(--rb-bg-panel)',
              color:
                board === 'uno' ? 'var(--rb-volt-ink)' : 'var(--rb-text-secondary)',
            }}
          >
            {board === 'uno' ? 'On Mat' : 'Add'}
          </span>
        </div>
        <span className="rb-part-tile__name">Arduino Uno</span>
      </button>

      <div className="rb-part-observe-tray">
        <div className="rb-part-observe-inner">
          <button
            type="button"
            className="rb-part-observe-btn"
            onClick={() => {
              playSoundFx('tick');
              onObservePart('uno');
            }}
            title="Inspect Arduino Uno pins, wiring guide, and starter code up close."
          >
            <Eye size={12} strokeWidth={2.2} />
            <span>Observe</span>
          </button>
        </div>
      </div>
    </div>
  );

  const renderComponentTile = (type: ComponentType) => {
    const profile = STUDENT_PART_PROFILES[type];
    const scale = THUMBNAIL_SCALES[type];

    return (
      <div key={type} className="rb-part-tile">
        <button
          type="button"
          className="rb-part-tile__body"
          disabled={disabled}
          onClick={() => onSpawnComponent(type)}
          title={
            disabled
              ? 'Press Stop in the top bar before adding new parts.'
              : `${profile.friendlyName} — ${profile.summary}`
          }
        >
          <div className="rb-part-tile__thumb">
            <div
              style={{
                transform: `scale(${scale})`,
                transformOrigin: 'center center',
                pointerEvents: 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <WokwiPartRenderer component={PREVIEW_FIXTURES[type]} />
            </div>
          </div>
          <span className="rb-part-tile__name">{profile.friendlyName}</span>
        </button>

        <div className="rb-part-observe-tray">
          <div className="rb-part-observe-inner">
            <button
              type="button"
              className="rb-part-observe-btn"
              onClick={() => {
                playSoundFx('tick');
                onObservePart(type);
              }}
              title={`Study ${profile.friendlyName} pins, wiring guide, and code before placing it.`}
            >
              <Eye size={12} strokeWidth={2.2} />
              <span>Observe</span>
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div
      className={`rb-right-dock-shell ${!isOpen ? 'rb-right-dock-shell--closed' : ''}`}
      style={{ width: isOpen ? '320px' : '0px' }}
    >
      {/* Smooth Hide / Unhide Edge Handle */}
      <button
        data-tour-id="tour-dock-toggle"
        type="button"
        className="rb-dock-edge-handle"
        onClick={onToggleOpen}
        aria-expanded={isOpen}
        aria-label={
          isOpen
            ? 'Hide the Parts and Starter Circuits drawer'
            : 'Show the Parts and Starter Circuits drawer'
        }
        title={
          isOpen
            ? 'Slide this drawer closed when you want extra room to build your circuit.'
            : 'Slide this drawer open to add parts or try a starter circuit.'
        }
      >
        <svg
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="none"
          style={{
            transform: isOpen ? 'rotate(0deg)' : 'rotate(180deg)',
            transition: 'transform 0.3s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          <path
            d="M9 6L15 12L9 18"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {/* Main Dock Panel */}
      <aside
        data-tour-id="tour-parts-dock"
        aria-label="Parts and starter circuits drawer"
        aria-hidden={!isOpen}
        className="rb-right-dock-panel"
      >
        {/* Top Segmented Tab Bar: Parts | Starter Circuits */}
        <div
          style={{
            padding: '10px 14px 0',
            borderBottom: '1px solid var(--rb-border)',
            backgroundColor: 'var(--rb-bg-void)',
          }}
        >
          <div
            role="tablist"
            aria-label="Drawer sections"
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '6px',
              position: 'relative',
            }}
          >
            <button
              role="tab"
              type="button"
              aria-selected={activeTab === 'parts'}
              onClick={() => {
                playSoundFx('tick');
                setActiveTab('parts');
              }}
              style={{
                height: '36px',
                border: 'none',
                borderBottom:
                  activeTab === 'parts'
                    ? '2.5px solid var(--rb-volt)'
                    : '2.5px solid transparent',
                backgroundColor:
                  activeTab === 'parts' ? 'var(--rb-bg-olive)' : 'transparent',
                borderRadius: '7px 7px 0 0',
                color:
                  activeTab === 'parts'
                    ? 'var(--rb-volt)'
                    : 'var(--rb-text-secondary)',
                fontFamily: 'var(--font-sans)',
                fontSize: '13px',
                fontWeight: 700,
                transition: 'color 0.16s ease, background-color 0.16s ease',
              }}
            >
              Parts
            </button>

            <button
              data-tour-id="tour-presets-tab"
              role="tab"
              type="button"
              aria-selected={activeTab === 'presets'}
              onClick={() => {
                playSoundFx('tick');
                setActiveTab('presets');
              }}
              style={{
                height: '36px',
                border: 'none',
                borderBottom:
                  activeTab === 'presets'
                    ? '2.5px solid var(--rb-volt)'
                    : '2.5px solid transparent',
                backgroundColor:
                  activeTab === 'presets' ? 'var(--rb-bg-olive)' : 'transparent',
                borderRadius: '7px 7px 0 0',
                color:
                  activeTab === 'presets'
                    ? 'var(--rb-volt)'
                    : 'var(--rb-text-secondary)',
                fontFamily: 'var(--font-sans)',
                fontSize: '13px',
                fontWeight: 700,
                transition: 'color 0.16s ease, background-color 0.16s ease',
              }}
            >
              Examples
            </button>
          </div>
        </div>

        {/* Clean Controls Header: Search + Starter (12) / All Parts (73) Toggle */}
        <div
          style={{
            padding: '10px 14px 10px 24px',
            borderBottom: '1px solid var(--rb-border)',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
          }}
        >
          {disabled && (
            <div
              style={{
                fontSize: '11.5px',
                color: 'var(--rb-amber)',
                lineHeight: 1.4,
                fontWeight: 600,
              }}
            >
              Press Stop in the top bar whenever you want to add parts or switch examples.
            </div>
          )}

          {activeTab === 'parts' && (
            <>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <Search
                  size={14}
                  strokeWidth={2.1}
                  style={{
                    position: 'absolute',
                    left: '10px',
                    color: 'var(--rb-text-muted)',
                    pointerEvents: 'none',
                  }}
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search any part..."
                  aria-label="Search parts"
                  style={{
                    width: '100%',
                    height: '32px',
                    padding: searchQuery ? '0 30px 0 31px' : '0 10px 0 31px',
                    borderRadius: '7px',
                    border: '1px solid var(--rb-border-strong)',
                    backgroundColor: 'var(--rb-bg-void)',
                    color: 'var(--rb-text-main)',
                    fontFamily: 'var(--font-sans)',
                    fontSize: '12px',
                    outline: 'none',
                  }}
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    title="Clear search filter"
                    style={{
                      position: 'absolute',
                      right: '5px',
                      width: '22px',
                      height: '22px',
                      borderRadius: '5px',
                      border: 'none',
                      backgroundColor: 'transparent',
                      color: 'var(--rb-text-secondary)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <X size={13} strokeWidth={2.2} />
                  </button>
                )}
              </div>

              {!isSearching && (
                <div className="rb-palette-scope-bar" role="group" aria-label="Parts view mode">
                  <button
                    type="button"
                    className={`rb-palette-scope-btn ${
                      paletteScope === 'starter' ? 'rb-palette-scope-btn--active' : ''
                    }`}
                    onClick={() => {
                      playSoundFx('tick');
                      setPaletteScope('starter');
                    }}
                  >
                    Starter ({starterCount})
                  </button>
                  <button
                    type="button"
                    className={`rb-palette-scope-btn ${
                      paletteScope === 'all' ? 'rb-palette-scope-btn--active' : ''
                    }`}
                    onClick={() => {
                      playSoundFx('tick');
                      setPaletteScope('all');
                    }}
                  >
                    All Parts ({totalCatalogCount})
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        {/* Tab 1: Visual 2-Column Parts Tile Grid */}
        {activeTab === 'parts' ? (
          <div className="rb-dock-scroll-list">
            {isSearching ? (
              fuzzySearchTargets.length === 0 ? (
                <div
                  style={{
                    padding: '16px 14px',
                    borderRadius: '8px',
                    border: '1px solid var(--rb-border)',
                    backgroundColor: 'var(--rb-bg-card)',
                    fontSize: '12px',
                    color: 'var(--rb-text-secondary)',
                    lineHeight: 1.5,
                  }}
                >
                  We could not find a part matching "{trimmedQuery}". Try searching for LED, buzzer, resistor, motor, or sensor.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div
                    style={{
                      fontSize: '11px',
                      fontWeight: 600,
                      color: 'var(--rb-text-muted)',
                    }}
                  >
                    {fuzzySearchTargets.length === 1
                      ? '1 matching part'
                      : `${fuzzySearchTargets.length} matching parts`}
                  </div>
                  <div className="rb-parts-grid">
                    {fuzzySearchTargets.map((target) =>
                      target === 'uno' ? renderUnoTile() : renderComponentTile(target)
                    )}
                  </div>
                </div>
              )
            ) : paletteScope === 'starter' ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div className="rb-parts-grid">
                  {renderUnoTile()}
                  {STARTER_ESSENTIAL_COMPONENT_TYPES.map((type) => renderComponentTile(type))}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    playSoundFx('tick');
                    setPaletteScope('all');
                  }}
                  style={{
                    height: '34px',
                    borderRadius: '8px',
                    border: '1px dashed var(--rb-border-olive)',
                    backgroundColor: 'var(--rb-bg-card)',
                    color: 'var(--rb-volt-ink)',
                    fontFamily: 'var(--font-sans)',
                    fontSize: '12px',
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                  }}
                >
                  <span>Browse All {totalCatalogCount} Parts</span>
                  <ChevronRight size={14} strokeWidth={2.2} />
                </button>
              </div>
            ) : (
              <>
                {/* Controllers Section */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <button
                    type="button"
                    onClick={() => toggleCategory('controllers')}
                    aria-expanded={!collapsedCategories.controllers}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      width: '100%',
                      padding: '6px 9px',
                      borderRadius: '7px',
                      border: '1px solid var(--rb-border)',
                      backgroundColor: 'var(--rb-bg-void)',
                      color: 'var(--rb-text-main)',
                      fontFamily: 'var(--font-sans)',
                      fontSize: '12px',
                      fontWeight: 700,
                    }}
                  >
                    <span>Controllers (1)</span>
                    {collapsedCategories.controllers ? (
                      <ChevronRight size={14} color="var(--rb-text-muted)" />
                    ) : (
                      <ChevronDown size={14} color="var(--rb-text-muted)" />
                    )}
                  </button>

                  {!collapsedCategories.controllers && (
                    <div className="rb-parts-grid">{renderUnoTile()}</div>
                  )}
                </div>

                {/* Categorized 2-Column Visual Tile Grids */}
                {groupedParts.map(({ category, types }) => {
                  const isCollapsed = Boolean(collapsedCategories[category.id]);

                  return (
                    <div
                      key={category.id}
                      style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}
                    >
                      <button
                        type="button"
                        onClick={() => toggleCategory(category.id)}
                        aria-expanded={!isCollapsed}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          width: '100%',
                          padding: '6px 9px',
                          borderRadius: '7px',
                          border: '1px solid var(--rb-border)',
                          backgroundColor: 'var(--rb-bg-void)',
                          color: 'var(--rb-text-main)',
                          fontFamily: 'var(--font-sans)',
                          fontSize: '12px',
                          fontWeight: 700,
                        }}
                      >
                        <span>
                          {category.label} ({types.length})
                        </span>
                        {isCollapsed ? (
                          <ChevronRight size={14} color="var(--rb-text-muted)" />
                        ) : (
                          <ChevronDown size={14} color="var(--rb-text-muted)" />
                        )}
                      </button>

                      {!isCollapsed && (
                        <div className="rb-parts-grid">
                          {types.map((type) => renderComponentTile(type))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </>
            )}
          </div>
        ) : (
          /* Tab 2: Starter Circuits (Presets) */
          <div className="rb-dock-scroll-list">
            {SANDBOX_PRESET_LIST.map((preset) => {
              const guide = PRESET_STUDENT_GUIDES[preset.id];
              const isLoaded = activePresetId === preset.id;

              return (
                <div
                  key={preset.id}
                  className={`rb-preset-card ${
                    isLoaded ? 'rb-preset-card--active' : ''
                  }`}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '8px',
                    }}
                  >
                    <div
                      style={{
                        fontSize: '14px',
                        fontWeight: 700,
                        color: isLoaded ? 'var(--rb-volt-ink)' : 'var(--rb-text-main)',
                      }}
                    >
                      {guide.headline}
                    </div>
                    {isLoaded && (
                      <span
                        style={{
                          fontFamily: 'var(--font-mono)',
                          fontSize: '10px',
                          fontWeight: 700,
                          color: 'var(--rb-volt)',
                          backgroundColor: 'rgba(190, 255, 10, 0.12)',
                          border: '1px solid var(--rb-border-olive)',
                          borderRadius: '5px',
                          padding: '2px 7px',
                        }}
                      >
                        Active
                      </span>
                    )}
                  </div>

                  <p
                    style={{
                      margin: 0,
                      fontSize: '12px',
                      color: 'var(--rb-text-secondary)',
                      lineHeight: 1.48,
                    }}
                  >
                    {guide.story}
                  </p>

                  <div
                    style={{
                      fontSize: '11px',
                      color: 'var(--rb-mint)',
                      fontWeight: 600,
                    }}
                  >
                    {guide.partsSummary}
                  </div>

                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => onSelectPreset(preset.id)}
                    style={{
                      marginTop: '2px',
                      height: '32px',
                      padding: '0 12px',
                      borderRadius: '7px',
                      border: isLoaded
                        ? '1px solid var(--rb-border-olive)'
                        : '1px solid rgba(26, 209, 165, 0.45)',
                      backgroundColor: isLoaded
                        ? 'var(--rb-bg-olive)'
                        : 'var(--rb-mint)',
                      color: isLoaded ? 'var(--rb-volt-ink)' : '#051A14',
                      fontFamily: 'var(--font-sans)',
                      fontSize: '12px',
                      fontWeight: 700,
                      opacity: disabled ? 0.45 : 1,
                      transition: 'filter 0.15s ease',
                    }}
                  >
                    {isLoaded ? 'Reset to Fresh Copy' : 'Load This Circuit'}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </aside>
    </div>
  );
};
