import React from 'react';

const INK = '#16211A';

// ─── 1. Illustrated HC-SR04 Ultrasonic Sensor (170 x 95; pins 71.3..101.3 y=94.5) ─

export const StudioUltrasonicSvg: React.FC = () => (
  <svg width={170} height={95} viewBox="0 0 170 95" style={{ display: 'block', overflow: 'visible' }}>
    {/* Exact 4 bottom pins */}
    {[
      { x: 71.3, color: '#EF4444', label: 'VCC' },
      { x: 81.3, color: '#BEFF0A', label: 'TRG' },
      { x: 91.3, color: '#38BDF8', label: 'ECH' },
      { x: 101.3, color: '#64748B', label: 'GND' },
    ].map((p) => (
      <line key={p.label} x1={p.x} y1={78} x2={p.x} y2={94.5} stroke={p.color} strokeWidth={2.6} strokeLinecap="round" />
    ))}
    {/* Friendly Sky-Blue Board */}
    <rect x={6} y={6} width={158} height={74} rx={10} fill="#0284C7" stroke={INK} strokeWidth={2.4} />
    <line x1={18} y1={11} x2={152} y2={11} stroke="rgba(255,255,255,0.28)" strokeWidth={2.2} strokeLinecap="round" />
    {/* Cute Twin Sonar "Eyes" */}
    {[46, 124].map((cx) => (
      <g key={cx}>
        <circle cx={cx} cy={42} r={24} fill="#E2E8F0" stroke={INK} strokeWidth={2.2} />
        <circle cx={cx} cy={42} r={17} fill="#1E293B" stroke="#94A3B8" strokeWidth={1.6} />
        <circle cx={cx} cy={42} r={9} fill="#38BDF8" opacity={0.45} />
        <circle cx={cx - 5} cy={36} r={3.2} fill="#FFFFFF" opacity={0.8} />
      </g>
    ))}
    {/* Center crystal & friendly badge */}
    <rect x={76} y={17} width={18} height={11} rx={5} fill="#CBD5E1" stroke={INK} strokeWidth={1.4} />
    <text x={85} y={72} textAnchor="middle" fontSize="7" fontWeight="800" fill="#E0F2FE" fontFamily="monospace">
      HC-SR04 SONAR
    </text>
  </svg>
);

// ─── 2. Illustrated LDR Light Sensor Module (174 x 62; pins x=172) ──────────

export const StudioLdrModuleSvg: React.FC<{ powerLed: boolean; doLed: boolean }> = ({
  powerLed,
  doLed,
}) => (
  <svg width={174} height={62} viewBox="0 0 174 62" style={{ display: 'block', overflow: 'visible' }}>
    {[16, 26, 35.8, 45.5].map((y, idx) => (
      <line
        key={y}
        x1={154}
        y1={y}
        x2={172}
        y2={y}
        stroke={idx === 0 ? '#EF4444' : idx === 1 ? '#64748B' : '#1AD1A5'}
        strokeWidth={2.5}
        strokeLinecap="round"
      />
    ))}
    {/* Sun-wave sensor disc on left */}
    <line x1={38} y1={24} x2={52} y2={24} stroke="#CBD5E1" strokeWidth={2.4} />
    <line x1={38} y1={38} x2={52} y2={38} stroke="#CBD5E1" strokeWidth={2.4} />
    <circle cx={24} cy={31} r={16} fill="#FDE68A" stroke={INK} strokeWidth={2.2} />
    <path
      d="M15 26 Q24 21 33 26 M14 31 Q24 26 34 31 M15 36 Q24 31 33 36"
      stroke="#D97706"
      strokeWidth={2.2}
      fill="none"
      strokeLinecap="round"
    />
    {/* Module PCB */}
    <rect x={50} y={8} width={106} height={46} rx={8} fill="#1E40AF" stroke={INK} strokeWidth={2.2} />
    {/* Trimpot */}
    <rect x={68} y={18} width={22} height={22} rx={4} fill="#38BDF8" stroke={INK} strokeWidth={1.6} />
    <circle cx={79} cy={29} r={6} fill="#F8FAFC" stroke={INK} strokeWidth={1.3} />
    <line x1={75} y1={29} x2={83} y2={29} stroke={INK} strokeWidth={1.5} />
    {/* Live LEDs */}
    <circle cx={112} cy={22} r={4.5} fill={powerLed ? '#22C55E' : '#1E293B'} stroke={INK} strokeWidth={1.3} />
    <circle cx={112} cy={39} r={4.5} fill={doLed ? '#BEFF0A' : '#1E293B'} stroke={INK} strokeWidth={1.3} />
    <text x={122} y={24.5} fontSize="6.5" fontWeight="800" fill="#DBEAFE" fontFamily="monospace">PWR</text>
    <text x={122} y={41.5} fontSize="6.5" fontWeight="800" fill="#DBEAFE" fontFamily="monospace">DO</text>
  </svg>
);

