import React, { useRef } from 'react';

const INK = '#16211A';

function resolveLedPalette(color: string): {
  base: string;
  bright: string;
  glow: string;
} {
  const c = color.toLowerCase();
  if (c === 'green' || c === '#22c55e' || c === '#10b981') {
    return { base: '#22C55E', bright: '#86EFAC', glow: '#4ADE80' };
  }
  if (c === 'blue' || c === '#3b82f6') {
    return { base: '#3B82F6', bright: '#93C5FD', glow: '#60A5FA' };
  }
  if (c === 'yellow' || c === '#eab308' || c === '#facc15') {
    return { base: '#FACC15', bright: '#FEF08A', glow: '#FDE047' };
  }
  if (c === 'orange' || c === '#f97316') {
    return { base: '#FB923C', bright: '#FED7AA', glow: '#FDBA74' };
  }
  if (c === 'white' || c === '#ffffff') {
    return { base: '#E2E8F0', bright: '#FFFFFF', glow: '#F8FAFC' };
  }
  return { base: '#EF4444', bright: '#FCA5A5', glow: '#F87171' };
}

const RESISTOR_DIGIT_COLORS = [
  '#1F2937', // 0 black
  '#92400E', // 1 brown
  '#EF4444', // 2 red
  '#F97316', // 3 orange
  '#EAB308', // 4 yellow
  '#22C55E', // 5 green
  '#3B82F6', // 6 blue
  '#A855F7', // 7 violet
  '#6B7280', // 8 grey
  '#F8FAFC', // 9 white
];

function computeResistorBands(ohms: number): [string, string, string] {
  const safe = Math.max(1, Math.round(ohms));
  const str = String(safe);
  if (str.length === 1) {
    return [RESISTOR_DIGIT_COLORS[0], RESISTOR_DIGIT_COLORS[safe], RESISTOR_DIGIT_COLORS[0]];
  }
  const d1 = Number(str[0]) || 0;
  const d2 = Number(str[1]) || 0;
  const mult = Math.min(9, Math.max(0, str.length - 2));
  return [
    RESISTOR_DIGIT_COLORS[d1],
    RESISTOR_DIGIT_COLORS[d2],
    RESISTOR_DIGIT_COLORS[mult],
  ];
}

// ─── 1. Illustrated Studio Art Arduino Uno R3 (274.32 x 201.6) ───────────────

const UNO_TOP_PINS = [
  { x: 115.5, label: 'G', kind: 'gnd' },
  { x: 125, label: '13', kind: 'dig' },
  { x: 134.5, label: '12', kind: 'dig' },
  { x: 144, label: '11', kind: 'pwm' },
  { x: 153.5, label: '10', kind: 'pwm' },
  { x: 163, label: '9', kind: 'pwm' },
  { x: 173, label: '8', kind: 'dig' },
  { x: 189, label: '7', kind: 'dig' },
  { x: 198.5, label: '6', kind: 'pwm' },
  { x: 208, label: '5', kind: 'pwm' },
  { x: 217.5, label: '4', kind: 'dig' },
  { x: 227, label: '3', kind: 'pwm' },
  { x: 236.5, label: '2', kind: 'dig' },
  { x: 246, label: '1', kind: 'dig' },
  { x: 255.5, label: '0', kind: 'dig' },
] as const;

const UNO_BOTTOM_PINS = [
  { x: 150, label: '3V', kind: 'pwr' },
  { x: 160, label: '5V', kind: 'pwr' },
  { x: 169.5, label: 'G', kind: 'gnd' },
  { x: 179, label: 'G', kind: 'gnd' },
  { x: 208, label: 'A0', kind: 'ana' },
  { x: 217.5, label: 'A1', kind: 'ana' },
  { x: 227, label: 'A2', kind: 'ana' },
  { x: 236.5, label: 'A3', kind: 'ana' },
  { x: 246, label: 'A4', kind: 'ana' },
  { x: 255.5, label: 'A5', kind: 'ana' },
] as const;

