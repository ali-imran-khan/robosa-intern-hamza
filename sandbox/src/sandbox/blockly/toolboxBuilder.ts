/**
 * Robosa 2D Arduino Sandbox — Categorized & Circuit-Aware Blockly Toolbox Builder
 *
 * Dynamically populates the top "On Your Mat" category with pre-bound blocks
 * for the exact programmable components currently placed on the student's
 * workbench, followed by organized hardware and C++ logic categories.
 */

import type * as Blockly from 'blockly';
import type { CircuitState, SandboxComponent } from '../types';

function numShadow(num: number) {
  return { shadow: { type: 'math_number', fields: { NUM: num } } };
}

function textShadow(text: string) {
  return { shadow: { type: 'text', fields: { TEXT: text } } };
}

function buildOnMatBlocks(components: readonly SandboxComponent[]): Blockly.utils.toolbox.ToolboxItemInfo[] {
  const items: Blockly.utils.toolbox.ToolboxItemInfo[] = [];

  for (const comp of components) {
    const target = `comp:${comp.id}`;
    switch (comp.type) {
      case 'led':
      case 'light-bulb':
      case 'vibration-motor':
      case 'dc-motor':
      case 'relay-spdt':
      case 'npn-transistor':
      case 'pnp-transistor':
      case 'nmos-transistor': {
        items.push(
          {
            kind: 'block',
            type: 'robosa_output_set',
            fields: { TARGET: target, STATE: 'HIGH' },
          },
          {
            kind: 'block',
            type: 'robosa_output_toggle',
            fields: { TARGET: target },
          }
        );
        if (comp.type === 'led' || comp.type === 'light-bulb') {
          items.push({
            kind: 'block',
            type: 'robosa_output_pwm',
            fields: { TARGET: target },
            inputs: { VALUE: numShadow(180) },
          });
        }
        break;
      }

      case 'rgb-led': {
        items.push(
          {
            kind: 'block',
            type: 'robosa_rgb_color',
            fields: { TARGET: target, COLOR: 'CYAN' },
          },
          {
            kind: 'block',
            type: 'robosa_rgb_custom',
            fields: { TARGET: target },
            inputs: {
              R: numShadow(255),
              G: numShadow(120),
              B: numShadow(0),
            },
          }
        );
        break;
      }

      case 'buzzer': {
        items.push(
          {
            kind: 'block',
            type: 'robosa_buzzer_note',
            fields: { TARGET: target, NOTE: '440' },
            inputs: { DURATION: numShadow(300) },
          },
          {
            kind: 'block',
            type: 'robosa_buzzer_stop',
            fields: { TARGET: target },
          }
        );
        break;
      }

      case 'micro-servo': {
        items.push({
          kind: 'block',
          type: 'robosa_servo_write',
          fields: { TARGET: target },
          inputs: { ANGLE: numShadow(90) },
        });
        break;
      }

      case 'l293d': {
        items.push({
          kind: 'block',
          type: 'robosa_motor_l293d',
          fields: { TARGET: target, DIR: 'FWD' },
          inputs: { SPEED: numShadow(200) },
        });
        break;
      }

      case 'pushbutton':
      case 'slide-switch':
      case 'dip-switch-8': {
        items.push({
          kind: 'block',
          type: 'robosa_button_pressed',
          fields: { TARGET: target },
        });
        break;
      }

      case 'potentiometer': {
        items.push({
          kind: 'block',
          type: 'robosa_pot_read',
          fields: { TARGET: target, UNIT: 'PCT' },
        });
        break;
      }

      case 'ldr':
      case 'ambient-light-sensor':
      case 'ldr-bare':
      case 'photodiode': {
        items.push({
          kind: 'block',
          type: 'robosa_light_read',
          fields: { TARGET: target },
        });
        break;
      }

      case 'tmp36': {
        items.push({
          kind: 'block',
          type: 'robosa_temp_read',
          fields: { TARGET: target, UNIT: 'C' },
        });
        break;
      }

      case 'hcsr04': {
        items.push({
          kind: 'block',
          type: 'robosa_ultrasonic_read',
          fields: { TARGET: target, UNIT: 'CM' },
        });
        break;
      }

      case 'pir-sensor':
      case 'tilt-sensor':
      case 'ir-sensor': {
        items.push({
          kind: 'block',
          type: 'robosa_digital_sensor_active',
          fields: { TARGET: target },
        });
        break;
      }

      case 'soil-moisture':
      case 'gas-sensor':
      case 'flex-sensor':
      case 'force-sensor': {
        items.push({
          kind: 'block',
          type: 'robosa_env_sensor_read',
          fields: {
            TARGET: target,
            KIND:
              comp.type === 'gas-sensor'
                ? 'GAS'
                : comp.type === 'soil-moisture'
                ? 'SOIL'
                : 'FORCE',
          },
        });
        break;
      }

      case 'keypad-4x4': {
        items.push(
          {
            kind: 'block',
            type: 'robosa_keypad_read',
            fields: { TARGET: target },
          },
          {
            kind: 'block',
            type: 'robosa_keypad_is_key',
            fields: { TARGET: target, KEY: '1' },
          }
        );
        break;
      }

      case 'lcd-16x2': {
        items.push(
          {
            kind: 'block',
            type: 'robosa_lcd_print',
            fields: { TARGET: target, ROW: '0' },
            inputs: {
              TEXT: textShadow('Hello Robosa!'),
              COL: numShadow(0),
            },
          },
          {
            kind: 'block',
            type: 'robosa_lcd_clear',
            fields: { TARGET: target },
          }
        );
        break;
      }

      case 'seven-segment': {
        items.push({
          kind: 'block',
          type: 'robosa_7seg_digit',
          fields: { TARGET: target },
          inputs: { DIGIT: numShadow(8) },
        });
        break;
      }

      case 'seven-segment-clock': {
        items.push(
          {
            kind: 'block',
            type: 'robosa_clock_time',
            fields: { TARGET: target, COLON: 'ON' },
            inputs: { HOURS: numShadow(12), MINUTES: numShadow(30) },
          },
          {
            kind: 'block',
            type: 'robosa_clock_number',
            fields: { TARGET: target },
            inputs: { VALUE: numShadow(42) },
          }
        );
        break;
      }

      case 'ic-shift-register': {
        items.push(
          {
            kind: 'block',
            type: 'robosa_shift595_pattern',
            fields: { TARGET: target },
          },
          {
            kind: 'block',
            type: 'robosa_shift595_byte',
            fields: { TARGET: target },
            inputs: { BYTE: numShadow(170) },
          }
        );
        break;
      }

      case 'ic-binary-counter':
      case 'ic-dual-jk-ff':
      case 'ic-dual-d-ff':
      case 'ic-4bit-latch': {
        items.push({
          kind: 'block',
          type: 'robosa_logic_clock_pulse',
          fields: {
            TARGET: target,
            EDGE:
              comp.type === 'ic-binary-counter' || comp.type === 'ic-dual-jk-ff'
                ? 'FALLING'
                : 'RISING',
          },
        });
        break;
      }

      default:
        break;
    }
  }

  return items;
}