// ─── 3. Illustrated TMP36 Temperature Sensor (136 x 72; pins x=135) ─────────

export const StudioTmp36Svg: React.FC = () => (
  <svg width={136} height={72} viewBox="0 0 136 72" style={{ display: 'block', overflow: 'visible' }}>
    {[
      { y: 26.2, c: '#64748B' },
      { y: 35.8, c: '#EF4444' },
      { y: 45.5, c: '#38BDF8' },
    ].map((p) => (
      <line key={p.y} x1={118} y1={p.y} x2={135} y2={p.y} stroke={p.c} strokeWidth={2.6} strokeLinecap="round" />
    ))}
    <rect x={10} y={10} width={110} height={52} rx={10} fill="#0F766E" stroke={INK} strokeWidth={2.2} />
    {/* Cute Thermometer Graphic */}
    <rect x={24} y={19} width={12} height={24} rx={6} fill="#F8FAFC" stroke={INK} strokeWidth={1.6} />
    <circle cx={30} cy={46} r={9} fill="#EF4444" stroke={INK} strokeWidth={1.8} />
    <rect x={27.5} y={26} width={5} height={18} rx={2.5} fill="#EF4444" />
    <text x={52} y={33} fontSize="11" fontWeight="900" fill="#F4F7F2" fontFamily="monospace">
      TMP36
    </text>
    <text x={52} y={46} fontSize="7.5" fontWeight="700" fill="#99F6E4" fontFamily="sans-serif">
      TEMP SENSOR
    </text>
  </svg>
);

// ─── 4. Illustrated Micro Servo (170 x 120; pins GND, V+, PWM at x=0) ────────

export const StudioMicroServoSvg: React.FC<{ angle: number }> = ({ angle }) => {
  const clamped = Math.min(180, Math.max(0, angle));
  return (
    <svg width={170} height={120} viewBox="0 0 170 120" style={{ display: 'block', overflow: 'visible' }}>
      {/* 3 colored ribbon leads ending at (0,50), (0,59.5), (0,69) */}
      <line x1={0} y1={50} x2={36} y2={50} stroke="#475569" strokeWidth={3.2} strokeLinecap="round" />
      <line x1={0} y1={59.5} x2={36} y2={59.5} stroke="#EF4444" strokeWidth={3.2} strokeLinecap="round" />
      <line x1={0} y1={69} x2={36} y2={69} stroke="#F59E0B" strokeWidth={3.2} strokeLinecap="round" />
      {/* Mounting tabs */}
      <rect x={28} y={44} width={128} height={32} rx={5} fill="#2563EB" stroke={INK} strokeWidth={2} />
      {/* Main illustrated servo body */}
      <rect x={42} y={24} width={100} height={72} rx={10} fill="#1D4ED8" stroke={INK} strokeWidth={2.4} />
      <rect x={48} y={30} width={88} height={12} rx={4} fill="#3B82F6" opacity={0.55} />
      <text x={66} y={84} fontSize="8.5" fontWeight="800" fill="#DBEAFE" fontFamily="monospace">
        SG90 SERVO
      </text>
      {/* Rotating White Servo Horn */}
      <g transform={`translate(114, 60) rotate(${clamped - 90})`}>
        <path
          d="M-11 0 A11 11 0 1 1 11 0 L6 -44 A6 6 0 0 0 -6 -44 Z"
          fill="#F8FAFC"
          stroke={INK}
          strokeWidth={2}
        />
        <circle cx={0} cy={-36} r={2.2} fill="#64748B" />
        <circle cx={0} cy={-26} r={2.2} fill="#64748B" />
        <circle cx={0} cy={0} r={5.5} fill="#CBD5E1" stroke={INK} strokeWidth={1.6} />
      </g>
    </svg>
  );
};

// ─── 5. Illustrated LCD 16x2 Display (302 x 136) ────────────────────────────