export const StudioUnoBoardSvg: React.FC<{
  ledPower?: boolean;
  led13?: boolean;
  ledTX?: boolean;
  ledRX?: boolean;
}> = ({ ledPower = false, led13 = false, ledTX = false, ledRX = false }) => {
  return (
    <svg
      width={274.32}
      height={201.6}
      viewBox="0 0 274.32 201.6"
      style={{ display: 'block', overflow: 'visible' }}
    >
      {/* Friendly Rounded Teal/Mint Illustrated PCB */}
      <path
        d="M16 4 H256 L266 15 V52 L272 58 V162 L266 168 V190 Q266 198 258 198 H16 Q8 198 8 190 V12 Q8 4 16 4 Z"
        fill="#0E7C7B"
        stroke={INK}
        strokeWidth={2.4}
        strokeLinejoin="round"
      />
      {/* Top gloss strip */}
      <path
        d="M19 8 H252"
        stroke="rgba(255,255,255,0.22)"
        strokeWidth={2.4}
        strokeLinecap="round"
      />
      {/* Subtle circuit trace artwork */}
      <path
        d="M68 62 H98 L108 72 H130 M70 132 H102 L114 120 H136 M215 62 V88 L204 98"
        stroke="rgba(190,255,10,0.22)"
        strokeWidth={1.6}
        strokeLinecap="round"
        fill="none"
      />

      {/* Mounting Holes */}
      <circle cx={60} cy={17} r={5} fill="#083B3B" stroke="#E2E8F0" strokeWidth={1.5} />
      <circle cx={64} cy={184} r={5} fill="#083B3B" stroke="#E2E8F0" strokeWidth={1.5} />
      <circle cx={254} cy={66} r={5} fill="#083B3B" stroke="#E2E8F0" strokeWidth={1.5} />

      {/* Glossy Silver USB-B Port */}
      <rect x={0} y={32} width={48} height={38} rx={5} fill="#CBD5E1" stroke={INK} strokeWidth={2.2} />
      <rect x={4} y={36} width={38} height={9} rx={3} fill="#F1F5F9" opacity={0.85} />
      <rect x={16} y={48} width={22} height={14} rx={2.5} fill="#94A3B8" stroke={INK} strokeWidth={1.2} />

      {/* Friendly Reset Button */}
      <rect x={22} y={12} width={16} height={14} rx={3} fill="#E2E8F0" stroke={INK} strokeWidth={1.6} />
      <circle cx={30} cy={19} r={4.2} fill="#FF5252" stroke={INK} strokeWidth={1.3} />

      {/* Barrel Power Jack */}
      <rect x={1} y={142} width={45} height={34} rx={4} fill="#1E293B" stroke={INK} strokeWidth={2.2} />
      <rect x={6} y={147} width={34} height={7} rx={2} fill="#334155" />

      {/* Top Digital Header Bar (Sockets aligned to exact RAW_UNO_SOCKETS y=9) */}
      <rect x={109} y={3.5} width={70} height={11} rx={3} fill="#16211A" stroke="#083B3B" strokeWidth={1} />
      <rect x={183} y={3.5} width={79} height={11} rx={3} fill="#16211A" stroke="#083B3B" strokeWidth={1} />
      {UNO_TOP_PINS.map((p) => (
        <g key={`t-${p.x}`}>
          <rect
            x={p.x - 3}
            y={6}
            width={6}
            height={6}
            rx={1.4}
            fill={p.kind === 'gnd' ? '#64748B' : p.kind === 'pwm' ? '#BEFF0A' : '#1AD1A5'}
          />
          <text
            x={p.x}
            y={23.5}
            textAnchor="middle"
            fontSize="6.4"
            fontWeight="800"
            fontFamily="monospace"
            fill="#F4F7F2"
          >
            {p.label}
          </text>
        </g>
      ))}

      {/* Bottom Power & Analog Header Bar (Sockets aligned to y=191.5) */}
      <rect x={144} y={186} width={41} height={11} rx={3} fill="#16211A" stroke="#083B3B" strokeWidth={1} />
      <rect x={202} y={186} width={60} height={11} rx={3} fill="#16211A" stroke="#083B3B" strokeWidth={1} />
      {UNO_BOTTOM_PINS.map((p) => (
        <g key={`b-${p.x}`}>
          <rect
            x={p.x - 3}
            y={188.5}
            width={6}
            height={6}
            rx={1.4}
            fill={p.kind === 'pwr' ? '#FF5252' : p.kind === 'gnd' ? '#64748B' : '#38BDF8'}
          />
          <text
            x={p.x}
            y={181.5}
            textAnchor="middle"
            fontSize="6.4"
            fontWeight="800"
            fontFamily="monospace"
            fill="#F4F7F2"
          >
            {p.label}
          </text>
        </g>
      ))}

      {/* Board Branding & Cute Brain Badge */}
      <rect x={76} y={40} width={118} height={36} rx={7} fill="#0A5C5C" stroke="rgba(255,255,255,0.2)" strokeWidth={1.3} />
      <text x={86} y={56} fontSize="11" fontWeight="900" fontFamily="monospace" fill="#F4F7F2" letterSpacing="1">
        ROBO<tspan fill="#BEFF0A">SA</tspan>
      </text>
      <text x={86} y={69} fontSize="8.5" fontWeight="800" fontFamily="sans-serif" fill="#A7F3D0">
        UNO R3 LAB BOARD
      </text>

      {/* Live Status Indicator LEDs (ON, L, TX, RX) */}
      {[
        { x: 208, y: 48, label: 'ON', lit: ledPower, color: '#22C55E' },
        { x: 208, y: 63, label: 'L13', lit: led13, color: '#FACC15' },
        { x: 208, y: 78, label: 'TX', lit: ledTX, color: '#38BDF8' },
        { x: 208, y: 93, label: 'RX', lit: ledRX, color: '#FB923C' },
      ].map((ind) => (
        <g key={ind.label}>
          {ind.lit && <circle cx={ind.x} cy={ind.y} r={6.5} fill={ind.color} opacity={0.34} />}
          <rect
            x={ind.x - 4}
            y={ind.y - 3}
            width={8}
            height={6}
            rx={2}
            fill={ind.lit ? ind.color : '#093838'}
            stroke={INK}
            strokeWidth={1.1}
          />
          <text
            x={ind.x + 8}
            y={ind.y + 2.5}
            fontSize="6.5"
            fontWeight="800"
            fontFamily="monospace"
            fill="#E2F8F3"
          >
            {ind.label}
          </text>
        </g>
      ))}

      {/* Cute Illustrated ATmega328P Brain Chip */}
      <g transform="translate(106, 114)">
        {Array.from({ length: 14 }, (_, i) => (
          <g key={i}>
            <rect x={6 + i * 9.2} y={-4} width={4} height={5} rx={1} fill="#CBD5E1" stroke={INK} strokeWidth={0.8} />
            <rect x={6 + i * 9.2} y={31} width={4} height={5} rx={1} fill="#CBD5E1" stroke={INK} strokeWidth={0.8} />
          </g>
        ))}
        <rect x={0} y={0} width={138} height={32} rx={5} fill="#1E293B" stroke={INK} strokeWidth={2} />
        <path d="M0 11 A5 5 0 0 1 0 21" fill="#0E7C7B" stroke={INK} strokeWidth={1.4} />
        <rect x={14} y={8} width={22} height={15} rx={4} fill="#070C08" stroke="#1AD1A5" strokeWidth={1.1} />
        <rect x={18} y={13} width={4.5} height={5} rx={1.5} fill="#BEFF0A" />
        <rect x={27} y={13} width={4.5} height={5} rx={1.5} fill="#BEFF0A" />
        <text x={44} y={19} fontSize="8.5" fontWeight="800" fontFamily="monospace" fill="#E2E8F0">
          ATMEGA328P
        </text>
      </g>
    </svg>
  );
};

