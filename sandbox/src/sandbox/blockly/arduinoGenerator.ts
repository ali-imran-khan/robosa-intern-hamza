/**
 * Robosa 2D Arduino Sandbox — Custom Arduino C++ Code Generator for Blockly
 *
 * Subclasses `Blockly.CodeGenerator` to emit clean, deduplicated, zero-library
 * Arduino C++ (`arduino:avr:uno`) with automatic `pinMode(...)` inference,
 * `Serial.begin(9600)` injection, typed variable declarations (`int`, `float`,
 * `bool`, `String`), and per-block line-range mapping for `Blocks + Text` mode.
 */

import * as Blockly from 'blockly';
import {
  getComponentFromTarget,
  resolveMultiPinTarget,
  resolveTargetArduinoPin,
} from './blocklyContext';
import { registerCoreBlocks } from './blocks/coreBlocks';
import { registerDisplayBlocks } from './blocks/displayBlocks';
import { RGB_COLOR_PRESETS, registerOutputBlocks } from './blocks/ioOutputBlocks';
import { registerLogicIcBlocks } from './blocks/logicIcBlocks';
import { registerSensorBlocks } from './blocks/sensorInputBlocks';

export const ArduinoOrder = {
  ATOMIC: 0,
  UNARY_POSTFIX: 1,
  UNARY_PREFIX: 2,
  MULTIPLICATIVE: 3,
  ADDITIVE: 4,
  SHIFT: 5,
  RELATIONAL: 6,
  EQUALITY: 7,
  BITWISE_AND: 8,
  BITWISE_XOR: 9,
  BITWISE_OR: 10,
  LOGICAL_AND: 11,
  LOGICAL_OR: 12,
  ASSIGNMENT: 13,
  NONE: 99,
} as const;

export type ArduinoVarType = 'int' | 'float' | 'bool' | 'String';

export interface BlockLineRange {
  startLine: number;
  endLine: number;
}

export interface GeneratedArduinoResult {
  code: string;
  blockLineMap: Record<string, BlockLineRange>;
}

const CPP_RESERVED_WORDS = [
  'alignas', 'alignof', 'and', 'asm', 'auto', 'bool', 'break', 'case', 'catch',
  'char', 'class', 'const', 'continue', 'default', 'delete', 'do', 'double',
  'else', 'enum', 'explicit', 'export', 'extern', 'false', 'float', 'for',
  'friend', 'goto', 'if', 'inline', 'int', 'long', 'mutable', 'namespace',
  'new', 'not', 'nullptr', 'operator', 'or', 'private', 'protected', 'public',
  'register', 'return', 'short', 'signed', 'sizeof', 'static', 'struct',
  'switch', 'template', 'this', 'throw', 'true', 'try', 'typedef', 'typename',
  'union', 'unsigned', 'using', 'virtual', 'void', 'volatile', 'while',
  'setup', 'loop', 'Serial', 'Wire', 'SPI', 'HIGH', 'LOW', 'INPUT', 'OUTPUT',
  'INPUT_PULLUP', 'LED_BUILTIN', 'String', 'byte', 'word', 'boolean', 'delay',
  'millis', 'micros', 'pinMode', 'digitalWrite', 'digitalRead', 'analogRead',
  'analogWrite', 'tone', 'noTone', 'pulseIn', 'shiftOut', 'map', 'constrain',
  'random', 'abs', 'min', 'max', 'sqrt', 'pow', 'sin', 'cos', 'tan',
].join(',');

const MARK_START = '/*@@RB_S:';
const MARK_END = '/*@@RB_E:';

