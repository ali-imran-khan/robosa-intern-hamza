/**
 * Robosa 2D Arduino Sandbox — Milestone 1 Core Custom Block Definitions
 *
 * Defines Program Structure (On Start / Forever hats), Basic Digital & Analog
 * I/O, Full TX/RX Serial Monitor, Timing, and Arduino Math helper blocks.
 */

import * as Blockly from 'blockly';

const DIGITAL_PIN_OPTIONS: Array<[string, string]> = [
  ['Pin D13 (Built-in LED)', '13'],
  ['Pin D12', '12'],
  ['Pin D11 (PWM)', '11'],
  ['Pin D10 (PWM)', '10'],
  ['Pin D9 (PWM)', '9'],
  ['Pin D8', '8'],
  ['Pin D7', '7'],
  ['Pin D6 (PWM)', '6'],
  ['Pin D5 (PWM)', '5'],
  ['Pin D4', '4'],
  ['Pin D3 (PWM)', '3'],
  ['Pin D2', '2'],
];

const PWM_PIN_OPTIONS: Array<[string, string]> = [
  ['Pin D11 (PWM)', '11'],
  ['Pin D10 (PWM)', '10'],
  ['Pin D9 (PWM)', '9'],
  ['Pin D6 (PWM)', '6'],
  ['Pin D5 (PWM)', '5'],
  ['Pin D3 (PWM)', '3'],
];

const ANALOG_PIN_OPTIONS: Array<[string, string]> = [
  ['Pin A0', 'A0'],
  ['Pin A1', 'A1'],
  ['Pin A2', 'A2'],
  ['Pin A3', 'A3'],
  ['Pin A4', 'A4'],
  ['Pin A5', 'A5'],
];

let coreBlocksRegistered = false;