// ─── 2. Illustrated Studio Art LED (40 x 50; pins C(15,42), A(25,42)) ────────

export const StudioLedSvg: React.FC<{
  color: string;
  lit: boolean;
  brightness: number;
}> = ({ color, lit, brightness }) => {
  const pal = resolveLedPalette(color);
  const glowAmt = lit ? Math.max(0.25, Math.min(1, brightness)) : 0;

  return (
    <svg width={40} height={50} viewBox="0 0 40 50" style={{ display: 'block', overflow: 'visible' }}>
      {/* Soft luminous aura when lit */}
      {glowAmt > 0 && (
        <circle
          cx={20}
          cy={18}
          r={18 + glowAmt * 6}
          fill={pal.glow}
          opacity={0.34 * glowAmt}
        />
      )}
      {/* Exact metal leads terminating at C(15,42) and A(25,42) */}
      <line x1={15} y1={31} x2={15} y2={44} stroke="#CBD5E1" strokeWidth={2.8} strokeLinecap="round" />
      <line x1={25} y1={31} x2={25} y2={46} stroke="#E2E8F0" strokeWidth={2.8} strokeLinecap="round" />
      {/* Rim flange */}
      <rect x={7} y={27} width={26} height={6} rx={3} fill={pal.base} stroke={INK} strokeWidth={1.8} />
      {/* Candy-gloss LED dome */}
      <path
        d="M10 27 V16 A10 10 0 0 1 30 16 V27 Z"
        fill={glowAmt > 0 ? pal.bright : pal.base}
        stroke={INK}
        strokeWidth={2}
      />
      {/* Glossy highlight crescent */}
      <path
        d="M14 14 A6 6 0 0 1 20 9.5"
        stroke="#FFFFFF"
        strokeWidth={2.4}
        strokeLinecap="round"
        opacity={0.85}
        fill="none"
      />
      {/* Friendly polarity signs */}
      <text x={9.5} y={40} fontSize="7" fontWeight="900" fill="#94A3B8" fontFamily="monospace">-</text>
      <text x={28} y={40} fontSize="7.5" fontWeight="900" fill="#BEFF0A" fontFamily="monospace">+</text>
    </svg>
  );
};