export function buildRobosaToolbox(
  circuit?: CircuitState | null
): Blockly.utils.toolbox.ToolboxDefinition {
  const matBlocks = circuit ? buildOnMatBlocks(circuit.components) : [];

  const contents: Blockly.utils.toolbox.ToolboxItemInfo[] = [];

  if (matBlocks.length > 0) {
    contents.push({
      kind: 'category',
      name: 'On Your Mat',
      categorystyle: 'mat_category',
      contents: matBlocks,
    });
  }

  contents.push(
    {
      kind: 'category',
      name: 'Structure',
      categorystyle: 'structure_category',
      contents: [
        { kind: 'block', type: 'robosa_on_start' },
        { kind: 'block', type: 'robosa_forever' },
        { kind: 'block', type: 'robosa_comment' },
      ],
    },
    {
      kind: 'category',
      name: 'Outputs & Motors',
      categorystyle: 'output_category',
      contents: [
        { kind: 'block', type: 'robosa_output_set' },
        { kind: 'block', type: 'robosa_output_toggle' },
        {
          kind: 'block',
          type: 'robosa_output_pwm',
          inputs: { VALUE: numShadow(180) },
        },
        { kind: 'block', type: 'robosa_rgb_color' },
        {
          kind: 'block',
          type: 'robosa_rgb_custom',
          inputs: {
            R: numShadow(255),
            G: numShadow(0),
            B: numShadow(128),
          },
        },
        {
          kind: 'block',
          type: 'robosa_buzzer_note',
          inputs: { DURATION: numShadow(300) },
        },
        {
          kind: 'block',
          type: 'robosa_buzzer_tone',
          inputs: { FREQ: numShadow(1000) },
        },
        { kind: 'block', type: 'robosa_buzzer_stop' },
        {
          kind: 'block',
          type: 'robosa_servo_write',
          inputs: { ANGLE: numShadow(90) },
        },
        {
          kind: 'block',
          type: 'robosa_motor_l293d',
          inputs: { SPEED: numShadow(200) },
        },
      ],
    },
    {
      kind: 'category',
      name: 'Inputs & Sensors',
      categorystyle: 'sensor_category',
      contents: [
        { kind: 'block', type: 'robosa_button_pressed' },
        { kind: 'block', type: 'robosa_pot_read' },
        { kind: 'block', type: 'robosa_light_read' },
        { kind: 'block', type: 'robosa_temp_read' },
        { kind: 'block', type: 'robosa_ultrasonic_read' },
        { kind: 'block', type: 'robosa_digital_sensor_active' },
        { kind: 'block', type: 'robosa_env_sensor_read' },
        { kind: 'block', type: 'robosa_keypad_read' },
        { kind: 'block', type: 'robosa_keypad_is_key' },
      ],
    },
    {
      kind: 'category',
      name: 'Displays',
      categorystyle: 'display_category',
      contents: [
        {
          kind: 'block',
          type: 'robosa_lcd_print',
          inputs: {
            TEXT: textShadow('Hello Robosa!'),
            COL: numShadow(0),
          },
        },
        { kind: 'block', type: 'robosa_lcd_clear' },
        { kind: 'block', type: 'robosa_lcd_backlight' },
        {
          kind: 'block',
          type: 'robosa_7seg_digit',
          inputs: { DIGIT: numShadow(7) },
        },
        {
          kind: 'block',
          type: 'robosa_clock_time',
          inputs: { HOURS: numShadow(12), MINUTES: numShadow(34) },
        },
        {
          kind: 'block',
          type: 'robosa_clock_number',
          inputs: { VALUE: numShadow(2026) },
        },
      ],
    },
    {
      kind: 'category',
      name: 'Logic Chips',
      categorystyle: 'logic_ic_category',
      contents: [
        { kind: 'block', type: 'robosa_shift595_pattern' },
        {
          kind: 'block',
          type: 'robosa_shift595_byte',
          inputs: { BYTE: numShadow(170) },
        },
        { kind: 'block', type: 'robosa_logic_clock_pulse' },
      ],
    },
    {
      kind: 'category',
      name: 'Pins & I/O',
      categorystyle: 'io_category',
      contents: [
        { kind: 'block', type: 'robosa_digital_write' },
        { kind: 'block', type: 'robosa_digital_read' },
        {
          kind: 'block',
          type: 'robosa_analog_write',
          inputs: { VALUE: numShadow(128) },
        },
        { kind: 'block', type: 'robosa_analog_read' },
      ],
    },
    {
      kind: 'category',
      name: 'Serial',
      categorystyle: 'serial_category',
      contents: [
        {
          kind: 'block',
          type: 'robosa_serial_print',
          inputs: { VALUE: textShadow('Hello Robosa!') },
        },
        {
          kind: 'block',
          type: 'robosa_serial_label_print',
          inputs: { VALUE: numShadow(0) },
        },
        { kind: 'block', type: 'robosa_serial_available' },
        { kind: 'block', type: 'robosa_serial_read_line' },
        { kind: 'block', type: 'robosa_serial_read_int' },
      ],
    },
    {
      kind: 'category',
      name: 'Control',
      categorystyle: 'control_category',
      contents: [
        {
          kind: 'block',
          type: 'robosa_wait_ms',
          inputs: { MS: numShadow(500) },
        },
        {
          kind: 'block',
          type: 'robosa_wait_sec',
          inputs: { SEC: numShadow(1) },
        },
        { kind: 'block', type: 'robosa_millis' },
        { kind: 'block', type: 'controls_if' },
        {
          kind: 'block',
          type: 'controls_if',
          extraState: { hasElse: true },
        },
        {
          kind: 'block',
          type: 'controls_repeat_ext',
          inputs: { TIMES: numShadow(5) },
        },
        { kind: 'block', type: 'controls_whileUntil' },
        {
          kind: 'block',
          type: 'controls_for',
          inputs: {
            FROM: numShadow(0),
            TO: numShadow(10),
            BY: numShadow(1),
          },
        },
        { kind: 'block', type: 'controls_flow_statements' },
      ],
    },
    {
      kind: 'category',
      name: 'Logic',
      categorystyle: 'logic_category',
      contents: [
        { kind: 'block', type: 'logic_compare' },
        { kind: 'block', type: 'logic_operation' },
        { kind: 'block', type: 'logic_negate' },
        { kind: 'block', type: 'logic_boolean' },
      ],
    },
    {
      kind: 'category',
      name: 'Math',
      categorystyle: 'math_category',
      contents: [
        { kind: 'block', type: 'math_number', fields: { NUM: 0 } },
        {
          kind: 'block',
          type: 'math_arithmetic',
          inputs: { A: numShadow(1), B: numShadow(1) },
        },
        {
          kind: 'block',
          type: 'robosa_math_map',
          inputs: {
            VAL: numShadow(512),
            FROM_LOW: numShadow(0),
            FROM_HIGH: numShadow(1023),
            TO_LOW: numShadow(0),
            TO_HIGH: numShadow(255),
          },
        },
        {
          kind: 'block',
          type: 'robosa_math_constrain',
          inputs: {
            VAL: numShadow(150),
            LOW: numShadow(0),
            HIGH: numShadow(255),
          },
        },
        {
          kind: 'block',
          type: 'robosa_math_random',
          inputs: { MIN: numShadow(1), MAX: numShadow(10) },
        },
        {
          kind: 'block',
          type: 'math_single',
          inputs: { NUM: numShadow(9) },
        },
        {
          kind: 'block',
          type: 'math_modulo',
          inputs: { DIVIDEND: numShadow(10), DIVISOR: numShadow(3) },
        },
        {
          kind: 'block',
          type: 'math_round',
          inputs: { NUM: numShadow(3.6) },
        },
      ],
    },
    {
      kind: 'category',
      name: 'Text',
      categorystyle: 'text_category',
      contents: [
        { kind: 'block', type: 'text', fields: { TEXT: 'Hello!' } },
        { kind: 'block', type: 'text_join' },
      ],
    },
    {
      kind: 'category',
      name: 'Variables',
      categorystyle: 'variable_category',
      custom: 'VARIABLE',
    },
    {
      kind: 'category',
      name: 'Functions',
      categorystyle: 'procedure_category',
      custom: 'PROCEDURE',
    }
  );

  return {
    kind: 'categoryToolbox',
    contents,
  };
}