export const StudioLcd16x2Svg: React.FC<{
  pinMode: 'i2c' | 'full';
  background: 'green' | 'blue';
  backlight: boolean;
  text: string;
}> = ({ pinMode, background, backlight, text }) => {
  const padded = (text || '').padEnd(32, ' ');
  const row1 = padded.slice(0, 16);
  const row2 = padded.slice(16, 32);

  const screenBg = !backlight
    ? '#1E293B'
    : background === 'blue'
      ? '#1D4ED8'
      : '#84CC16';
  const screenText = !backlight
    ? '#64748B'
    : background === 'blue'
      ? '#EFF6FF'
      : '#0B1F06';

  return (
    <svg width={302} height={136} viewBox="0 0 302 136" style={{ display: 'block', overflow: 'visible' }}>
      {/* Outer emerald PCB */}
      <rect x={14} y={6} width={282} height={122} rx={10} fill="#0F766E" stroke={INK} strokeWidth={2.4} />
      {/* 4 corner screws */}
      {[
        [24, 16],
        [286, 16],
        [24, 118],
        [286, 118],
      ].map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={4.5} fill="#E2E8F0" stroke={INK} strokeWidth={1.4} />
      ))}

      {/* I2C Left-Edge Backpack Pins (x=4, y=32,41.5,51,60.5) */}
      {pinMode === 'i2c' && (
        <g>
          <rect x={6} y={24} width={16} height={44} rx={3} fill="#1E293B" stroke={INK} strokeWidth={1.4} />
          {[32, 41.5, 51, 60.5].map((y, idx) => (
            <line
              key={y}
              x1={4}
              y1={y}
              x2={12}
              y2={y}
              stroke={idx === 0 ? '#64748B' : idx === 1 ? '#EF4444' : '#BEFF0A'}
              strokeWidth={2.4}
              strokeLinecap="round"
            />
          ))}
        </g>
      )}

      {/* Full 16-Pin Bottom Header (y=131) */}
      {pinMode === 'full' &&
        [32, 41.5, 51.5, 60.5, 70.5, 80, 89.5, 99.5, 109, 118.5, 128, 137.5, 147, 156.5, 166.5, 176].map((x) => (
          <circle key={x} cx={x} cy={131} r={3} fill="#FACC15" stroke={INK} strokeWidth={1.2} />
        ))}

      {/* Bezel + Glowing LCD Screen */}
      <rect x={32} y={22} width={246} height={88} rx={7} fill="#1E293B" stroke={INK} strokeWidth={2.2} />
      <rect x={44} y={32} width={222} height={68} rx={5} fill={screenBg} stroke={INK} strokeWidth={1.6} />
      <text
        x={54}
        y={60}
        fontSize="16"
        fontWeight="700"
        fontFamily="monospace"
        fill={screenText}
        xmlSpace="preserve"
      >
        {row1}
      </text>
      <text
        x={54}
        y={84}
        fontSize="16"
        fontWeight="700"
        fontFamily="monospace"
        fill={screenText}
        xmlSpace="preserve"
      >
        {row2}
      </text>
    </svg>
  );
};

// ─── 6. Illustrated 7-Segment & 4-Digit Clock Display ───────────────────────

const DigitSegments: React.FC<{
  x: number;
  y: number;
  values: readonly number[];
  color: string;
}> = ({ x, y, values, color }) => {
  const on = (i: number) => (values[i] ?? 0) > 0.1;
  const off = '#1E293B';
  return (
    <g transform={`translate(${x}, ${y})`}>
      <rect x={4} y={0} width={20} height={4.2} rx={2} fill={on(0) ? color : off} />
      <rect x={24} y={4} width={4.2} height={19} rx={2} fill={on(1) ? color : off} />
      <rect x={24} y={27} width={4.2} height={19} rx={2} fill={on(2) ? color : off} />
      <rect x={4} y={46} width={20} height={4.2} rx={2} fill={on(3) ? color : off} />
      <rect x={0} y={27} width={4.2} height={19} rx={2} fill={on(4) ? color : off} />
      <rect x={0} y={4} width={4.2} height={19} rx={2} fill={on(5) ? color : off} />
      <rect x={4} y={23} width={20} height={4.2} rx={2} fill={on(6) ? color : off} />
      <circle cx={32.5} cy={48.5} r={2.6} fill={on(7) ? color : off} />
    </g>
  );
};

