/**
 * Robosa 2D Arduino Sandbox — Milestone 2 Custom Output & Actuator Blocks
 *
 * Uses circuit-aware dynamic dropdowns for LEDs, Bulbs, Relays, Transistors,
 * RGB LEDs, Piezo Buzzers (with musical note picker), Micro Servos, and L293D
 * H-Bridge DC Motor Drivers.
 */

import * as Blockly from 'blockly';
import {
  RAW_DIGITAL_PIN_OPTIONS,
  RAW_PWM_PIN_OPTIONS,
  buildComponentPinDropdownOptions,
  buildMultiPinComponentOptions,
} from '../blocklyContext';

const DIGITAL_OUTPUT_TYPES = [
  'led',
  'light-bulb',
  'vibration-motor',
  'dc-motor',
  'relay-spdt',
  'npn-transistor',
  'pnp-transistor',
  'nmos-transistor',
] as const;

const DIGITAL_OUTPUT_PIN_KEYS = ['A', '1', '+', 'COIL1', 'B', 'G'] as const;

export const RGB_COLOR_PRESETS: ReadonlyArray<{
  label: string;
  key: string;
  r: number;
  g: number;
  b: number;
}> = [
  { label: 'Red', key: 'RED', r: 255, g: 0, b: 0 },
  { label: 'Green', key: 'GREEN', r: 0, g: 255, b: 0 },
  { label: 'Blue', key: 'BLUE', r: 0, g: 0, b: 255 },
  { label: 'Yellow', key: 'YELLOW', r: 255, g: 220, b: 0 },
  { label: 'Cyan', key: 'CYAN', r: 0, g: 255, b: 255 },
  { label: 'Magenta', key: 'MAGENTA', r: 255, g: 0, b: 255 },
  { label: 'Orange', key: 'ORANGE', r: 255, g: 110, b: 0 },
  { label: 'Purple', key: 'PURPLE', r: 140, g: 0, b: 255 },
  { label: 'White', key: 'WHITE', r: 255, g: 255, b: 255 },
  { label: 'Off (Black)', key: 'OFF', r: 0, g: 0, b: 0 },
];

const MUSICAL_NOTE_OPTIONS: Array<[string, string]> = [
  ['C4 (262 Hz)', '262'],
  ['D4 (294 Hz)', '294'],
  ['E4 (330 Hz)', '330'],
  ['F4 (349 Hz)', '349'],
  ['G4 (392 Hz)', '392'],
  ['A4 (440 Hz)', '440'],
  ['B4 (494 Hz)', '494'],
  ['C5 (523 Hz)', '523'],
  ['D5 (587 Hz)', '587'],
  ['E5 (659 Hz)', '659'],
  ['G5 (784 Hz)', '784'],
  ['C6 (1047 Hz)', '1047'],
];

let outputBlocksRegistered = false;