function escapeCppString(raw: string): string {
  return raw
    .replace(/\\/g, '\\\\')
    .replace(/"/g, '\\"')
    .replace(/\r/g, '\\r')
    .replace(/\n/g, '\\n');
}

function inferExpressionType(block: Blockly.Block | null): ArduinoVarType {
  if (!block) return 'int';
  switch (block.type) {
    case 'text':
    case 'text_join':
    case 'robosa_serial_read_line':
    case 'robosa_keypad_read':
      return 'String';
    case 'logic_boolean':
    case 'logic_compare':
    case 'logic_operation':
    case 'logic_negate':
    case 'robosa_serial_available':
    case 'robosa_button_pressed':
    case 'robosa_digital_sensor_active':
    case 'robosa_keypad_is_key':
      return 'bool';
    case 'robosa_temp_read':
    case 'robosa_ultrasonic_read':
      return 'float';
    case 'robosa_pot_read':
      return block.getFieldValue('UNIT') === 'VOLTS' ? 'float' : 'int';
    case 'math_number': {
      const num = Number(block.getFieldValue('NUM'));
      return Number.isInteger(num) ? 'int' : 'float';
    }
    case 'math_arithmetic': {
      const op = block.getFieldValue('OP');
      if (op === 'DIVIDE' || op === 'POWER') return 'float';
      const a = inferExpressionType(block.getInputTargetBlock('A'));
      const b = inferExpressionType(block.getInputTargetBlock('B'));
      return a === 'float' || b === 'float' ? 'float' : 'int';
    }
    case 'math_single':
      return 'float';
    default:
      return 'int';
  }
}

export class ArduinoGenerator extends Blockly.CodeGenerator {
  public includes_ = new Map<string, string>();
  public arduinoDefinitions_ = new Map<string, string>();
  public setups_ = new Map<string, string>();
  public setupBodies_: string[] = [];
  public loopBodies_: string[] = [];
  public varTypes_ = new Map<string, ArduinoVarType>();
  public trackBlockMarkers = true;

  constructor() {
    super('Arduino');
    this.INDENT = '  ';
    this.addReservedWords(CPP_RESERVED_WORDS);
  }

  public addInclude(key: string, line: string): void {
    if (!this.includes_.has(key)) {
      this.includes_.set(key, line);
    }
  }

  public addDefinition(key: string, code: string): void {
    if (!this.arduinoDefinitions_.has(key)) {
      this.arduinoDefinitions_.set(key, code);
    }
  }

  public addSetup(key: string, line: string): void {
    if (!this.setups_.has(key)) {
      this.setups_.set(key, line);
    }
  }

  public ensureSerial(): void {
    this.addSetup('serial_begin', 'Serial.begin(9600);');
  }

  public ensurePinMode(pinExpr: string, mode: 'OUTPUT' | 'INPUT' | 'INPUT_PULLUP'): void {
    this.addSetup(`pinMode_${pinExpr}_${mode}`, `pinMode(${pinExpr}, ${mode});`);
  }

  public override init(workspace: Blockly.Workspace): void {
    super.init(workspace);
    this.includes_.clear();
    this.arduinoDefinitions_.clear();
    this.setups_.clear();
    this.setupBodies_ = [];
    this.loopBodies_ = [];
    this.varTypes_.clear();

    if (!this.nameDB_) {
      this.nameDB_ = new Blockly.Names(this.RESERVED_WORDS_);
    } else {
      this.nameDB_.reset();
    }
    this.nameDB_.setVariableMap(workspace.getVariableMap());

    // Infer C++ types for all workspace variables by scanning assignment blocks
    const allBlocks = workspace.getAllBlocks(false);
    for (const block of allBlocks) {
      if (block.type === 'variables_set') {
        const varId = block.getFieldValue('VAR');
        const inferred = inferExpressionType(block.getInputTargetBlock('VALUE'));
        const existing = this.varTypes_.get(varId);
        if (!existing || existing === 'int') {
          this.varTypes_.set(varId, inferred);
        } else if (inferred === 'String') {
          this.varTypes_.set(varId, 'String');
        } else if (existing === 'bool' && inferred === 'float') {
          this.varTypes_.set(varId, 'float');
        }
      }
    }

    const variables = workspace.getVariableMap().getAllVariables();
    for (const variable of variables) {
      const safeName = this.nameDB_.getName(variable.getId(), Blockly.Names.NameType.VARIABLE);
      const varType = this.varTypes_.get(variable.getId()) ?? 'int';
      const initVal =
        varType === 'String'
          ? '""'
          : varType === 'bool'
          ? 'false'
          : varType === 'float'
          ? '0.0'
          : '0';
      this.addDefinition(`var_${safeName}`, `${varType} ${safeName} = ${initVal};`);
    }
  }

  public override scrub_(block: Blockly.Block, code: string, opt_thisOnly?: boolean): string {
    const nextBlock = block.nextConnection && block.nextConnection.targetBlock();
    const nextCode = opt_thisOnly ? '' : this.blockToCode(nextBlock);
    let wrapped = code;
    if (
      this.trackBlockMarkers &&
      code.trim().length > 0 &&
      !block.outputConnection &&
      block.type !== 'robosa_on_start' &&
      block.type !== 'robosa_forever' &&
      block.type !== 'procedures_defnoreturn' &&
      block.type !== 'procedures_defreturn'
    ) {
      wrapped = `${MARK_START}${block.id}@@*/${code}${MARK_END}${block.id}@@*/`;
    }
    return wrapped + nextCode;
  }

  public override scrubNakedValue(line: string): string {
    return `${line};\n`;
  }

  public override finish(code: string): string {
    const sections: string[] = [];

    if (this.includes_.size > 0) {
      sections.push([...this.includes_.values()].join('\n'));
    }

    if (this.arduinoDefinitions_.size > 0) {
      sections.push([...this.arduinoDefinitions_.values()].join('\n'));
    }

    const setupLines: string[] = [];
    for (const line of this.setups_.values()) {
      setupLines.push(`${this.INDENT}${line}`);
    }
    for (const body of this.setupBodies_) {
      if (body.trim().length > 0) {
        setupLines.push(body.replace(/\n$/, ''));
      }
    }

    sections.push(
      setupLines.length > 0
        ? `void setup() {\n${setupLines.join('\n')}\n}`
        : `void setup() {\n}`
    );

    const loopLines: string[] = [];
    for (const body of this.loopBodies_) {
      if (body.trim().length > 0) {
        loopLines.push(body.replace(/\n$/, ''));
      }
    }
    const looseCode = code.trim();
    if (looseCode.length > 0) {
      loopLines.push(this.prefixLines(code.replace(/\n$/, ''), this.INDENT));
    }

    sections.push(
      loopLines.length > 0
        ? `void loop() {\n${loopLines.join('\n')}\n}`
        : `void loop() {\n}`
    );

    return `${sections.join('\n\n')}\n`;
  }
}

export const arduinoGenerator = new ArduinoGenerator();

// ─── Register Generator Rules for Milestone 1 Blocks ──────────────────────────

arduinoGenerator.forBlock['robosa_on_start'] = (block, gen) => {
  const g = gen as ArduinoGenerator;
  const branch = g.statementToCode(block, 'DO');
  if (branch.trim().length > 0) {
    g.setupBodies_.push(
      g.trackBlockMarkers
        ? `${MARK_START}${block.id}@@*/${branch}${MARK_END}${block.id}@@*/`
        : branch
    );
  }
  return '';
};

arduinoGenerator.forBlock['robosa_forever'] = (block, gen) => {
  const g = gen as ArduinoGenerator;
  const branch = g.statementToCode(block, 'DO');
  if (branch.trim().length > 0) {
    g.loopBodies_.push(
      g.trackBlockMarkers
        ? `${MARK_START}${block.id}@@*/${branch}${MARK_END}${block.id}@@*/`
        : branch
    );
  }
  return '';
};

arduinoGenerator.forBlock['robosa_comment'] = (block) => {
  const text = String(block.getFieldValue('TEXT') ?? '').replace(/\r?\n/g, ' ');
  return `// ${text}\n`;
};

// ─── Basic Digital & Analog I/O ───────────────────────────────────────────────

arduinoGenerator.forBlock['robosa_digital_write'] = (block, gen) => {
  const g = gen as ArduinoGenerator;
  const pin = block.getFieldValue('PIN') || '13';
  const state = block.getFieldValue('STATE') || 'HIGH';
  g.ensurePinMode(pin, 'OUTPUT');
  return `digitalWrite(${pin}, ${state});\n`;
};

arduinoGenerator.forBlock['robosa_digital_read'] = (block, gen) => {
  const g = gen as ArduinoGenerator;
  const pin = block.getFieldValue('PIN') || '2';
  const mode = (block.getFieldValue('MODE') || 'INPUT') as 'INPUT' | 'INPUT_PULLUP';
  g.ensurePinMode(pin, mode);
  return [`digitalRead(${pin})`, ArduinoOrder.ATOMIC];
};

arduinoGenerator.forBlock['robosa_analog_write'] = (block, gen) => {
  const g = gen as ArduinoGenerator;
  const pin = block.getFieldValue('PIN') || '9';
  const val = g.valueToCode(block, 'VALUE', ArduinoOrder.NONE) || '0';
  g.ensurePinMode(pin, 'OUTPUT');
  return `analogWrite(${pin}, constrain(${val}, 0, 255));\n`;
};

arduinoGenerator.forBlock['robosa_analog_read'] = (block) => {
  const pin = block.getFieldValue('PIN') || 'A0';
  return [`analogRead(${pin})`, ArduinoOrder.ATOMIC];
};

// ─── Milestone 2: Circuit-Aware Output & Actuator Blocks ──────────────────────

const DIGITAL_OUT_KEYS = ['A', '1', '+', 'COIL1', 'B', 'G'] as const;

arduinoGenerator.forBlock['robosa_output_set'] = (block, gen) => {
  const g = gen as ArduinoGenerator;
  const target = String(block.getFieldValue('TARGET') || '13');
  const pin = resolveTargetArduinoPin(target, DIGITAL_OUT_KEYS, '13');
  const state = block.getFieldValue('STATE') || 'HIGH';
  g.ensurePinMode(pin, 'OUTPUT');
  return `digitalWrite(${pin}, ${state});\n`;
};

arduinoGenerator.forBlock['robosa_output_toggle'] = (block, gen) => {
  const g = gen as ArduinoGenerator;
  const target = String(block.getFieldValue('TARGET') || '13');
  const pin = resolveTargetArduinoPin(target, DIGITAL_OUT_KEYS, '13');
  g.ensurePinMode(pin, 'OUTPUT');
  return `digitalWrite(${pin}, !digitalRead(${pin}));\n`;
};

arduinoGenerator.forBlock['robosa_output_pwm'] = (block, gen) => {
  const g = gen as ArduinoGenerator;
  const target = String(block.getFieldValue('TARGET') || '9');
  const pin = resolveTargetArduinoPin(target, DIGITAL_OUT_KEYS, '9');
  const val = g.valueToCode(block, 'VALUE', ArduinoOrder.NONE) || '128';
  g.ensurePinMode(pin, 'OUTPUT');
  return `analogWrite(${pin}, constrain(${val}, 0, 255));\n`;
};

function emitRgbWrite(
  g: ArduinoGenerator,
  target: string,
  rExpr: string,
  gExpr: string,
  bExpr: string
): string {
  const pins = resolveMultiPinTarget(target, [
    { pinId: 'R', fallback: '9' },
    { pinId: 'G', fallback: '10' },
    { pinId: 'B', fallback: '11' },
  ]);
  const comp = getComponentFromTarget(target);
  const isAnode = comp?.type === 'rgb-led' && comp.props.common === 'anode';
  g.ensurePinMode(pins.R, 'OUTPUT');
  g.ensurePinMode(pins.G, 'OUTPUT');
  g.ensurePinMode(pins.B, 'OUTPUT');

  const ch = (expr: string) =>
    isAnode ? `255 - constrain(${expr}, 0, 255)` : `constrain(${expr}, 0, 255)`;
  return (
    `analogWrite(${pins.R}, ${ch(rExpr)});\n` +
    `analogWrite(${pins.G}, ${ch(gExpr)});\n` +
    `analogWrite(${pins.B}, ${ch(bExpr)});\n`
  );
}

arduinoGenerator.forBlock['robosa_rgb_color'] = (block, gen) => {
  const target = String(block.getFieldValue('TARGET') || 'default_rgb');
  const colorKey = String(block.getFieldValue('COLOR') || 'RED');
  const preset = RGB_COLOR_PRESETS.find((c) => c.key === colorKey) ?? RGB_COLOR_PRESETS[0];
  return emitRgbWrite(
    gen as ArduinoGenerator,
    target,
    String(preset.r),
    String(preset.g),
    String(preset.b)
  );
};

arduinoGenerator.forBlock['robosa_rgb_custom'] = (block, gen) => {
  const target = String(block.getFieldValue('TARGET') || 'default_rgb');
  const r = gen.valueToCode(block, 'R', ArduinoOrder.NONE) || '0';
  const gVal = gen.valueToCode(block, 'G', ArduinoOrder.NONE) || '0';
  const b = gen.valueToCode(block, 'B', ArduinoOrder.NONE) || '0';
  return emitRgbWrite(gen as ArduinoGenerator, target, r, gVal, b);
};

arduinoGenerator.forBlock['robosa_buzzer_note'] = (block, gen) => {
  const g = gen as ArduinoGenerator;
  const target = String(block.getFieldValue('TARGET') || '10');
  const pin = resolveTargetArduinoPin(target, ['1', '2'], '10');
  const freq = block.getFieldValue('NOTE') || '440';
  const dur = g.valueToCode(block, 'DURATION', ArduinoOrder.NONE) || '300';
  g.ensurePinMode(pin, 'OUTPUT');
  return `tone(${pin}, ${freq}, ${dur});\ndelay(${dur});\n`;
};

arduinoGenerator.forBlock['robosa_buzzer_tone'] = (block, gen) => {
  const g = gen as ArduinoGenerator;
  const target = String(block.getFieldValue('TARGET') || '10');
  const pin = resolveTargetArduinoPin(target, ['1', '2'], '10');
  const freq = g.valueToCode(block, 'FREQ', ArduinoOrder.NONE) || '1000';
  g.ensurePinMode(pin, 'OUTPUT');
  return `tone(${pin}, ${freq});\n`;
};

arduinoGenerator.forBlock['robosa_buzzer_stop'] = (block) => {
  const target = String(block.getFieldValue('TARGET') || '10');
  const pin = resolveTargetArduinoPin(target, ['1', '2'], '10');
  return `noTone(${pin});\n`;
};

arduinoGenerator.forBlock['robosa_servo_write'] = (block, gen) => {
  const g = gen as ArduinoGenerator;
  const target = String(block.getFieldValue('TARGET') || '9');
  const pin = resolveTargetArduinoPin(target, ['PWM'], '9');
  const angle = g.valueToCode(block, 'ANGLE', ArduinoOrder.NONE) || '90';
  g.ensurePinMode(pin, 'OUTPUT');
  g.addDefinition(
    'helper_robosa_servo',
    `void robosaServoWrite(int pin, int angle) {\n` +
      `  int clamped = constrain(angle, 0, 180);\n` +
      `  int pulseUs = 544 + (int)((long)clamped * 1856L / 180L);\n` +
      `  for (int i = 0; i < 6; i++) {\n` +
      `    digitalWrite(pin, HIGH);\n` +
      `    delayMicroseconds(pulseUs);\n` +
      `    digitalWrite(pin, LOW);\n` +
      `    delayMicroseconds(20000 - pulseUs);\n` +
      `  }\n` +
      `}`
  );
  return `robosaServoWrite(${pin}, ${angle});\n`;
};

arduinoGenerator.forBlock['robosa_motor_l293d'] = (block, gen) => {
  const g = gen as ArduinoGenerator;
  const target = String(block.getFieldValue('TARGET') || 'default_l293d');
  const dir = String(block.getFieldValue('DIR') || 'FWD');
  const speed = g.valueToCode(block, 'SPEED', ArduinoOrder.NONE) || '200';
  const pins = resolveMultiPinTarget(target, [
    { pinId: 'EN12', fallback: '9' },
    { pinId: 'IN1', fallback: '8' },
    { pinId: 'IN2', fallback: '7' },
  ]);
  g.ensurePinMode(pins.EN12, 'OUTPUT');
  g.ensurePinMode(pins.IN1, 'OUTPUT');
  g.ensurePinMode(pins.IN2, 'OUTPUT');
  g.addDefinition(
    'helper_robosa_l293d',
    `void robosaDriveMotor(int enPin, int in1Pin, int in2Pin, int dirMode, int spd) {\n` +
      `  int safeSpd = constrain(spd, 0, 255);\n` +
      `  if (dirMode == 1) {\n` +
      `    digitalWrite(in1Pin, HIGH); digitalWrite(in2Pin, LOW); analogWrite(enPin, safeSpd);\n` +
      `  } else if (dirMode == -1) {\n` +
      `    digitalWrite(in1Pin, LOW); digitalWrite(in2Pin, HIGH); analogWrite(enPin, safeSpd);\n` +
      `  } else if (dirMode == 2) {\n` +
      `    digitalWrite(in1Pin, LOW); digitalWrite(in2Pin, LOW); analogWrite(enPin, 255);\n` +
      `  } else {\n` +
      `    analogWrite(enPin, 0);\n` +
      `  }\n` +
      `}`
  );
  const dirCode = dir === 'FWD' ? '1' : dir === 'REV' ? '-1' : dir === 'BRAKE' ? '2' : '0';
  return `robosaDriveMotor(${pins.EN12}, ${pins.IN1}, ${pins.IN2}, ${dirCode}, ${speed});\n`;
};

// ─── Milestone 3: Circuit-Aware Sensor & Input Blocks ─────────────────────────

arduinoGenerator.forBlock['robosa_button_pressed'] = (block, gen) => {
  const g = gen as ArduinoGenerator;
  const target = String(block.getFieldValue('TARGET') || '2');
  const pin = resolveTargetArduinoPin(target, ['SIG', '2', '1a'], '2');
  g.ensurePinMode(pin, 'INPUT_PULLUP');
  return [`(digitalRead(${pin}) == LOW)`, ArduinoOrder.ATOMIC];
};

arduinoGenerator.forBlock['robosa_pot_read'] = (block) => {
  const target = String(block.getFieldValue('TARGET') || 'A0');
  const pin = resolveTargetArduinoPin(target, ['SIG'], 'A0');
  const unit = String(block.getFieldValue('UNIT') || 'PCT');
  if (unit === 'RAW') return [`analogRead(${pin})`, ArduinoOrder.ATOMIC];
  if (unit === 'VOLTS') return [`(analogRead(${pin}) * 5.0 / 1023.0)`, ArduinoOrder.ATOMIC];
  return [`map(analogRead(${pin}), 0, 1023, 0, 100)`, ArduinoOrder.ATOMIC];
};

arduinoGenerator.forBlock['robosa_light_read'] = (block) => {
  const target = String(block.getFieldValue('TARGET') || 'A0');
  const pin = resolveTargetArduinoPin(target, ['AO', 'SIG', '1', 'A'], 'A0');
  return [`map(analogRead(${pin}), 0, 1023, 0, 100)`, ArduinoOrder.ATOMIC];
};

arduinoGenerator.forBlock['robosa_temp_read'] = (block, gen) => {
  const g = gen as ArduinoGenerator;
  const target = String(block.getFieldValue('TARGET') || 'A1');
  const pin = resolveTargetArduinoPin(target, ['OUT'], 'A1');
  const unit = String(block.getFieldValue('UNIT') || 'C');
  g.addDefinition(
    'helper_robosa_temp_c',
    `float robosaReadTempC(int pin) {\n` +
      `  float volts = analogRead(pin) * (5.0 / 1023.0);\n` +
      `  return (volts - 0.5) * 100.0;\n` +
      `}`
  );
  if (unit === 'F') {
    return [`(robosaReadTempC(${pin}) * 1.8 + 32.0)`, ArduinoOrder.ATOMIC];
  }
  return [`robosaReadTempC(${pin})`, ArduinoOrder.ATOMIC];
};

arduinoGenerator.forBlock['robosa_ultrasonic_read'] = (block, gen) => {
  const g = gen as ArduinoGenerator;
  const target = String(block.getFieldValue('TARGET') || 'default_hcsr04');
  const unit = String(block.getFieldValue('UNIT') || 'CM');
  const pins = resolveMultiPinTarget(target, [
    { pinId: 'TRIG', fallback: '7' },
    { pinId: 'ECHO', fallback: '6' },
  ]);
  g.ensurePinMode(pins.TRIG, 'OUTPUT');
  g.ensurePinMode(pins.ECHO, 'INPUT');
  g.addDefinition(
    'helper_robosa_hcsr04',
    `float robosaReadUltrasonicCm(int trigPin, int echoPin) {\n` +
      `  digitalWrite(trigPin, LOW);\n` +
      `  delayMicroseconds(2);\n` +
      `  digitalWrite(trigPin, HIGH);\n` +
      `  delayMicroseconds(10);\n` +
      `  digitalWrite(trigPin, LOW);\n` +
      `  long durationUs = pulseIn(echoPin, HIGH, 30000);\n` +
      `  return durationUs * 0.0343 / 2.0;\n` +
      `}`
  );
  if (unit === 'IN') {
    return [`(robosaReadUltrasonicCm(${pins.TRIG}, ${pins.ECHO}) / 2.54)`, ArduinoOrder.ATOMIC];
  }
  return [`robosaReadUltrasonicCm(${pins.TRIG}, ${pins.ECHO})`, ArduinoOrder.ATOMIC];
};

arduinoGenerator.forBlock['robosa_digital_sensor_active'] = (block, gen) => {
  const g = gen as ArduinoGenerator;
  const target = String(block.getFieldValue('TARGET') || '2');
  const pin = resolveTargetArduinoPin(target, ['OUT', 'DAT', 'DO', 'DOUT'], '2');
  const comp = getComponentFromTarget(target);
  const activeLow = comp?.type === 'ir-sensor';
  g.ensurePinMode(pin, 'INPUT');
  return [`(digitalRead(${pin}) == ${activeLow ? 'LOW' : 'HIGH'})`, ArduinoOrder.ATOMIC];
};

arduinoGenerator.forBlock['robosa_env_sensor_read'] = (block) => {
  const target = String(block.getFieldValue('TARGET') || 'A0');
  const kind = String(block.getFieldValue('KIND') || 'SOIL');
  const pin = resolveTargetArduinoPin(target, ['AO', 'AOUT', '1'], 'A0');
  if (kind === 'GAS') {
    return [`map(analogRead(${pin}), 0, 1023, 0, 1000)`, ArduinoOrder.ATOMIC];
  }
  return [`map(analogRead(${pin}), 0, 1023, 0, 100)`, ArduinoOrder.ATOMIC];
};

function emitKeypadScanCall(g: ArduinoGenerator, target: string): string {
  const pins = resolveMultiPinTarget(target, [
    { pinId: 'R1', fallback: '9' },
    { pinId: 'R2', fallback: '8' },
    { pinId: 'R3', fallback: '7' },
    { pinId: 'R4', fallback: '6' },
    { pinId: 'C1', fallback: '5' },
    { pinId: 'C2', fallback: '4' },
    { pinId: 'C3', fallback: '3' },
    { pinId: 'C4', fallback: '2' },
  ]);
  g.addDefinition(
    'helper_robosa_keypad',
    `String robosaReadKeypad(int r1, int r2, int r3, int r4, int c1, int c2, int c3, int c4) {\n` +
      `  const int rows[4] = {r1, r2, r3, r4};\n` +
      `  const int cols[4] = {c1, c2, c3, c4};\n` +
      `  const char keys[4][4] = {\n` +
      `    {'1','2','3','A'}, {'4','5','6','B'},\n` +
      `    {'7','8','9','C'}, {'*','0','#','D'}\n` +
      `  };\n` +
      `  for (int c = 0; c < 4; c++) pinMode(cols[c], INPUT_PULLUP);\n` +
      `  for (int r = 0; r < 4; r++) { pinMode(rows[r], OUTPUT); digitalWrite(rows[r], HIGH); }\n` +
      `  for (int r = 0; r < 4; r++) {\n` +
      `    digitalWrite(rows[r], LOW);\n` +
      `    for (int c = 0; c < 4; c++) {\n` +
      `      if (digitalRead(cols[c]) == LOW) {\n` +
      `        digitalWrite(rows[r], HIGH);\n` +
      `        return String(keys[r][c]);\n` +
      `      }\n` +
      `    }\n` +
      `    digitalWrite(rows[r], HIGH);\n` +
      `  }\n` +
      `  return "";\n` +
      `}`
  );
  return `robosaReadKeypad(${pins.R1}, ${pins.R2}, ${pins.R3}, ${pins.R4}, ${pins.C1}, ${pins.C2}, ${pins.C3}, ${pins.C4})`;
}

arduinoGenerator.forBlock['robosa_keypad_read'] = (block, gen) => {
  const target = String(block.getFieldValue('TARGET') || 'default_keypad');
  return [emitKeypadScanCall(gen as ArduinoGenerator, target), ArduinoOrder.ATOMIC];
};

arduinoGenerator.forBlock['robosa_keypad_is_key'] = (block, gen) => {
  const target = String(block.getFieldValue('TARGET') || 'default_keypad');
  const key = escapeCppString(String(block.getFieldValue('KEY') || '1'));
  const call = emitKeypadScanCall(gen as ArduinoGenerator, target);
  return [`(${call} == "${key}")`, ArduinoOrder.ATOMIC];
};

// ─── Milestone 4: Displays (LCD 16x2, 7-Segment, TM1637 Clock) & Logic ICs ───

function ensureI2cLcdHelpers(g: ArduinoGenerator, addrHex: string): void {
  g.addInclude('wire', '#include <Wire.h>');
  g.addDefinition(
    'helper_robosa_lcd_i2c',
    `byte robosaLcdBacklightMask = 0x08;\n` +
      `void robosaLcdWriteNibble(byte addr, byte nibble, byte mode) {\n` +
      `  byte data = (nibble & 0xF0) | mode | robosaLcdBacklightMask;\n` +
      `  Wire.beginTransmission(addr);\n` +
      `  Wire.write(data | 0x04);\n` +
      `  Wire.write(data & ~0x04);\n` +
      `  Wire.endTransmission();\n` +
      `}\n` +
      `void robosaLcdSend(byte addr, byte val, byte mode) {\n` +
      `  robosaLcdWriteNibble(addr, val & 0xF0, mode);\n` +
      `  robosaLcdWriteNibble(addr, (val << 4) & 0xF0, mode);\n` +
      `}\n` +
      `void robosaLcdInit(byte addr) {\n` +
      `  Wire.begin();\n` +
      `  robosaLcdSend(addr, 0x33, 0);\n` +
      `  robosaLcdSend(addr, 0x32, 0);\n` +
      `  robosaLcdSend(addr, 0x28, 0);\n` +
      `  robosaLcdSend(addr, 0x0C, 0);\n` +
      `  robosaLcdSend(addr, 0x01, 0);\n` +
      `  delay(2);\n` +
      `}\n` +
      `void robosaLcdPrintAt(byte addr, int row, int col, String text) {\n` +
      `  byte pos = (row == 1 ? 0x40 : 0x00) + constrain(col, 0, 15);\n` +
      `  robosaLcdSend(addr, 0x80 | pos, 0);\n` +
      `  for (unsigned int i = 0; i < text.length(); i++) {\n` +
      `    robosaLcdSend(addr, (byte)text[i], 0x01);\n` +
      `  }\n` +
      `}`
  );
  g.addSetup(`lcd_i2c_init_${addrHex}`, `robosaLcdInit(${addrHex});`);
}

function ensureParallelLcdHelpers(
  g: ArduinoGenerator,
  pins: Record<string, string>
): void {
  g.addDefinition(
    'helper_robosa_lcd_par',
    `void robosaLcdParNibble(int e, int d4, int d5, int d6, int d7, byte nib) {\n` +
      `  digitalWrite(d4, (nib >> 0) & 1);\n` +
      `  digitalWrite(d5, (nib >> 1) & 1);\n` +
      `  digitalWrite(d6, (nib >> 2) & 1);\n` +
      `  digitalWrite(d7, (nib >> 3) & 1);\n` +
      `  digitalWrite(e, HIGH); delayMicroseconds(2); digitalWrite(e, LOW); delayMicroseconds(40);\n` +
      `}\n` +
      `void robosaLcdParSend(int rs, int e, int d4, int d5, int d6, int d7, byte val, bool isData) {\n` +
      `  digitalWrite(rs, isData ? HIGH : LOW);\n` +
      `  robosaLcdParNibble(e, d4, d5, d6, d7, (val >> 4) & 0x0F);\n` +
      `  robosaLcdParNibble(e, d4, d5, d6, d7, val & 0x0F);\n` +
      `}\n` +
      `void robosaLcdParInit(int rs, int e, int d4, int d5, int d6, int d7) {\n` +
      `  pinMode(rs, OUTPUT); pinMode(e, OUTPUT);\n` +
      `  pinMode(d4, OUTPUT); pinMode(d5, OUTPUT); pinMode(d6, OUTPUT); pinMode(d7, OUTPUT);\n` +
      `  robosaLcdParSend(rs, e, d4, d5, d6, d7, 0x33, false);\n` +
      `  robosaLcdParSend(rs, e, d4, d5, d6, d7, 0x32, false);\n` +
      `  robosaLcdParSend(rs, e, d4, d5, d6, d7, 0x28, false);\n` +
      `  robosaLcdParSend(rs, e, d4, d5, d6, d7, 0x0C, false);\n` +
      `  robosaLcdParSend(rs, e, d4, d5, d6, d7, 0x01, false);\n` +
      `}\n` +
      `void robosaLcdParPrintAt(int rs, int e, int d4, int d5, int d6, int d7, int row, int col, String text) {\n` +
      `  byte pos = (row == 1 ? 0x40 : 0x00) + constrain(col, 0, 15);\n` +
      `  robosaLcdParSend(rs, e, d4, d5, d6, d7, 0x80 | pos, false);\n` +
      `  for (unsigned int i = 0; i < text.length(); i++) {\n` +
      `    robosaLcdParSend(rs, e, d4, d5, d6, d7, (byte)text[i], true);\n` +
      `  }\n` +
      `}`
  );
  const sig = `${pins.RS}, ${pins.E}, ${pins.D4}, ${pins.D5}, ${pins.D6}, ${pins.D7}`;
  g.addSetup(`lcd_par_init_${sig}`, `robosaLcdParInit(${sig});`);
}

function getLcdConfig(target: string) {
  const comp = getComponentFromTarget(target);
  const isParallel = comp?.type === 'lcd-16x2' && comp.props.pinMode === 'full';
  const addrNum = comp?.type === 'lcd-16x2' ? comp.props.i2cAddress : 0x27;
  const addrHex = `0x${addrNum.toString(16).toUpperCase()}`;
  const parPins = resolveMultiPinTarget(target, [
    { pinId: 'RS', fallback: '12' },
    { pinId: 'E', fallback: '11' },
    { pinId: 'D4', fallback: '5' },
    { pinId: 'D5', fallback: '4' },
    { pinId: 'D6', fallback: '3' },
    { pinId: 'D7', fallback: '2' },
  ]);
  return { isParallel, addrHex, parPins };
}

arduinoGenerator.forBlock['robosa_lcd_print'] = (block, gen) => {
  const g = gen as ArduinoGenerator;
  const target = String(block.getFieldValue('TARGET') || 'default_lcd');
  const row = block.getFieldValue('ROW') || '0';
  const col = g.valueToCode(block, 'COL', ArduinoOrder.NONE) || '0';
  const textExpr = g.valueToCode(block, 'TEXT', ArduinoOrder.NONE) || '""';
  const { isParallel, addrHex, parPins } = getLcdConfig(target);

  if (isParallel) {
    ensureParallelLcdHelpers(g, parPins);
    return `robosaLcdParPrintAt(${parPins.RS}, ${parPins.E}, ${parPins.D4}, ${parPins.D5}, ${parPins.D6}, ${parPins.D7}, ${row}, ${col}, String(${textExpr}));\n`;
  }
  ensureI2cLcdHelpers(g, addrHex);
  return `robosaLcdPrintAt(${addrHex}, ${row}, ${col}, String(${textExpr}));\n`;
};

arduinoGenerator.forBlock['robosa_lcd_clear'] = (block, gen) => {
  const g = gen as ArduinoGenerator;
  const target = String(block.getFieldValue('TARGET') || 'default_lcd');
  const { isParallel, addrHex, parPins } = getLcdConfig(target);
  if (isParallel) {
    ensureParallelLcdHelpers(g, parPins);
    return `robosaLcdParSend(${parPins.RS}, ${parPins.E}, ${parPins.D4}, ${parPins.D5}, ${parPins.D6}, ${parPins.D7}, 0x01, false);\ndelay(2);\n`;
  }
  ensureI2cLcdHelpers(g, addrHex);
  return `robosaLcdSend(${addrHex}, 0x01, 0);\ndelay(2);\n`;
};

arduinoGenerator.forBlock['robosa_lcd_backlight'] = (block, gen) => {
  const g = gen as ArduinoGenerator;
  const target = String(block.getFieldValue('TARGET') || 'default_lcd');
  const on = block.getFieldValue('STATE') !== 'OFF';
  const { addrHex } = getLcdConfig(target);
  ensureI2cLcdHelpers(g, addrHex);
  return `robosaLcdBacklightMask = ${on ? '0x08' : '0x00'};\nrobosaLcdWriteNibble(${addrHex}, 0x00, 0);\n`;
};

arduinoGenerator.forBlock['robosa_7seg_digit'] = (block, gen) => {
  const g = gen as ArduinoGenerator;
  const target = String(block.getFieldValue('TARGET') || 'default_7seg');
  const digit = g.valueToCode(block, 'DIGIT', ArduinoOrder.NONE) || '0';
  const pins = resolveMultiPinTarget(target, [
    { pinId: 'A', fallback: '2' },
    { pinId: 'B', fallback: '3' },
    { pinId: 'C', fallback: '4' },
    { pinId: 'D', fallback: '5' },
    { pinId: 'E', fallback: '6' },
    { pinId: 'F', fallback: '7' },
    { pinId: 'G', fallback: '8' },
  ]);
  const comp = getComponentFromTarget(target);
  const isAnode = comp?.type === 'seven-segment' && comp.props.common === 'anode';
  for (const p of Object.values(pins)) {
    g.ensurePinMode(p, 'OUTPUT');
  }
  g.addDefinition(
    'helper_robosa_7seg',
    `void robosaShow7Seg(int a, int b, int c, int d, int e, int f, int gPin, int num, bool commonAnode) {\n` +
      `  const int segs[7] = {a, b, c, d, e, f, gPin};\n` +
      `  const byte masks[10] = {\n` +
      `    0b0111111, 0b0000110, 0b1011011, 0b1001111, 0b1100110,\n` +
      `    0b1101101, 0b1111101, 0b0000111, 0b1111111, 0b1101111\n` +
      `  };\n` +
      `  int safe = constrain(num, 0, 9);\n` +
      `  for (int i = 0; i < 7; i++) {\n` +
      `    bool lit = (masks[safe] >> i) & 1;\n` +
      `    digitalWrite(segs[i], (commonAnode ? !lit : lit) ? HIGH : LOW);\n` +
      `  }\n` +
      `}`
  );
  return `robosaShow7Seg(${pins.A}, ${pins.B}, ${pins.C}, ${pins.D}, ${pins.E}, ${pins.F}, ${pins.G}, ${digit}, ${isAnode ? 'true' : 'false'});\n`;
};

function ensureTm1637Helpers(g: ArduinoGenerator, clkPin: string, dioPin: string): void {
  g.ensurePinMode(clkPin, 'OUTPUT');
  g.ensurePinMode(dioPin, 'OUTPUT');
  g.addDefinition(
    'helper_robosa_tm1637',
    `const byte ROBOSA_TM_DIGITS[10] = {\n` +
      `  0x3F, 0x06, 0x5B, 0x4F, 0x66, 0x6D, 0x7D, 0x07, 0x7F, 0x6F\n` +
      `};\n` +
      `void robosaTmStart(int clk, int dio) {\n` +
      `  digitalWrite(clk, HIGH); digitalWrite(dio, HIGH); digitalWrite(dio, LOW);\n` +
      `}\n` +
      `void robosaTmStop(int clk, int dio) {\n` +
      `  digitalWrite(clk, LOW); digitalWrite(dio, LOW); digitalWrite(clk, HIGH); digitalWrite(dio, HIGH);\n` +
      `}\n` +
      `void robosaTmWriteByte(int clk, int dio, byte b) {\n` +
      `  for (int i = 0; i < 8; i++) {\n` +
      `    digitalWrite(clk, LOW);\n` +
      `    digitalWrite(dio, (b >> i) & 1);\n` +
      `    digitalWrite(clk, HIGH);\n` +
      `  }\n` +
      `  digitalWrite(clk, LOW); digitalWrite(clk, HIGH);\n` +
      `}\n` +
      `void robosaTmShow4(int clk, int dio, int d0, int d1, int d2, int d3, bool colon) {\n` +
      `  robosaTmStart(clk, dio); robosaTmWriteByte(clk, dio, 0x40); robosaTmStop(clk, dio);\n` +
      `  robosaTmStart(clk, dio); robosaTmWriteByte(clk, dio, 0xC0);\n` +
      `  robosaTmWriteByte(clk, dio, ROBOSA_TM_DIGITS[constrain(d0, 0, 9)]);\n` +
      `  robosaTmWriteByte(clk, dio, ROBOSA_TM_DIGITS[constrain(d1, 0, 9)] | (colon ? 0x80 : 0x00));\n` +
      `  robosaTmWriteByte(clk, dio, ROBOSA_TM_DIGITS[constrain(d2, 0, 9)]);\n` +
      `  robosaTmWriteByte(clk, dio, ROBOSA_TM_DIGITS[constrain(d3, 0, 9)]);\n` +
      `  robosaTmStop(clk, dio);\n` +
      `  robosaTmStart(clk, dio); robosaTmWriteByte(clk, dio, 0x8F); robosaTmStop(clk, dio);\n` +
      `}`
  );
}

arduinoGenerator.forBlock['robosa_clock_time'] = (block, gen) => {
  const g = gen as ArduinoGenerator;
  const target = String(block.getFieldValue('TARGET') || 'default_clock');
  const hrs = g.valueToCode(block, 'HOURS', ArduinoOrder.NONE) || '12';
  const mins = g.valueToCode(block, 'MINUTES', ArduinoOrder.NONE) || '0';
  const colon = block.getFieldValue('COLON') !== 'OFF';
  const pins = resolveMultiPinTarget(target, [
    { pinId: 'CLK', fallback: '2' },
    { pinId: 'DIO', fallback: '3' },
  ]);
  ensureTm1637Helpers(g, pins.CLK, pins.DIO);
  return `robosaTmShow4(${pins.CLK}, ${pins.DIO}, ((${hrs}) / 10) % 10, (${hrs}) % 10, ((${mins}) / 10) % 10, (${mins}) % 10, ${colon ? 'true' : 'false'});\n`;
};

arduinoGenerator.forBlock['robosa_clock_number'] = (block, gen) => {
  const g = gen as ArduinoGenerator;
  const target = String(block.getFieldValue('TARGET') || 'default_clock');
  const val = g.valueToCode(block, 'VALUE', ArduinoOrder.NONE) || '0';
  const pins = resolveMultiPinTarget(target, [
    { pinId: 'CLK', fallback: '2' },
    { pinId: 'DIO', fallback: '3' },
  ]);
  ensureTm1637Helpers(g, pins.CLK, pins.DIO);
  return `robosaTmShow4(${pins.CLK}, ${pins.DIO}, ((${val}) / 1000) % 10, ((${val}) / 100) % 10, ((${val}) / 10) % 10, (${val}) % 10, false);\n`;
};

function emitShift595Write(g: ArduinoGenerator, target: string, byteExpr: string): string {
  const pins = resolveMultiPinTarget(target, [
    { pinId: 'DS', fallback: '11' },
    { pinId: 'SHCP', fallback: '12' },
    { pinId: 'STCP', fallback: '8' },
  ]);
  g.ensurePinMode(pins.DS, 'OUTPUT');
  g.ensurePinMode(pins.SHCP, 'OUTPUT');
  g.ensurePinMode(pins.STCP, 'OUTPUT');
  return (
    `digitalWrite(${pins.STCP}, LOW);\n` +
    `shiftOut(${pins.DS}, ${pins.SHCP}, MSBFIRST, ${byteExpr});\n` +
    `digitalWrite(${pins.STCP}, HIGH);\n`
  );
}

arduinoGenerator.forBlock['robosa_shift595_pattern'] = (block, gen) => {
  const target = String(block.getFieldValue('TARGET') || 'default_595');
  let bits = '';
  for (let bit = 7; bit >= 0; bit--) {
    bits += block.getFieldValue(`B${bit}`) === 'TRUE' ? '1' : '0';
  }
  return emitShift595Write(gen as ArduinoGenerator, target, `0b${bits}`);
};

arduinoGenerator.forBlock['robosa_shift595_byte'] = (block, gen) => {
  const target = String(block.getFieldValue('TARGET') || 'default_595');
  const val = gen.valueToCode(block, 'BYTE', ArduinoOrder.NONE) || '0';
  return emitShift595Write(gen as ArduinoGenerator, target, `(byte)(${val})`);
};

arduinoGenerator.forBlock['robosa_logic_clock_pulse'] = (block, gen) => {
  const g = gen as ArduinoGenerator;
  const target = String(block.getFieldValue('TARGET') || '2');
  const edge = String(block.getFieldValue('EDGE') || 'RISING');
  const pin = resolveTargetArduinoPin(target, ['CP0', '1CLK', 'LE12'], '2');
  g.ensurePinMode(pin, 'OUTPUT');
  if (edge === 'FALLING') {
    return `digitalWrite(${pin}, HIGH);\ndelay(5);\ndigitalWrite(${pin}, LOW);\n`;
  }
  return `digitalWrite(${pin}, LOW);\ndelay(5);\ndigitalWrite(${pin}, HIGH);\n`;
};

// ─── Serial Monitor (TX + RX) ─────────────────────────────────────────────────

arduinoGenerator.forBlock['robosa_serial_print'] = (block, gen) => {
  const g = gen as ArduinoGenerator;
  g.ensureSerial();
  const val = g.valueToCode(block, 'VALUE', ArduinoOrder.NONE) || '""';
  const newline = block.getFieldValue('NEWLINE') !== 'INLINE';
  return `${newline ? 'Serial.println' : 'Serial.print'}(${val});\n`;
};

arduinoGenerator.forBlock['robosa_serial_label_print'] = (block, gen) => {
  const g = gen as ArduinoGenerator;
  g.ensureSerial();
  const label = escapeCppString(String(block.getFieldValue('LABEL') ?? 'Value:'));
  const val = g.valueToCode(block, 'VALUE', ArduinoOrder.NONE) || '0';
  const unit = escapeCppString(String(block.getFieldValue('UNIT') ?? ''));
  if (unit.length > 0) {
    return `Serial.print("${label} ");\nSerial.print(${val});\nSerial.println(" ${unit}");\n`;
  }
  return `Serial.print("${label} ");\nSerial.println(${val});\n`;
};

arduinoGenerator.forBlock['robosa_serial_available'] = (_block, gen) => {
  (gen as ArduinoGenerator).ensureSerial();
  return ['(Serial.available() > 0)', ArduinoOrder.ATOMIC];
};

arduinoGenerator.forBlock['robosa_serial_read_line'] = (_block, gen) => {
  (gen as ArduinoGenerator).ensureSerial();
  return ['Serial.readStringUntil(\'\\n\')', ArduinoOrder.ATOMIC];
};

arduinoGenerator.forBlock['robosa_serial_read_int'] = (_block, gen) => {
  (gen as ArduinoGenerator).ensureSerial();
  return ['Serial.parseInt()', ArduinoOrder.ATOMIC];
};

// ─── Control & Timing ─────────────────────────────────────────────────────────

arduinoGenerator.forBlock['robosa_wait_ms'] = (block, gen) => {
  const ms = gen.valueToCode(block, 'MS', ArduinoOrder.NONE) || '500';
  return `delay(${ms});\n`;
};

arduinoGenerator.forBlock['robosa_wait_sec'] = (block, gen) => {
  const sec = gen.valueToCode(block, 'SEC', ArduinoOrder.MULTIPLICATIVE) || '1';
  return `delay((unsigned long)(${sec} * 1000));\n`;
};

arduinoGenerator.forBlock['robosa_millis'] = () => ['millis()', ArduinoOrder.ATOMIC];

arduinoGenerator.forBlock['controls_if'] = (block, gen) => {
  let n = 0;
  let code = '';
  do {
    const cond = gen.valueToCode(block, `IF${n}`, ArduinoOrder.NONE) || 'false';
    const branch = gen.statementToCode(block, `DO${n}`);
    code += `${n > 0 ? ' else ' : ''}if (${cond}) {\n${branch}}`;
    n++;
  } while (block.getInput(`IF${n}`));

  if (block.getInput('ELSE')) {
    const elseBranch = gen.statementToCode(block, 'ELSE');
    code += ` else {\n${elseBranch}}`;
  }
  return `${code}\n`;
};

arduinoGenerator.forBlock['controls_repeat_ext'] = (block, gen) => {
  const times = gen.valueToCode(block, 'TIMES', ArduinoOrder.NONE) || '0';
  const branch = gen.statementToCode(block, 'DO');
  const loopVar = gen.nameDB_?.getDistinctName('count', Blockly.Names.NameType.VARIABLE) ?? 'count';
  return `for (int ${loopVar} = 0; ${loopVar} < ${times}; ${loopVar}++) {\n${branch}}\n`;
};

arduinoGenerator.forBlock['controls_whileUntil'] = (block, gen) => {
  const until = block.getFieldValue('MODE') === 'UNTIL';
  const cond =
    gen.valueToCode(block, 'BOOL', until ? ArduinoOrder.UNARY_PREFIX : ArduinoOrder.NONE) || 'false';
  const branch = gen.statementToCode(block, 'DO');
  return `while (${until ? `!(${cond})` : cond}) {\n${branch}}\n`;
};

arduinoGenerator.forBlock['controls_for'] = (block, gen) => {
  const varName =
    gen.nameDB_?.getName(block.getFieldValue('VAR'), Blockly.Names.NameType.VARIABLE) ?? 'i';
  const from = gen.valueToCode(block, 'FROM', ArduinoOrder.NONE) || '0';
  const to = gen.valueToCode(block, 'TO', ArduinoOrder.NONE) || '10';
  const by = gen.valueToCode(block, 'BY', ArduinoOrder.NONE) || '1';
  const branch = gen.statementToCode(block, 'DO');
  return `for (${varName} = ${from}; ${varName} <= ${to}; ${varName} += ${by}) {\n${branch}}\n`;
};

arduinoGenerator.forBlock['controls_flow_statements'] = (block) => {
  return block.getFieldValue('FLOW') === 'CONTINUE' ? 'continue;\n' : 'break;\n';
};

// ─── Logic, Math & Text ───────────────────────────────────────────────────────

arduinoGenerator.forBlock['logic_compare'] = (block, gen) => {
  const opMap: Record<string, [string, number]> = {
    EQ: ['==', ArduinoOrder.EQUALITY],
    NEQ: ['!=', ArduinoOrder.EQUALITY],
    LT: ['<', ArduinoOrder.RELATIONAL],
    LTE: ['<=', ArduinoOrder.RELATIONAL],
    GT: ['>', ArduinoOrder.RELATIONAL],
    GTE: ['>=', ArduinoOrder.RELATIONAL],
  };
  const [op, order] = opMap[block.getFieldValue('OP')] ?? ['==', ArduinoOrder.EQUALITY];
  const a = gen.valueToCode(block, 'A', order) || '0';
  const b = gen.valueToCode(block, 'B', order) || '0';
  return [`${a} ${op} ${b}`, order];
};

arduinoGenerator.forBlock['logic_operation'] = (block, gen) => {
  const isAnd = block.getFieldValue('OP') === 'AND';
  const op = isAnd ? '&&' : '||';
  const order = isAnd ? ArduinoOrder.LOGICAL_AND : ArduinoOrder.LOGICAL_OR;
  const a = gen.valueToCode(block, 'A', order) || 'false';
  const b = gen.valueToCode(block, 'B', order) || 'false';
  return [`${a} ${op} ${b}`, order];
};

arduinoGenerator.forBlock['logic_negate'] = (block, gen) => {
  const val = gen.valueToCode(block, 'BOOL', ArduinoOrder.UNARY_PREFIX) || 'true';
  return [`!(${val})`, ArduinoOrder.UNARY_PREFIX];
};

arduinoGenerator.forBlock['logic_boolean'] = (block) => [
  block.getFieldValue('BOOL') === 'TRUE' ? 'true' : 'false',
  ArduinoOrder.ATOMIC,
];

arduinoGenerator.forBlock['math_number'] = (block) => {
  const num = Number(block.getFieldValue('NUM'));
  return [Number.isFinite(num) ? String(num) : '0', ArduinoOrder.ATOMIC];
};

arduinoGenerator.forBlock['math_arithmetic'] = (block, gen) => {
  const opMap: Record<string, [string, number]> = {
    ADD: ['+', ArduinoOrder.ADDITIVE],
    MINUS: ['-', ArduinoOrder.ADDITIVE],
    MULTIPLY: ['*', ArduinoOrder.MULTIPLICATIVE],
    DIVIDE: ['/', ArduinoOrder.MULTIPLICATIVE],
  };
  const opKey = block.getFieldValue('OP');
  if (opKey === 'POWER') {
    const a = gen.valueToCode(block, 'A', ArduinoOrder.NONE) || '0';
    const b = gen.valueToCode(block, 'B', ArduinoOrder.NONE) || '1';
    return [`pow(${a}, ${b})`, ArduinoOrder.ATOMIC];
  }
  const [op, order] = opMap[opKey] ?? ['+', ArduinoOrder.ADDITIVE];
  const a = gen.valueToCode(block, 'A', order) || '0';
  const b = gen.valueToCode(block, 'B', order) || '0';
  return [`${a} ${op} ${b}`, order];
};

arduinoGenerator.forBlock['math_single'] = (block, gen) => {
  const op = block.getFieldValue('OP');
  const val = gen.valueToCode(block, 'NUM', ArduinoOrder.NONE) || '0';
  switch (op) {
    case 'NEG':
      return [`(-(${val}))`, ArduinoOrder.UNARY_PREFIX];
    case 'ABS':
      return [`abs(${val})`, ArduinoOrder.ATOMIC];
    case 'ROOT':
      return [`sqrt(${val})`, ArduinoOrder.ATOMIC];
    default:
      return [`(${val})`, ArduinoOrder.ATOMIC];
  }
};

arduinoGenerator.forBlock['math_modulo'] = (block, gen) => {
  const a = gen.valueToCode(block, 'DIVIDEND', ArduinoOrder.MULTIPLICATIVE) || '0';
  const b = gen.valueToCode(block, 'DIVISOR', ArduinoOrder.MULTIPLICATIVE) || '1';
  return [`((long)(${a}) % (long)(${b}))`, ArduinoOrder.ATOMIC];
};

arduinoGenerator.forBlock['math_round'] = (block, gen) => {
  const op = block.getFieldValue('OP');
  const val = gen.valueToCode(block, 'NUM', ArduinoOrder.NONE) || '0';
  if (op === 'ROUNDUP') return [`ceil(${val})`, ArduinoOrder.ATOMIC];
  if (op === 'ROUNDDOWN') return [`floor(${val})`, ArduinoOrder.ATOMIC];
  return [`round(${val})`, ArduinoOrder.ATOMIC];
};

arduinoGenerator.forBlock['robosa_math_map'] = (block, gen) => {
  const v = gen.valueToCode(block, 'VAL', ArduinoOrder.NONE) || '0';
  const fl = gen.valueToCode(block, 'FROM_LOW', ArduinoOrder.NONE) || '0';
  const fh = gen.valueToCode(block, 'FROM_HIGH', ArduinoOrder.NONE) || '1023';
  const tl = gen.valueToCode(block, 'TO_LOW', ArduinoOrder.NONE) || '0';
  const th = gen.valueToCode(block, 'TO_HIGH', ArduinoOrder.NONE) || '255';
  return [`map(${v}, ${fl}, ${fh}, ${tl}, ${th})`, ArduinoOrder.ATOMIC];
};

arduinoGenerator.forBlock['robosa_math_constrain'] = (block, gen) => {
  const v = gen.valueToCode(block, 'VAL', ArduinoOrder.NONE) || '0';
  const lo = gen.valueToCode(block, 'LOW', ArduinoOrder.NONE) || '0';
  const hi = gen.valueToCode(block, 'HIGH', ArduinoOrder.NONE) || '255';
  return [`constrain(${v}, ${lo}, ${hi})`, ArduinoOrder.ATOMIC];
};

arduinoGenerator.forBlock['robosa_math_random'] = (block, gen) => {
  const lo = gen.valueToCode(block, 'MIN', ArduinoOrder.NONE) || '0';
  const hi = gen.valueToCode(block, 'MAX', ArduinoOrder.NONE) || '100';
  return [`random(${lo}, (${hi}) + 1)`, ArduinoOrder.ATOMIC];
};

arduinoGenerator.forBlock['text'] = (block) => {
  const text = escapeCppString(String(block.getFieldValue('TEXT') ?? ''));
  return [`"${text}"`, ArduinoOrder.ATOMIC];
};

arduinoGenerator.forBlock['text_join'] = (block, gen) => {
  const itemCount = (block as Blockly.Block & { itemCount_?: number }).itemCount_ ?? 2;
  const parts: string[] = [];
  for (let i = 0; i < itemCount; i++) {
    const chunk = gen.valueToCode(block, `ADD${i}`, ArduinoOrder.NONE) || '""';
    parts.push(`String(${chunk})`);
  }
  if (parts.length === 0) return ['String("")', ArduinoOrder.ATOMIC];
  return [`(${parts.join(' + ')})`, ArduinoOrder.ADDITIVE];
};

// ─── Variables & Procedures ───────────────────────────────────────────────────

arduinoGenerator.forBlock['variables_get'] = (block, gen) => {
  const name =
    gen.nameDB_?.getName(block.getFieldValue('VAR'), Blockly.Names.NameType.VARIABLE) ?? 'x';
  return [name, ArduinoOrder.ATOMIC];
};

arduinoGenerator.forBlock['variables_set'] = (block, gen) => {
  const name =
    gen.nameDB_?.getName(block.getFieldValue('VAR'), Blockly.Names.NameType.VARIABLE) ?? 'x';
  const val = gen.valueToCode(block, 'VALUE', ArduinoOrder.ASSIGNMENT) || '0';
  return `${name} = ${val};\n`;
};

arduinoGenerator.forBlock['math_change'] = (block, gen) => {
  const name =
    gen.nameDB_?.getName(block.getFieldValue('VAR'), Blockly.Names.NameType.VARIABLE) ?? 'x';
  const delta = gen.valueToCode(block, 'DELTA', ArduinoOrder.ADDITIVE) || '1';
  return `${name} += ${delta};\n`;
};

arduinoGenerator.forBlock['procedures_defnoreturn'] = (block, gen) => {
  const g = gen as ArduinoGenerator;
  const funcName =
    g.nameDB_?.getName(block.getFieldValue('NAME'), Blockly.Names.NameType.PROCEDURE) ??
    'myFunction';
  const rawVars = (block as Blockly.Block & { getVars?: () => string[] }).getVars?.() ?? [];
  const args = rawVars.map((v: string) => {
    const safe = g.nameDB_?.getName(v, Blockly.Names.NameType.VARIABLE) ?? v;
    return `int ${safe}`;
  });
  const branch = g.statementToCode(block, 'STACK');
  const fnCode = `void ${funcName}(${args.join(', ')}) {\n${branch}}`;
  g.addDefinition(`fn_${funcName}`, fnCode);
  return '';
};

arduinoGenerator.forBlock['procedures_defreturn'] = (block, gen) => {
  const g = gen as ArduinoGenerator;
  const funcName =
    g.nameDB_?.getName(block.getFieldValue('NAME'), Blockly.Names.NameType.PROCEDURE) ??
    'myFunction';
  const rawVars = (block as Blockly.Block & { getVars?: () => string[] }).getVars?.() ?? [];
  const args = rawVars.map((v: string) => {
    const safe = g.nameDB_?.getName(v, Blockly.Names.NameType.VARIABLE) ?? v;
    return `int ${safe}`;
  });
  const branch = g.statementToCode(block, 'STACK');
  const ret = g.valueToCode(block, 'RETURN', ArduinoOrder.NONE) || '0';
  const retType = inferExpressionType(block.getInputTargetBlock('RETURN'));
  const fnCode = `${retType} ${funcName}(${args.join(', ')}) {\n${branch}  return ${ret};\n}`;
  g.addDefinition(`fn_${funcName}`, fnCode);
  return '';
};

arduinoGenerator.forBlock['procedures_callnoreturn'] = (block, gen) => {
  const funcName =
    gen.nameDB_?.getName(block.getFieldValue('NAME'), Blockly.Names.NameType.PROCEDURE) ??
    'myFunction';
  const args: string[] = [];
  let i = 0;
  while (block.getInput(`ARG${i}`)) {
    args.push(gen.valueToCode(block, `ARG${i}`, ArduinoOrder.NONE) || '0');
    i++;
  }
  return `${funcName}(${args.join(', ')});\n`;
};

arduinoGenerator.forBlock['procedures_callreturn'] = (block, gen) => {
  const funcName =
    gen.nameDB_?.getName(block.getFieldValue('NAME'), Blockly.Names.NameType.PROCEDURE) ??
    'myFunction';
  const args: string[] = [];
  let i = 0;
  while (block.getInput(`ARG${i}`)) {
    args.push(gen.valueToCode(block, `ARG${i}`, ArduinoOrder.NONE) || '0');
    i++;
  }
  return [`${funcName}(${args.join(', ')})`, ArduinoOrder.ATOMIC];
};

// ─── Public Generation Helper with Clean Line-Range Extraction ────────────────

/**
 * Generates clean, zero-marker Arduino C++ code from any Blockly workspace
 * along with exact 1-based line ranges for every statement block.
 */
export function generateArduinoFromWorkspace(
  workspace: Blockly.Workspace
): GeneratedArduinoResult {
  registerCoreBlocks();
  registerOutputBlocks();
  registerSensorBlocks();
  registerDisplayBlocks();
  registerLogicIcBlocks();
  arduinoGenerator.trackBlockMarkers = true;
  const rawCode = arduinoGenerator.workspaceToCode(workspace);

  const blockLineMap: Record<string, BlockLineRange> = {};
  const openStarts = new Map<string, number>();
  const markerRegex = /\/\*@@RB_(S|E):(.*?)@@\*\//g;

  const rawLines = rawCode.split('\n');
  const cleanLines: string[] = [];

  for (let i = 0; i < rawLines.length; i++) {
    const lineNum = i + 1;
    let line = rawLines[i];
    let match: RegExpExecArray | null;
    markerRegex.lastIndex = 0;
    while ((match = markerRegex.exec(line)) !== null) {
      const kind = match[1];
      const blockId = match[2];
      if (kind === 'S') {
        openStarts.set(blockId, lineNum);
      } else {
        const startLine = openStarts.get(blockId) ?? lineNum;
        const endLine = Math.max(startLine, lineNum - (line.trim().startsWith(MARK_END) ? 1 : 0));
        blockLineMap[blockId] = { startLine, endLine };
        openStarts.delete(blockId);
      }
    }
    line = line.replace(markerRegex, '');
    cleanLines.push(line);
  }

  return {
    code: cleanLines.join('\n'),
    blockLineMap,
  };
}