export const StudioSevenSegmentSvg: React.FC<{
  color: string;
  values: readonly number[];
}> = ({ color, values }) => (
  <svg width={48} height={83} viewBox="0 0 48 83" style={{ display: 'block', overflow: 'visible' }}>
    {[4.5, 14.1, 23.7, 33.3, 42.9].map((x) => (
      <circle key={`b-${x}`} cx={x} cy={71.8} r={2.3} fill="#CBD5E1" stroke={INK} strokeWidth={1} />
    ))}
    {[4.5, 14.1, 33.3, 42.9].map((x) => (
      <circle key={`t-${x}`} cx={x} cy={3.8} r={2.3} fill="#CBD5E1" stroke={INK} strokeWidth={1} />
    ))}
    <rect x={2} y={7} width={44} height={62} rx={6} fill="#0F172A" stroke={INK} strokeWidth={2} />
    <DigitSegments x={7} y={13} values={values} color={color || '#EF4444'} />
  </svg>
);

export const StudioSevenSegmentClockSvg: React.FC<{
  color: string;
  pinMode: 'tm1637' | 'parallel';
  values: readonly number[];
  colon: boolean;
}> = ({ color, pinMode, values, colon }) => {
  const c = color || '#EF4444';
  return (
    <svg width={212} height={83} viewBox="0 0 212 83" style={{ display: 'block', overflow: 'visible' }}>
      {/* TM1637 left header */}
      <g opacity={pinMode === 'tm1637' ? 1 : 0.2}>
        <rect x={2} y={14} width={20} height={50} rx={3} fill="#14382A" stroke="#1AD1A5" strokeWidth={1.2} />
        {[24, 34, 44, 54].map((y) => (
          <line key={y} x1={2} y1={y} x2={9} y2={y} stroke="#CBD5E1" strokeWidth={2} />
        ))}
      </g>
      <rect x={24} y={7} width={184} height={64} rx={7} fill="#0F172A" stroke={INK} strokeWidth={2.2} />
      <DigitSegments x={32} y={14} values={values.slice(0, 8)} color={c} />
      <DigitSegments x={74} y={14} values={values.slice(8, 16)} color={c} />
      <circle cx={116} cy={30} r={3} fill={colon ? c : '#1E293B'} />
      <circle cx={116} cy={48} r={3} fill={colon ? c : '#1E293B'} />
      <DigitSegments x={125} y={14} values={values.slice(16, 24)} color={c} />
      <DigitSegments x={167} y={14} values={values.slice(24, 32)} color={c} />
    </svg>
  );
};

// ─── 7. Illustrated IR Receiver, PIR, Gas, Tilt, Keypad & IR Remote ─────────

export const StudioIrReceiverSvg: React.FC = () => (
  <svg width={61} height={89} viewBox="0 0 61 89" style={{ display: 'block', overflow: 'visible' }}>
    {[
      { x: 21, c: '#64748B' },
      { x: 30.6, c: '#EF4444' },
      { x: 40.2, c: '#38BDF8' },
    ].map((p) => (
      <line key={p.x} x1={p.x} y1={68} x2={p.x} y2={87.75} stroke={p.c} strokeWidth={2.6} strokeLinecap="round" />
    ))}
    <rect x={8} y={10} width={45} height={60} rx={8} fill="#1E293B" stroke={INK} strokeWidth={2.2} />
    <circle cx={30.5} cy={36} r={14} fill="#0F172A" stroke="#38BDF8" strokeWidth={1.8} />
    <circle cx={26} cy={31} r={3.5} fill="#FFFFFF" opacity={0.4} />
    <text x={30.5} y={62} textAnchor="middle" fontSize="7" fontWeight="800" fill="#E2E8F0" fontFamily="monospace">
      IR RX
    </text>
  </svg>
);