export function registerOutputBlocks(): void {
  if (outputBlocksRegistered) return;
  outputBlocksRegistered = true;

  // 1. Turn LED / Output ON or OFF (Circuit-Aware)
  Blockly.Blocks['robosa_output_set'] = {
    init(this: Blockly.Block) {
      this.appendDummyInput()
        .appendField('turn')
        .appendField(
          new Blockly.FieldDropdown(() =>
            buildComponentPinDropdownOptions(
              DIGITAL_OUTPUT_TYPES,
              DIGITAL_OUTPUT_PIN_KEYS,
              RAW_DIGITAL_PIN_OPTIONS
            )
          ),
          'TARGET'
        )
        .appendField(
          new Blockly.FieldDropdown([
            ['ON (HIGH)', 'HIGH'],
            ['OFF (LOW)', 'LOW'],
          ]),
          'STATE'
        );
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setStyle('output_blocks');
      this.setTooltip(
        'Switches an LED, bulb, relay, transistor, or motor output ON or OFF using its wired Arduino pin.'
      );
    },
  };

  // 2. Toggle LED / Output
  Blockly.Blocks['robosa_output_toggle'] = {
    init(this: Blockly.Block) {
      this.appendDummyInput()
        .appendField('toggle')
        .appendField(
          new Blockly.FieldDropdown(() =>
            buildComponentPinDropdownOptions(
              DIGITAL_OUTPUT_TYPES,
              DIGITAL_OUTPUT_PIN_KEYS,
              RAW_DIGITAL_PIN_OPTIONS
            )
          ),
          'TARGET'
        );
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setStyle('output_blocks');
      this.setTooltip('Flips a connected LED or output pin from ON to OFF or OFF to ON.');
    },
  };

  // 3. Set Brightness / PWM on LED or Output
  Blockly.Blocks['robosa_output_pwm'] = {
    init(this: Blockly.Block) {
      this.appendValueInput('VALUE')
        .setCheck('Number')
        .appendField('set brightness of')
        .appendField(
          new Blockly.FieldDropdown(() =>
            buildComponentPinDropdownOptions(
              DIGITAL_OUTPUT_TYPES,
              DIGITAL_OUTPUT_PIN_KEYS,
              RAW_PWM_PIN_OPTIONS
            )
          ),
          'TARGET'
        )
        .appendField('to');
      this.appendDummyInput().appendField('(0 to 255)');
      this.setInputsInline(true);
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setStyle('output_blocks');
      this.setTooltip(
        'Fades an LED or adjusts motor speed smoothly with a PWM value between 0 and 255.'
      );
    },
  };

  // 4. Set RGB LED Preset Color (Common Cathode & Anode aware!)
  Blockly.Blocks['robosa_rgb_color'] = {
    init(this: Blockly.Block) {
      this.appendDummyInput()
        .appendField('set')
        .appendField(
          new Blockly.FieldDropdown(() =>
            buildMultiPinComponentOptions(
              ['rgb-led'],
              ['R', 'G', 'B'],
              'RGB LED (D9/D10/D11)',
              'default_rgb'
            )
          ),
          'TARGET'
        )
        .appendField('color to')
        .appendField(
          new Blockly.FieldDropdown(RGB_COLOR_PRESETS.map((c) => [c.label, c.key])),
          'COLOR'
        );
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setStyle('output_blocks');
      this.setTooltip(
        'Lights your RGB LED in a preset color and automatically adapts to common cathode or common anode wiring.'
      );
    },
  };

  // 5. Set RGB LED Custom R / G / B Values
  Blockly.Blocks['robosa_rgb_custom'] = {
    init(this: Blockly.Block) {
      this.appendDummyInput()
        .appendField('set')
        .appendField(
          new Blockly.FieldDropdown(() =>
            buildMultiPinComponentOptions(
              ['rgb-led'],
              ['R', 'G', 'B'],
              'RGB LED (D9/D10/D11)',
              'default_rgb'
            )
          ),
          'TARGET'
        );
      this.appendValueInput('R').setCheck('Number').appendField('R');
      this.appendValueInput('G').setCheck('Number').appendField('G');
      this.appendValueInput('B').setCheck('Number').appendField('B');
      this.setInputsInline(true);
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setStyle('output_blocks');
      this.setTooltip('Mixes custom red, green, and blue levels (0 to 255) on an RGB LED.');
    },
  };

  // 6. Play Musical Note on Piezo Buzzer
  Blockly.Blocks['robosa_buzzer_note'] = {
    init(this: Blockly.Block) {
      this.appendValueInput('DURATION')
        .setCheck('Number')
        .appendField('play note')
        .appendField(new Blockly.FieldDropdown(MUSICAL_NOTE_OPTIONS), 'NOTE')
        .appendField('on')
        .appendField(
          new Blockly.FieldDropdown(() =>
            buildComponentPinDropdownOptions(['buzzer'], ['1', '2'], [
              ['Pin D10', '10'],
              ['Pin D8', '8'],
              ['Pin D9', '9'],
              ['Pin D11', '11'],
              ['Pin D6', '6'],
              ['Pin D5', '5'],
              ['Pin D3', '3'],
            ])
          ),
          'TARGET'
        )
        .appendField('for');
      this.appendDummyInput().appendField('ms');
      this.setInputsInline(true);
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setStyle('output_blocks');
      this.setTooltip('Plays a musical pitch on your Piezo Buzzer for the chosen duration.');
    },
  };

  // 7. Play Custom Tone Frequency on Piezo Buzzer
  Blockly.Blocks['robosa_buzzer_tone'] = {
    init(this: Blockly.Block) {
      this.appendValueInput('FREQ')
        .setCheck('Number')
        .appendField('play tone');
      this.appendDummyInput()
        .appendField('Hz on')
        .appendField(
          new Blockly.FieldDropdown(() =>
            buildComponentPinDropdownOptions(['buzzer'], ['1', '2'], [
              ['Pin D10', '10'],
              ['Pin D8', '8'],
              ['Pin D9', '9'],
              ['Pin D11', '11'],
            ])
          ),
          'TARGET'
        );
      this.setInputsInline(true);
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setStyle('output_blocks');
      this.setTooltip('Starts playing a continuous frequency in Hertz on your Piezo Buzzer.');
    },
  };

  // 8. Stop Piezo Buzzer
  Blockly.Blocks['robosa_buzzer_stop'] = {
    init(this: Blockly.Block) {
      this.appendDummyInput()
        .appendField('stop sound on')
        .appendField(
          new Blockly.FieldDropdown(() =>
            buildComponentPinDropdownOptions(['buzzer'], ['1', '2'], [
              ['Pin D10', '10'],
              ['Pin D8', '8'],
              ['Pin D9', '9'],
              ['Pin D11', '11'],
            ])
          ),
          'TARGET'
        );
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setStyle('output_blocks');
      this.setTooltip('Silences the Piezo Buzzer immediately using noTone().');
    },
  };

  // 9. Move Micro Servo to Angle (0-180 degrees)
  Blockly.Blocks['robosa_servo_write'] = {
    init(this: Blockly.Block) {
      this.appendValueInput('ANGLE')
        .setCheck('Number')
        .appendField('move')
        .appendField(
          new Blockly.FieldDropdown(() =>
            buildComponentPinDropdownOptions(['micro-servo'], ['PWM'], [
              ['Pin D9 (PWM)', '9'],
              ['Pin D10 (PWM)', '10'],
              ['Pin D11 (PWM)', '11'],
              ['Pin D6 (PWM)', '6'],
              ['Pin D5 (PWM)', '5'],
              ['Pin D3 (PWM)', '3'],
            ])
          ),
          'TARGET'
        )
        .appendField('to');
      this.appendDummyInput().appendField('degrees');
      this.setInputsInline(true);
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setStyle('output_blocks');
      this.setTooltip(
        'Turns your Micro Servo arm to any angle between 0 and 180 degrees using precision PWM pulses.'
      );
    },
  };

  // 10. Drive L293D H-Bridge DC Motor
  Blockly.Blocks['robosa_motor_l293d'] = {
    init(this: Blockly.Block) {
      this.appendDummyInput()
        .appendField('drive')
        .appendField(
          new Blockly.FieldDropdown(() =>
            buildMultiPinComponentOptions(
              ['l293d'],
              ['EN12', 'IN1', 'IN2'],
              'L293D Motor A (D9/D8/D7)',
              'default_l293d'
            )
          ),
          'TARGET'
        )
        .appendField(
          new Blockly.FieldDropdown([
            ['Forward', 'FWD'],
            ['Reverse', 'REV'],
            ['Brake (Stop)', 'BRAKE'],
            ['Coast (Off)', 'COAST'],
          ]),
          'DIR'
        );
      this.appendValueInput('SPEED').setCheck('Number').appendField('speed');
      this.setInputsInline(true);
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setStyle('output_blocks');
      this.setTooltip(
        'Spins a DC motor forward, backward, or stops it smoothly through an L293D H-Bridge driver.'
      );
    },
  };
}