// ─── 3. Illustrated Studio Art RGB LED (42 x 73; pins R, COM, G, B) ──────────

export const StudioRgbLedSvg: React.FC<{
  red: number;
  green: number;
  blue: number;
}> = ({ red, green, blue }) => {
  const r = Math.round(Math.min(1, Math.max(0, red)) * 255);
  const g = Math.round(Math.min(1, Math.max(0, green)) * 255);
  const b = Math.round(Math.min(1, Math.max(0, blue)) * 255);
  const maxC = Math.max(red, green, blue);
  const activeColor = maxC > 0.04 ? `rgb(${r},${g},${b})` : '#E2E8F0';

  return (
    <svg width={42} height={73} viewBox="0 0 42 73" style={{ display: 'block', overflow: 'visible' }}>
      {maxC > 0.04 && (
        <circle cx={21} cy={18} r={20} fill={activeColor} opacity={0.38 * maxC} />
      )}
      {/* 4 exact pins: R(8.5,44), COM(18,54), G(26.4,44), B(35.7,44) */}
      <line x1={8.5} y1={31} x2={8.5} y2={45} stroke="#EF4444" strokeWidth={2.5} strokeLinecap="round" />
      <line x1={18} y1={31} x2={18} y2={55} stroke="#CBD5E1" strokeWidth={2.7} strokeLinecap="round" />
      <line x1={26.4} y1={31} x2={26.4} y2={45} stroke="#22C55E" strokeWidth={2.5} strokeLinecap="round" />
      <line x1={35.7} y1={31} x2={35.7} y2={45} stroke="#3B82F6" strokeWidth={2.5} strokeLinecap="round" />
      {/* Frosted flange & dome */}
      <rect x={7} y={27} width={28} height={6} rx={3} fill="#CBD5E1" stroke={INK} strokeWidth={1.8} />
      <path
        d="M10 27 V16 A11 11 0 0 1 32 16 V27 Z"
        fill={activeColor}
        stroke={INK}
        strokeWidth={2}
      />
      <path
        d="M14.5 14 A6.5 6.5 0 0 1 21 9.5"
        stroke="#FFFFFF"
        strokeWidth={2.4}
        strokeLinecap="round"
        opacity={0.9}
        fill="none"
      />
      {/* Tiny R G B dots inside dome when idle */}
      {maxC <= 0.04 && (
        <g>
          <circle cx={16} cy={20} r={2} fill="#EF4444" />
          <circle cx={21} cy={17} r={2} fill="#22C55E" />
          <circle cx={26} cy={20} r={2} fill="#3B82F6" />
        </g>
      )}
    </svg>
  );
};