export const StudioPirSensorSvg: React.FC = () => (
  <svg width={91} height={92} viewBox="0 0 91 92" style={{ display: 'block', overflow: 'visible' }}>
    {[
      { x: 36.2, c: '#EF4444' },
      { x: 45.9, c: '#BEFF0A' },
      { x: 55.6, c: '#64748B' },
    ].map((p) => (
      <line key={p.x} x1={p.x} y1={74} x2={p.x} y2={92} stroke={p.c} strokeWidth={2.6} strokeLinecap="round" />
    ))}
    <rect x={8} y={6} width={75} height={70} rx={10} fill="#059669" stroke={INK} strokeWidth={2.2} />
    <circle cx={45.5} cy={41} r={27} fill="#F8FAFC" stroke={INK} strokeWidth={2} />
    <circle cx={45.5} cy={41} r={18} fill="none" stroke="#CBD5E1" strokeWidth={1.4} />
    <path d="M19 41 H72 M45.5 14 V68 M27 22 L64 60 M64 22 L27 60" stroke="#CBD5E1" strokeWidth={1.2} />
  </svg>
);

export const StudioGasSensorSvg: React.FC<{ powerLed: boolean; doLed: boolean }> = ({
  powerLed,
  doLed,
}) => (
  <svg width={137} height={60} viewBox="0 0 137 60" style={{ display: 'block', overflow: 'visible' }}>
    {[16.5, 26.4, 36.5, 46.2].map((y, i) => (
      <line
        key={y}
        x1={118}
        y1={y}
        x2={137}
        y2={y}
        stroke={i === 3 ? '#EF4444' : i === 2 ? '#64748B' : '#F59E0B'}
        strokeWidth={2.5}
        strokeLinecap="round"
      />
    ))}
    <rect x={10} y={7} width={110} height={46} rx={9} fill="#1E293B" stroke={INK} strokeWidth={2.2} />
    <circle cx={38} cy={30} r={19} fill="#CBD5E1" stroke={INK} strokeWidth={2} />
    <circle cx={38} cy={30} r={13} fill="#94A3B8" stroke="#475569" strokeWidth={1.4} strokeDasharray="3 2" />
    <circle cx={78} cy={22} r={4.5} fill={powerLed ? '#22C55E' : '#334155'} stroke={INK} strokeWidth={1.2} />
    <circle cx={78} cy={38} r={4.5} fill={doLed ? '#FF5252' : '#334155'} stroke={INK} strokeWidth={1.2} />
    <text x={87} y={24.5} fontSize="6.5" fontWeight="800" fill="#E2E8F0" fontFamily="monospace">PWR</text>
    <text x={87} y={40.5} fontSize="6.5" fontWeight="800" fill="#E2E8F0" fontFamily="monospace">GAS</text>
  </svg>
);

export const StudioTiltSensorSvg: React.FC = () => (
  <svg width={88} height={56} viewBox="0 0 88 56" style={{ display: 'block', overflow: 'visible' }}>
    {[18, 27.8, 37.5].map((y, i) => (
      <line
        key={y}
        x1={70}
        y1={y}
        x2={88}
        y2={y}
        stroke={i === 0 ? '#64748B' : i === 1 ? '#EF4444' : '#BEFF0A'}
        strokeWidth={2.5}
        strokeLinecap="round"
      />
    ))}
    <rect x={8} y={8} width={64} height={40} rx={8} fill="#7C3AED" stroke={INK} strokeWidth={2.2} />
    <rect x={16} y={17} width={44} height={18} rx={9} fill="#E2E8F0" stroke={INK} strokeWidth={1.8} />
    <circle cx={46} cy={26} r={5.5} fill="#FACC15" stroke={INK} strokeWidth={1.4} />
    <text x={40} y={44} textAnchor="middle" fontSize="6.5" fontWeight="800" fill="#EDE9FE" fontFamily="monospace">
      TILT
    </text>
  </svg>
);

const KEYPAD_LABELS = [
  ['1', '2', '3', 'A'],
  ['4', '5', '6', 'B'],
  ['7', '8', '9', 'C'],
  ['*', '0', '#', 'D'],
];