export function registerCoreBlocks(): void {
  if (coreBlocksRegistered) return;
  coreBlocksRegistered = true;

  Blockly.defineBlocksWithJsonArray([
    // ─── Program Structure (Hats & Comment) ───────────────────────────────────
    {
      type: 'robosa_on_start',
      message0: 'on start (setup) %1 %2',
      args0: [
        { type: 'input_dummy' },
        { type: 'input_statement', name: 'DO' },
      ],
      style: 'structure_blocks',
      tooltip: 'Runs once as soon as your Arduino Uno powers on.',
    },
    {
      type: 'robosa_forever',
      message0: 'forever (loop) %1 %2',
      args0: [
        { type: 'input_dummy' },
        { type: 'input_statement', name: 'DO' },
      ],
      style: 'structure_blocks',
      tooltip: 'Repeats your blocks over and over while the circuit runs.',
    },
    {
      type: 'robosa_comment',
      message0: 'note // %1',
      args0: [
        { type: 'field_input', name: 'TEXT', text: 'Write a helpful reminder here' },
      ],
      previousStatement: null,
      nextStatement: null,
      style: 'structure_blocks',
      tooltip: 'Adds a clean comment line to your Arduino code without changing behavior.',
    },

    // ─── Basic Digital & Analog I/O ───────────────────────────────────────────
    {
      type: 'robosa_digital_write',
      message0: 'set digital %1 to %2',
      args0: [
        { type: 'field_dropdown', name: 'PIN', options: DIGITAL_PIN_OPTIONS },
        {
          type: 'field_dropdown',
          name: 'STATE',
          options: [
            ['HIGH (ON)', 'HIGH'],
            ['LOW (OFF)', 'LOW'],
          ],
        },
      ],
      previousStatement: null,
      nextStatement: null,
      style: 'io_blocks',
      tooltip: 'Turns a digital pin ON (5V) or OFF (0V) and automatically sets pinMode to OUTPUT.',
    },
    {
      type: 'robosa_digital_read',
      message0: 'read digital %1 %2',
      args0: [
        { type: 'field_dropdown', name: 'PIN', options: DIGITAL_PIN_OPTIONS },
        {
          type: 'field_dropdown',
          name: 'MODE',
          options: [
            ['as input', 'INPUT'],
            ['with pull-up', 'INPUT_PULLUP'],
          ],
        },
      ],
      output: 'Number',
      style: 'io_blocks',
      tooltip: 'Reads whether a digital pin is HIGH (1) or LOW (0).',
    },
    {
      type: 'robosa_analog_write',
      message0: 'set PWM brightness on %1 to %2',
      args0: [
        { type: 'field_dropdown', name: 'PIN', options: PWM_PIN_OPTIONS },
        { type: 'input_value', name: 'VALUE', check: 'Number' },
      ],
      inputsInline: true,
      previousStatement: null,
      nextStatement: null,
      style: 'io_blocks',
      tooltip: 'Sends a smooth PWM signal (0 to 255) to fade LEDs or control motor speed.',
    },
    {
      type: 'robosa_analog_read',
      message0: 'read analog %1 (0 to 1023)',
      args0: [
        { type: 'field_dropdown', name: 'PIN', options: ANALOG_PIN_OPTIONS },
      ],
      output: 'Number',
      style: 'io_blocks',
      tooltip: 'Reads a sensor voltage on an analog pin as a number from 0 to 1023.',
    },

    // ─── Serial Monitor (TX + RX) ─────────────────────────────────────────────
    {
      type: 'robosa_serial_print',
      message0: 'serial print %1 %2',
      args0: [
        { type: 'input_value', name: 'VALUE' },
        {
          type: 'field_dropdown',
          name: 'NEWLINE',
          options: [
            ['with new line', 'LN'],
            ['on same line', 'INLINE'],
          ],
        },
      ],
      inputsInline: true,
      previousStatement: null,
      nextStatement: null,
      style: 'serial_blocks',
      tooltip: 'Prints a number or message to the Serial Monitor.',
    },
    {
      type: 'robosa_serial_label_print',
      message0: 'serial log %1 value %2 unit %3',
      args0: [
        { type: 'field_input', name: 'LABEL', text: 'Value:' },
        { type: 'input_value', name: 'VALUE' },
        { type: 'field_input', name: 'UNIT', text: '' },
      ],
      inputsInline: true,
      previousStatement: null,
      nextStatement: null,
      style: 'serial_blocks',
      tooltip: 'Prints a neat labeled reading with an optional unit on one Serial Monitor line.',
    },
    {
      type: 'robosa_serial_available',
      message0: 'serial message waiting?',
      output: 'Boolean',
      style: 'serial_blocks',
      tooltip: 'Returns true whenever you typed and sent text in the Serial Monitor.',
    },
    {
      type: 'robosa_serial_read_line',
      message0: 'read serial text line',
      output: 'String',
      style: 'serial_blocks',
      tooltip: 'Reads one text line typed into the Serial Monitor input box.',
    },
    {
      type: 'robosa_serial_read_int',
      message0: 'read serial number',
      output: 'Number',
      style: 'serial_blocks',
      tooltip: 'Reads the next whole number sent from the Serial Monitor input box.',
    },

    // ─── Control & Timing ─────────────────────────────────────────────────────
    {
      type: 'robosa_wait_ms',
      message0: 'wait %1 milliseconds',
      args0: [
        { type: 'input_value', name: 'MS', check: 'Number' },
      ],
      inputsInline: true,
      previousStatement: null,
      nextStatement: null,
      style: 'control_blocks',
      tooltip: 'Pauses your Arduino sketch for the given number of milliseconds (1000 ms = 1 second).',
    },
    {
      type: 'robosa_wait_sec',
      message0: 'wait %1 seconds',
      args0: [
        { type: 'input_value', name: 'SEC', check: 'Number' },
      ],
      inputsInline: true,
      previousStatement: null,
      nextStatement: null,
      style: 'control_blocks',
      tooltip: 'Pauses your Arduino sketch for the given number of seconds.',
    },
    {
      type: 'robosa_millis',
      message0: 'elapsed time (ms)',
      output: 'Number',
      style: 'control_blocks',
      tooltip: 'Returns how many milliseconds have passed since the Arduino started running.',
    },

    // ─── Arduino Math Essentials ──────────────────────────────────────────────
    {
      type: 'robosa_math_map',
      message0: 'map %1 from %2 .. %3 to %4 .. %5',
      args0: [
        { type: 'input_value', name: 'VAL', check: 'Number' },
        { type: 'input_value', name: 'FROM_LOW', check: 'Number' },
        { type: 'input_value', name: 'FROM_HIGH', check: 'Number' },
        { type: 'input_value', name: 'TO_LOW', check: 'Number' },
        { type: 'input_value', name: 'TO_HIGH', check: 'Number' },
      ],
      inputsInline: true,
      output: 'Number',
      style: 'math_blocks',
      tooltip: 'Rescales a number from one range into another, such as 0..1023 into 0..255.',
    },
    {
      type: 'robosa_math_constrain',
      message0: 'constrain %1 between %2 and %3',
      args0: [
        { type: 'input_value', name: 'VAL', check: 'Number' },
        { type: 'input_value', name: 'LOW', check: 'Number' },
        { type: 'input_value', name: 'HIGH', check: 'Number' },
      ],
      inputsInline: true,
      output: 'Number',
      style: 'math_blocks',
      tooltip: 'Keeps a number safely inside the minimum and maximum bounds.',
    },
    {
      type: 'robosa_math_random',
      message0: 'random whole number from %1 to %2',
      args0: [
        { type: 'input_value', name: 'MIN', check: 'Number' },
        { type: 'input_value', name: 'MAX', check: 'Number' },
      ],
      inputsInline: true,
      output: 'Number',
      style: 'math_blocks',
      tooltip: 'Picks a random whole number between the minimum and maximum values inclusive.',
    },
  ]);
}