// ─── 4. Illustrated Studio Art Resistor (59 x 12; pins 1(0,5.65), 2(58.8,5.65)) ─

export const StudioResistorSvg: React.FC<{ ohms: number }> = ({ ohms }) => {
  const [b1, b2, b3] = computeResistorBands(ohms);
  return (
    <svg width={59} height={12} viewBox="0 0 59 12" style={{ display: 'block', overflow: 'visible' }}>
      <line x1={0} y1={5.8} x2={58.8} y2={5.8} stroke="#CBD5E1" strokeWidth={2.6} strokeLinecap="round" />
      <rect x={12} y={1.2} width={35} height={9.6} rx={4.5} fill="#F3D5A5" stroke={INK} strokeWidth={1.6} />
      <rect x={18} y={2} width={3.6} height={8} fill={b1} />
      <rect x={24} y={2} width={3.6} height={8} fill={b2} />
      <rect x={30} y={2} width={3.6} height={8} fill={b3} />
      <rect x={39} y={2} width={2.8} height={8} fill="#D97706" />
      <line x1={16} y1={3.2} x2={43} y2={3.2} stroke="#FFFFFF" strokeWidth={1} opacity={0.45} strokeLinecap="round" />
    </svg>
  );
};

// ─── 5. Illustrated Studio Art Pushbutton (68 x 46; pins SIG(0,13), GND(0,32)) ─

export const StudioPushbuttonSvg: React.FC<{
  color: string;
  pressed: boolean;
  interactive: boolean;
  onPress?: () => void;
  onRelease?: () => void;
}> = ({ color, pressed, interactive, onPress, onRelease }) => {
  const pal = resolveLedPalette(color);
  return (
    <svg
      width={68}
      height={46}
      viewBox="0 0 68 46"
      style={{
        display: 'block',
        overflow: 'visible',
        cursor: interactive ? 'pointer' : undefined,
      }}
      onPointerDown={(e) => {
        if (!interactive) return;
        e.stopPropagation();
        onPress?.();
      }}
      onPointerUp={(e) => {
        if (!interactive) return;
        e.stopPropagation();
        onRelease?.();
      }}
      onPointerLeave={() => {
        if (interactive && pressed) onRelease?.();
      }}
    >
      {/* Left pins aligned exactly to SIG(0,13) and GND(0,32) */}
      <line x1={0} y1={13} x2={15} y2={13} stroke="#CBD5E1" strokeWidth={3} strokeLinecap="round" />
      <line x1={0} y1={32} x2={15} y2={32} stroke="#CBD5E1" strokeWidth={3} strokeLinecap="round" />
      {/* Right matching legs */}
      <line x1={53} y1={13} x2={66} y2={13} stroke="#CBD5E1" strokeWidth={3} strokeLinecap="round" />
      <line x1={53} y1={32} x2={66} y2={32} stroke="#CBD5E1" strokeWidth={3} strokeLinecap="round" />
      {/* Square tactile housing */}
      <rect x={14} y={4} width={40} height={38} rx={7} fill="#E2E8F0" stroke={INK} strokeWidth={2.2} />
      {/* Corner rivets */}
      <circle cx={19.5} cy={9.5} r={2} fill="#64748B" />
      <circle cx={48.5} cy={9.5} r={2} fill="#64748B" />
      <circle cx={19.5} cy={36.5} r={2} fill="#64748B" />
      <circle cx={48.5} cy={36.5} r={2} fill="#64748B" />
      {/* Chunky tactile cap */}
      <circle
        cx={34}
        cy={pressed ? 24.5 : 23}
        r={11.5}
        fill={pressed ? pal.bright : pal.base}
        stroke={INK}
        strokeWidth={2}
      />
      <path
        d="M27.5 19 A8 8 0 0 1 35 15"
        stroke="#FFFFFF"
        strokeWidth={2.2}
        strokeLinecap="round"
        opacity={0.75}
        fill="none"
      />
    </svg>
  );
};

// ─── 6. Illustrated Studio Art Potentiometer (76 x 76; pins 29,39,49 y=68.5) ─