export const StudioKeypad4x4Svg: React.FC<{
  interactive: boolean;
  onPress?: (row: number, col: number) => void;
  onRelease?: (row: number, col: number) => void;
}> = ({ interactive, onPress, onRelease }) => (
  <svg width={266} height={344} viewBox="0 0 266 344" style={{ display: 'block', overflow: 'visible' }}>
    {/* 8 bottom connector pins */}
    {[100, 110, 119.5, 129, 138.5, 148, 157.75, 167.5].map((x) => (
      <line key={x} x1={x} y1={288} x2={x} y2={338} stroke="#CBD5E1" strokeWidth={2.6} strokeLinecap="round" />
    ))}
    <rect x={92} y={272} width={84} height={24} rx={4} fill="#334155" stroke={INK} strokeWidth={2} />
    <rect x={10} y={10} width={246} height={268} rx={14} fill="#1E293B" stroke={INK} strokeWidth={2.6} />
    {KEYPAD_LABELS.map((row, rIdx) =>
      row.map((label, cIdx) => {
        const isLetter = cIdx === 3;
        return (
          <g
            key={label}
            transform={`translate(${26 + cIdx * 55}, ${28 + rIdx * 58})`}
            style={{ cursor: interactive ? 'pointer' : undefined }}
            onPointerDown={(e) => {
              if (!interactive) return;
              e.stopPropagation();
              onPress?.(rIdx, cIdx);
            }}
            onPointerUp={(e) => {
              if (!interactive) return;
              e.stopPropagation();
              onRelease?.(rIdx, cIdx);
            }}
          >
            <rect
              x={0}
              y={0}
              width={46}
              height={46}
              rx={9}
              fill={isLetter ? '#0D9488' : '#3B82F6'}
              stroke={INK}
              strokeWidth={2}
            />
            <text
              x={23}
              y={30}
              textAnchor="middle"
              fontSize="18"
              fontWeight="800"
              fill="#FFFFFF"
              fontFamily="sans-serif"
            >
              {label}
            </text>
          </g>
        );
      })
    )}
  </svg>
);

const REMOTE_KEYS: Array<{ label: string; code: number; row: number; col: number; accent?: string }> = [
  { label: 'PWR', code: 0xa2, row: 0, col: 0, accent: '#EF4444' },
  { label: 'MENU', code: 0xe2, row: 0, col: 1 },
  { label: 'TEST', code: 0x22, row: 0, col: 2 },
  { label: '+', code: 0x02, row: 1, col: 0, accent: '#1AD1A5' },
  { label: 'PLAY', code: 0xa8, row: 1, col: 1, accent: '#BEFF0A' },
  { label: '-', code: 0x98, row: 1, col: 2, accent: '#1AD1A5' },
  { label: '1', code: 0x30, row: 2, col: 0 },
  { label: '2', code: 0x18, row: 2, col: 1 },
  { label: '3', code: 0x7a, row: 2, col: 2 },
  { label: '4', code: 0x10, row: 3, col: 0 },
  { label: '5', code: 0x38, row: 3, col: 1 },
  { label: '6', code: 0x5a, row: 3, col: 2 },
  { label: '7', code: 0x42, row: 4, col: 0 },
  { label: '8', code: 0x4a, row: 4, col: 1 },
  { label: '9', code: 0x52, row: 4, col: 2 },
];

export const StudioIrRemoteSvg: React.FC<{
  interactive: boolean;
  onPress?: (key: string, code: number) => void;
  onRelease?: () => void;
}> = ({ interactive, onPress, onRelease }) => (
  <svg width={112} height={224} viewBox="0 0 112 224" style={{ display: 'block', overflow: 'visible' }}>
    <circle cx={56} cy={8} r={5} fill="#38BDF8" stroke={INK} strokeWidth={1.6} />
    <rect x={8} y={10} width={96} height={206} rx={14} fill="#1E293B" stroke={INK} strokeWidth={2.4} />
    <text x={56} y={30} textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#BEFF0A" fontFamily="monospace">
      IR REMOTE
    </text>
    {REMOTE_KEYS.map((k) => (
      <g
        key={k.label}
        transform={`translate(${17 + k.col * 27}, ${42 + k.row * 32})`}
        style={{ cursor: interactive ? 'pointer' : undefined }}
        onPointerDown={(e) => {
          if (!interactive) return;
          e.stopPropagation();
          onPress?.(k.label, k.code);
        }}
        onPointerUp={(e) => {
          if (!interactive) return;
          e.stopPropagation();
          onRelease?.();
        }}
      >
        <rect
          x={0}
          y={0}
          width={24}
          height={24}
          rx={6}
          fill={k.accent ?? '#334155'}
          stroke={INK}
          strokeWidth={1.5}
        />
        <text
          x={12}
          y={15}
          textAnchor="middle"
          fontSize={k.label.length > 2 ? '6.5' : '9.5'}
          fontWeight="800"
          fill={k.accent === '#BEFF0A' ? '#080C06' : '#F8FAFC'}
          fontFamily="sans-serif"
        >
          {k.label}
        </text>
      </g>
    ))}
  </svg>
);