/**
 * Starter workspace seeded on brand-new blank circuits so students immediately
 * see the familiar `On Start (setup)` and `Forever (loop)` hat blocks.
 */
export const DEFAULT_BLOCKLY_STARTER_WORKSPACE: Record<string, unknown> = {
  blocks: {
    languageVersion: 0,
    blocks: [
      {
        type: 'robosa_on_start',
        id: 'starter_on_start',
        x: 28,
        y: 26,
        inputs: {
          DO: {
            block: {
              type: 'robosa_serial_print',
              id: 'starter_hello',
              fields: { NEWLINE: 'LN' },
              inputs: {
                VALUE: {
                  shadow: {
                    type: 'text',
                    id: 'starter_hello_text',
                    fields: { TEXT: 'Arduino Uno is ready!' },
                  },
                },
              },
            },
          },
        },
      },
      {
        type: 'robosa_forever',
        id: 'starter_forever',
        x: 28,
        y: 168,
        inputs: {
          DO: {
            block: {
              type: 'robosa_digital_write',
              id: 'starter_led_on',
              fields: { PIN: '13', STATE: 'HIGH' },
              next: {
                block: {
                  type: 'robosa_wait_ms',
                  id: 'starter_wait_1',
                  inputs: {
                    MS: {
                      shadow: {
                        type: 'math_number',
                        id: 'starter_wait_1_num',
                        fields: { NUM: 500 },
                      },
                    },
                  },
                  next: {
                    block: {
                      type: 'robosa_digital_write',
                      id: 'starter_led_off',
                      fields: { PIN: '13', STATE: 'LOW' },
                      next: {
                        block: {
                          type: 'robosa_wait_ms',
                          id: 'starter_wait_2',
                          inputs: {
                            MS: {
                              shadow: {
                                type: 'math_number',
                                id: 'starter_wait_2_num',
                                fields: { NUM: 500 },
                              },
                            },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    ],
  },
};