export const StudioPotentiometerSvg: React.FC<{
  value: number;
  interactive: boolean;
  onChangeValue?: (next: number) => void;
}> = ({ value, interactive, onChangeValue }) => {
  const dragRef = useRef<{ startY: number; startVal: number } | null>(null);
  const norm = Math.min(1, Math.max(0, value / 1023));
  const angleDeg = -135 + norm * 270;

  return (
    <svg
      width={76}
      height={76}
      viewBox="0 0 76 76"
      style={{
        display: 'block',
        overflow: 'visible',
        cursor: interactive ? 'ns-resize' : undefined,
      }}
      onPointerDown={(e) => {
        if (!interactive) return;
        e.stopPropagation();
        e.currentTarget.setPointerCapture(e.pointerId);
        dragRef.current = { startY: e.clientY, startVal: value };
      }}
      onPointerMove={(e) => {
        if (!interactive || !dragRef.current) return;
        e.stopPropagation();
        const dy = dragRef.current.startY - e.clientY;
        const next = Math.round(Math.min(1023, Math.max(0, dragRef.current.startVal + dy * 6)));
        onChangeValue?.(next);
      }}
      onPointerUp={(e) => {
        if (!dragRef.current) return;
        e.stopPropagation();
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
        dragRef.current = null;
      }}
    >
      {/* 3 exact pins: GND(29,68.5), SIG(39,68.5), VCC(49,68.5) */}
      <line x1={29} y1={55} x2={29} y2={70} stroke="#64748B" strokeWidth={3} strokeLinecap="round" />
      <line x1={39} y1={55} x2={39} y2={70} stroke="#BEFF0A" strokeWidth={3} strokeLinecap="round" />
      <line x1={49} y1={55} x2={49} y2={70} stroke="#EF4444" strokeWidth={3} strokeLinecap="round" />
      {/* Friendly blue casing */}
      <rect x={11} y={6} width={54} height={52} rx={12} fill="#1E3A5F" stroke={INK} strokeWidth={2.2} />
      {/* Dial ring track */}
      <circle cx={38} cy={32} r={21} fill="#0F172A" stroke="#38BDF8" strokeWidth={1.6} />
      {/* Rotating tactile knob */}
      <g transform={`translate(38, 32) rotate(${angleDeg})`}>
        <circle cx={0} cy={0} r={15.5} fill="#334155" stroke={INK} strokeWidth={2} />
        <circle cx={0} cy={0} r={11.5} fill="#475569" />
        <rect x={-2.2} y={-13.5} width={4.4} height={11} rx={2} fill="#BEFF0A" stroke={INK} strokeWidth={0.8} />
      </g>
    </svg>
  );
};

// ─── 7. Illustrated Studio Art Piezo Buzzer (75 x 84; pins 27,37 y=84) ───────

export const StudioBuzzerSvg: React.FC<{ active: boolean }> = ({ active }) => {
  return (
    <svg width={75} height={84} viewBox="0 0 75 84" style={{ display: 'block', overflow: 'visible' }}>
      {/* Animated sound arcs when buzzing */}
      {active && (
        <g stroke="#BEFF0A" strokeWidth={2.2} fill="none" strokeLinecap="round">
          <path d="M59 17 A16 16 0 0 1 64 36" opacity={0.9} />
          <path d="M64 12 A22 22 0 0 1 70 40" opacity={0.55} />
          <path d="M16 17 A16 16 0 0 0 11 36" opacity={0.9} />
        </g>
      )}
      {/* Exact leads at (27,84) and (37,84) */}
      <line x1={27} y1={62} x2={27} y2={84} stroke="#94A3B8" strokeWidth={2.8} strokeLinecap="round" />
      <line x1={37} y1={62} x2={37} y2={84} stroke="#CBD5E1" strokeWidth={2.8} strokeLinecap="round" />
      {/* Round speaker body */}
      <circle
        cx={37.5}
        cy={36}
        r={29}
        fill="#1E293B"
        stroke={active ? '#BEFF0A' : INK}
        strokeWidth={2.4}
      />
      <circle cx={37.5} cy={36} r={22} fill="#0F172A" stroke="#334155" strokeWidth={1.6} />
      {/* Sound hole */}
      <circle cx={37.5} cy={36} r={8.5} fill={active ? '#BEFF0A' : '#334155'} stroke={INK} strokeWidth={1.6} />
      <circle cx={37.5} cy={36} r={4} fill="#0F172A" />
      <text x={51} y={24} fontSize="11" fontWeight="900" fill="#1AD1A5" fontFamily="monospace">+</text>
    </svg>
  );
};

// ─── 8. Illustrated Studio Art Slide Switch (32 x 35; pins 6.5,16,25.5 y=34) ─

export const StudioSlideSwitchSvg: React.FC<{
  position: 'left' | 'right';
  interactive: boolean;
  onToggle?: () => void;
}> = ({ position, interactive, onToggle }) => {
  const isRight = position === 'right';
  return (
    <svg
      width={32}
      height={35}
      viewBox="0 0 32 35"
      style={{
        display: 'block',
        overflow: 'visible',
        cursor: interactive ? 'pointer' : undefined,
      }}
      onPointerDown={(e) => {
        if (!interactive) return;
        e.stopPropagation();
        onToggle?.();
      }}
    >
      <line x1={6.5} y1={24} x2={6.5} y2={34} stroke="#CBD5E1" strokeWidth={2.4} strokeLinecap="round" />
      <line x1={16} y1={24} x2={16} y2={34} stroke="#CBD5E1" strokeWidth={2.4} strokeLinecap="round" />
      <line x1={25.5} y1={24} x2={25.5} y2={34} stroke="#CBD5E1" strokeWidth={2.4} strokeLinecap="round" />
      {/* Slider knob */}
      <rect
        x={isRight ? 16 : 6}
        y={3}
        width={10}
        height={11}
        rx={2.5}
        fill={isRight ? '#BEFF0A' : '#94A3B8'}
        stroke={INK}
        strokeWidth={1.6}
      />
      {/* Switch body */}
      <rect x={2} y={12} width={28} height={14} rx={4} fill="#334155" stroke={INK} strokeWidth={1.8} />
      <rect x={6} y={16} width={20} height={6} rx={2} fill="#0F172A" />
    </svg>
  );
};

// ─── 9. Illustrated Studio Art 8-Switch DIP Bank (83 x 55) ──────────────────

export const StudioDipSwitch8Svg: React.FC<{
  states: readonly boolean[];
  interactive: boolean;
  onToggleIndex?: (index: number) => void;
}> = ({ states, interactive, onToggleIndex }) => {
  return (
    <svg width={83} height={55} viewBox="0 0 83 55" style={{ display: 'block', overflow: 'visible' }}>
      {Array.from({ length: 8 }, (_, idx) => {
        const px = 8.1 + idx * 9.6;
        return (
          <g key={`p-${idx}`}>
            <line x1={px} y1={2} x2={px} y2={10} stroke="#CBD5E1" strokeWidth={2.2} strokeLinecap="round" />
            <line x1={px} y1={45} x2={px} y2={52} stroke="#CBD5E1" strokeWidth={2.2} strokeLinecap="round" />
          </g>
        );
      })}
      <rect x={2} y={9} width={79} height={37} rx={5} fill="#2563EB" stroke={INK} strokeWidth={2} />
      <text x={7} y={16.5} fontSize="5.5" fontWeight="800" fill="#DBEAFE" fontFamily="monospace">
        ON
      </text>
      {Array.from({ length: 8 }, (_, idx) => {
        const px = 8.1 + idx * 9.6;
        const on = Boolean(states[idx]);
        return (
          <g
            key={`s-${idx}`}
            style={{ cursor: interactive ? 'pointer' : undefined }}
            onPointerDown={(e) => {
              if (!interactive) return;
              e.stopPropagation();
              onToggleIndex?.(idx);
            }}
          >
            <rect x={px - 3.2} y={18.5} width={6.4} height={19} rx={1.6} fill="#0F172A" />
            <rect
              x={px - 2.6}
              y={on ? 19.5 : 28.5}
              width={5.2}
              height={8}
              rx={1.3}
              fill={on ? '#BEFF0A' : '#F8FAFC'}
              stroke={INK}
              strokeWidth={0.8}
            />
            <text x={px} y={43.5} textAnchor="middle" fontSize="5.5" fontWeight="800" fill="#EFF6FF" fontFamily="monospace">
              {idx + 1}
            </text>
          </g>
        );
      })}
    </svg>
  );
};
