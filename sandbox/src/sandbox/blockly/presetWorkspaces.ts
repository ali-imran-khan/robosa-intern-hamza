/**
 * Robosa 2D Arduino Sandbox — Pre-Built Blockly Workspaces for Presets & Parts
 *
 * Supplies rich, circuit-aware Blockly workspaces for Arduino Starter Presets
 * and dynamically constructs ready-to-run Blockly starter workspaces for any
 * of the 72 catalog components (used by "Try in Blocks" in Part Observer).
 */

import type { ComponentType } from '../componentRegistry';
import { DEFAULT_BLOCKLY_STARTER_WORKSPACE } from './blocks/coreBlocks';

function numShadow(num: number) {
  return { shadow: { type: 'math_number', fields: { NUM: num } } };
}

function textShadow(text: string) {
  return { shadow: { type: 'text', fields: { TEXT: text } } };
}

// ─── 1. Pushbutton LED Toggle Preset Workspace ────────────────────────────────

export const PUSHBUTTON_TOGGLE_BLOCKLY_WORKSPACE: Record<string, unknown> = {
  blocks: {
    languageVersion: 0,
    blocks: [
      {
        type: 'robosa_on_start',
        id: 'pt_setup',
        x: 24,
        y: 22,
        inputs: {
          DO: {
            block: {
              type: 'robosa_output_set',
              id: 'pt_led_init',
              fields: { TARGET: 'comp:led-1', STATE: 'LOW' },
              next: {
                block: {
                  type: 'robosa_serial_print',
                  id: 'pt_hello',
                  fields: { NEWLINE: 'LN' },
                  inputs: { VALUE: textShadow('Press the button to toggle the LED!') },
                },
              },
            },
          },
        },
      },
      {
        type: 'robosa_forever',
        id: 'pt_loop',
        x: 24,
        y: 184,
        inputs: {
          DO: {
            block: {
              type: 'controls_if',
              id: 'pt_if_btn',
              inputs: {
                IF0: {
                  block: {
                    type: 'robosa_button_pressed',
                    id: 'pt_read_btn',
                    fields: { TARGET: 'comp:btn-1' },
                  },
                },
                DO0: {
                  block: {
                    type: 'robosa_output_toggle',
                    id: 'pt_toggle',
                    fields: { TARGET: 'comp:led-1' },
                    next: {
                      block: {
                        type: 'robosa_serial_print',
                        id: 'pt_log',
                        fields: { NEWLINE: 'LN' },
                        inputs: { VALUE: textShadow('Toggled LED!') },
                        next: {
                          block: {
                            type: 'robosa_wait_ms',
                            id: 'pt_debounce',
                            inputs: { MS: numShadow(250) },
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

// ─── 2. Analog Dimmer & Alert Preset Workspace ────────────────────────────────

export const ANALOG_DIMMER_BLOCKLY_WORKSPACE: Record<string, unknown> = {
  variables: [
    { id: 'var_dial', name: 'dialValue' },
    { id: 'var_bright', name: 'brightness' },
  ],
  blocks: {
    languageVersion: 0,
    blocks: [
      {
        type: 'robosa_on_start',
        id: 'ad_setup',
        x: 24,
        y: 22,
        inputs: {
          DO: {
            block: {
              type: 'robosa_serial_print',
              id: 'ad_hello',
              fields: { NEWLINE: 'LN' },
              inputs: { VALUE: textShadow('Turn the dial to dim the LED or trigger the alarm!') },
            },
          },
        },
      },
      {
        type: 'robosa_forever',
        id: 'ad_loop',
        x: 24,
        y: 145,
        inputs: {
          DO: {
            block: {
              type: 'variables_set',
              id: 'ad_set_dial',
              fields: { VAR: { id: 'var_dial' } },
              inputs: {
                VALUE: {
                  block: {
                    type: 'robosa_pot_read',
                    id: 'ad_pot',
                    fields: { TARGET: 'comp:pot-1', UNIT: 'RAW' },
                  },
                },
              },
              next: {
                block: {
                  type: 'variables_set',
                  id: 'ad_set_bright',
                  fields: { VAR: { id: 'var_bright' } },
                  inputs: {
                    VALUE: {
                      block: {
                        type: 'robosa_math_map',
                        id: 'ad_map',
                        inputs: {
                          VAL: { block: { type: 'variables_get', fields: { VAR: { id: 'var_dial' } } } },
                          FROM_LOW: numShadow(0),
                          FROM_HIGH: numShadow(1023),
                          TO_LOW: numShadow(0),
                          TO_HIGH: numShadow(255),
                        },
                      },
                    },
                  },
                  next: {
                    block: {
                      type: 'robosa_output_pwm',
                      id: 'ad_pwm',
                      fields: { TARGET: 'comp:led-dimmer' },
                      inputs: {
                        VALUE: { block: { type: 'variables_get', fields: { VAR: { id: 'var_bright' } } } },
                      },
                      next: {
                        block: {
                          type: 'controls_if',
                          id: 'ad_alarm_if',
                          extraState: { hasElse: true },
                          inputs: {
                            IF0: {
                              block: {
                                type: 'logic_compare',
                                fields: { OP: 'GTE' },
                                inputs: {
                                  A: { block: { type: 'variables_get', fields: { VAR: { id: 'var_dial' } } } },
                                  B: numShadow(850),
                                },
                              },
                            },
                            DO0: {
                              block: {
                                type: 'robosa_buzzer_tone',
                                id: 'ad_tone_on',
                                fields: { TARGET: 'comp:buz-alert' },
                                inputs: { FREQ: numShadow(2400) },
                              },
                            },
                            ELSE: {
                              block: {
                                type: 'robosa_buzzer_stop',
                                id: 'ad_tone_off',
                                fields: { TARGET: 'comp:buz-alert' },
                              },
                            },
                          },
                          next: {
                            block: {
                              type: 'robosa_wait_ms',
                              id: 'ad_wait',
                              inputs: { MS: numShadow(50) },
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

// ─── 3. Smart Ultrasonic Distance Alarm Preset Workspace ──────────────────────

export const SMART_DISTANCE_ALARM_BLOCKLY_WORKSPACE: Record<string, unknown> = {
  variables: [{ id: 'var_dist', name: 'distanceCm' }],
  blocks: {
    languageVersion: 0,
    blocks: [
      {
        type: 'robosa_on_start',
        id: 'sd_setup',
        x: 24,
        y: 22,
        inputs: {
          DO: {
            block: {
              type: 'robosa_serial_print',
              id: 'sd_hello',
              fields: { NEWLINE: 'LN' },
              inputs: { VALUE: textShadow('Smart Distance Alarm started!') },
            },
          },
        },
      },
      {
        type: 'robosa_forever',
        id: 'sd_loop',
        x: 24,
        y: 145,
        inputs: {
          DO: {
            block: {
              type: 'variables_set',
              id: 'sd_measure',
              fields: { VAR: { id: 'var_dist' } },
              inputs: {
                VALUE: {
                  block: {
                    type: 'robosa_ultrasonic_read',
                    id: 'sd_us',
                    fields: { TARGET: 'comp:us-alarm', UNIT: 'CM' },
                  },
                },
              },
              next: {
                block: {
                  type: 'robosa_serial_label_print',
                  id: 'sd_log',
                  fields: { LABEL: 'Distance:', UNIT: 'cm' },
                  inputs: {
                    VALUE: { block: { type: 'variables_get', fields: { VAR: { id: 'var_dist' } } } },
                  },
                  next: {
                    block: {
                      type: 'controls_if',
                      id: 'sd_branch',
                      extraState: { elseIfCount: 1, hasElse: true },
                      inputs: {
                        IF0: {
                          block: {
                            type: 'logic_compare',
                            fields: { OP: 'LT' },
                            inputs: {
                              A: { block: { type: 'variables_get', fields: { VAR: { id: 'var_dist' } } } },
                              B: numShadow(25),
                            },
                          },
                        },
                        DO0: {
                          block: {
                            type: 'robosa_rgb_color',
                            id: 'sd_red',
                            fields: { TARGET: 'comp:rgb-alarm', COLOR: 'RED' },
                            next: {
                              block: {
                                type: 'robosa_buzzer_note',
                                id: 'sd_beep',
                                fields: { TARGET: 'comp:buz-dist', NOTE: '784' },
                                inputs: { DURATION: numShadow(180) },
                              },
                            },
                          },
                        },
                        IF1: {
                          block: {
                            type: 'logic_compare',
                            fields: { OP: 'LT' },
                            inputs: {
                              A: { block: { type: 'variables_get', fields: { VAR: { id: 'var_dist' } } } },
                              B: numShadow(60),
                            },
                          },
                        },
                        DO1: {
                          block: {
                            type: 'robosa_rgb_color',
                            id: 'sd_yellow',
                            fields: { TARGET: 'comp:rgb-alarm', COLOR: 'YELLOW' },
                            next: {
                              block: {
                                type: 'robosa_buzzer_stop',
                                id: 'sd_quiet_mid',
                                fields: { TARGET: 'comp:buz-dist' },
                              },
                            },
                          },
                        },
                        ELSE: {
                          block: {
                            type: 'robosa_rgb_color',
                            id: 'sd_green',
                            fields: { TARGET: 'comp:rgb-alarm', COLOR: 'GREEN' },
                            next: {
                              block: {
                                type: 'robosa_buzzer_stop',
                                id: 'sd_quiet_far',
                                fields: { TARGET: 'comp:buz-dist' },
                              },
                            },
                          },
                        },
                      },
                      next: {
                        block: {
                          type: 'robosa_wait_ms',
                          id: 'sd_wait',
                          inputs: { MS: numShadow(200) },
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

// ─── 4. Dynamic Per-Part Starter Workspace (For Part Observer "Try in Blocks") ─

function wrapLoopBlock(loopFirstBlock: Record<string, unknown>, setupFirstBlock?: Record<string, unknown>): Record<string, unknown> {
  const topBlocks: Record<string, unknown>[] = [];
  if (setupFirstBlock) {
    topBlocks.push({
      type: 'robosa_on_start',
      id: 'part_start',
      x: 24,
      y: 22,
      inputs: { DO: { block: setupFirstBlock } },
    });
  }
  topBlocks.push({
    type: 'robosa_forever',
    id: 'part_forever',
    x: 24,
    y: setupFirstBlock ? 150 : 28,
    inputs: { DO: { block: loopFirstBlock } },
  });
  return { blocks: { languageVersion: 0, blocks: topBlocks } };
}

/**
 * Builds a ready-to-run Blockly workspace showcasing any catalog component (all
 * 72 parts + Arduino Uno) when a student clicks "Try in Blocks" inside Part Observer.
 */
export function buildPartStarterBlocklyWorkspace(
  target: ComponentType | 'uno'
): Record<string, unknown> {
  if (target === 'uno') {
    return DEFAULT_BLOCKLY_STARTER_WORKSPACE;
  }

  switch (target) {
    case 'led':
    case 'light-bulb':
    case 'vibration-motor':
    case 'dc-motor':
    case 'relay-spdt':
    case 'npn-transistor':
    case 'pnp-transistor':
    case 'nmos-transistor':
      return wrapLoopBlock({
        type: 'robosa_output_set',
        fields: { TARGET: '13', STATE: 'HIGH' },
        next: {
          block: {
            type: 'robosa_wait_ms',
            inputs: { MS: numShadow(500) },
            next: {
              block: {
                type: 'robosa_output_set',
                fields: { TARGET: '13', STATE: 'LOW' },
                next: {
                  block: {
                    type: 'robosa_wait_ms',
                    inputs: { MS: numShadow(500) },
                  },
                },
              },
            },
          },
        },
      });

    case 'rgb-led':
      return wrapLoopBlock({
        type: 'robosa_rgb_color',
        fields: { TARGET: 'default_rgb', COLOR: 'RED' },
        next: {
          block: {
            type: 'robosa_wait_ms',
            inputs: { MS: numShadow(500) },
            next: {
              block: {
                type: 'robosa_rgb_color',
                fields: { TARGET: 'default_rgb', COLOR: 'CYAN' },
                next: {
                  block: {
                    type: 'robosa_wait_ms',
                    inputs: { MS: numShadow(500) },
                  },
                },
              },
            },
          },
        },
      });

    case 'buzzer':
      return wrapLoopBlock({
        type: 'robosa_buzzer_note',
        fields: { TARGET: '10', NOTE: '440' },
        inputs: { DURATION: numShadow(300) },
        next: {
          block: {
            type: 'robosa_wait_ms',
            inputs: { MS: numShadow(500) },
          },
        },
      });

    case 'micro-servo':
      return wrapLoopBlock({
        type: 'robosa_servo_write',
        fields: { TARGET: '9' },
        inputs: { ANGLE: numShadow(0) },
        next: {
          block: {
            type: 'robosa_wait_ms',
            inputs: { MS: numShadow(700) },
            next: {
              block: {
                type: 'robosa_servo_write',
                fields: { TARGET: '9' },
                inputs: { ANGLE: numShadow(180) },
                next: {
                  block: {
                    type: 'robosa_wait_ms',
                    inputs: { MS: numShadow(700) },
                  },
                },
              },
            },
          },
        },
      });

    case 'l293d':
      return wrapLoopBlock({
        type: 'robosa_motor_l293d',
        fields: { TARGET: 'default_l293d', DIR: 'FWD' },
        inputs: { SPEED: numShadow(200) },
        next: {
          block: {
            type: 'robosa_wait_sec',
            inputs: { SEC: numShadow(2) },
            next: {
              block: {
                type: 'robosa_motor_l293d',
                fields: { TARGET: 'default_l293d', DIR: 'REV' },
                inputs: { SPEED: numShadow(200) },
                next: {
                  block: {
                    type: 'robosa_wait_sec',
                    inputs: { SEC: numShadow(2) },
                  },
                },
              },
            },
          },
        },
      });

    case 'pushbutton':
    case 'slide-switch':
    case 'dip-switch-8':
      return wrapLoopBlock({
        type: 'robosa_serial_label_print',
        fields: { LABEL: 'Pressed:', UNIT: '' },
        inputs: {
          VALUE: { block: { type: 'robosa_button_pressed', fields: { TARGET: '2' } } },
        },
        next: { block: { type: 'robosa_wait_ms', inputs: { MS: numShadow(250) } } },
      });

    case 'potentiometer':
      return wrapLoopBlock({
        type: 'robosa_serial_label_print',
        fields: { LABEL: 'Dial:', UNIT: '%' },
        inputs: {
          VALUE: { block: { type: 'robosa_pot_read', fields: { TARGET: 'A0', UNIT: 'PCT' } } },
        },
        next: { block: { type: 'robosa_wait_ms', inputs: { MS: numShadow(250) } } },
      });

    case 'ldr':
    case 'ambient-light-sensor':
    case 'ldr-bare':
    case 'photodiode':
      return wrapLoopBlock({
        type: 'robosa_serial_label_print',
        fields: { LABEL: 'Light:', UNIT: '%' },
        inputs: {
          VALUE: { block: { type: 'robosa_light_read', fields: { TARGET: 'A0' } } },
        },
        next: { block: { type: 'robosa_wait_ms', inputs: { MS: numShadow(300) } } },
      });

    case 'tmp36':
      return wrapLoopBlock({
        type: 'robosa_serial_label_print',
        fields: { LABEL: 'Temp:', UNIT: 'C' },
        inputs: {
          VALUE: { block: { type: 'robosa_temp_read', fields: { TARGET: 'A1', UNIT: 'C' } } },
        },
        next: { block: { type: 'robosa_wait_ms', inputs: { MS: numShadow(400) } } },
      });

    case 'hcsr04':
      return wrapLoopBlock({
        type: 'robosa_serial_label_print',
        fields: { LABEL: 'Distance:', UNIT: 'cm' },
        inputs: {
          VALUE: {
            block: { type: 'robosa_ultrasonic_read', fields: { TARGET: 'default_hcsr04', UNIT: 'CM' } },
          },
        },
        next: { block: { type: 'robosa_wait_ms', inputs: { MS: numShadow(300) } } },
      });

    case 'pir-sensor':
    case 'tilt-sensor':
    case 'ir-sensor':
    case 'ir-remote':
      return wrapLoopBlock({
        type: 'robosa_serial_label_print',
        fields: { LABEL: 'Triggered:', UNIT: '' },
        inputs: {
          VALUE: { block: { type: 'robosa_digital_sensor_active', fields: { TARGET: '2' } } },
        },
        next: { block: { type: 'robosa_wait_ms', inputs: { MS: numShadow(250) } } },
      });

    case 'soil-moisture':
    case 'gas-sensor':
    case 'flex-sensor':
    case 'force-sensor':
      return wrapLoopBlock({
        type: 'robosa_serial_label_print',
        fields: {
          LABEL: target === 'gas-sensor' ? 'Gas:' : 'Level:',
          UNIT: target === 'gas-sensor' ? 'ppm' : '%',
        },
        inputs: {
          VALUE: {
            block: {
              type: 'robosa_env_sensor_read',
              fields: {
                TARGET: 'A0',
                KIND: target === 'gas-sensor' ? 'GAS' : target === 'soil-moisture' ? 'SOIL' : 'FORCE',
              },
            },
          },
        },
        next: { block: { type: 'robosa_wait_ms', inputs: { MS: numShadow(300) } } },
      });

    case 'keypad-4x4':
      return wrapLoopBlock({
        type: 'robosa_serial_label_print',
        fields: { LABEL: 'Key:', UNIT: '' },
        inputs: {
          VALUE: { block: { type: 'robosa_keypad_read', fields: { TARGET: 'default_keypad' } } },
        },
        next: { block: { type: 'robosa_wait_ms', inputs: { MS: numShadow(250) } } },
      });

    case 'lcd-16x2':
      return wrapLoopBlock(
        {
          type: 'robosa_wait_ms',
          inputs: { MS: numShadow(1000) },
        },
        {
          type: 'robosa_lcd_print',
          fields: { TARGET: 'default_lcd', ROW: '0' },
          inputs: { TEXT: textShadow('Hello Robosa!'), COL: numShadow(0) },
        }
      );

    case 'seven-segment':
      return wrapLoopBlock({
        type: 'robosa_7seg_digit',
        fields: { TARGET: 'default_7seg' },
        inputs: { DIGIT: numShadow(8) },
        next: { block: { type: 'robosa_wait_ms', inputs: { MS: numShadow(600) } } },
      });

    case 'seven-segment-clock':
      return wrapLoopBlock(
        {
          type: 'robosa_wait_ms',
          inputs: { MS: numShadow(1000) },
        },
        {
          type: 'robosa_clock_time',
          fields: { TARGET: 'default_clock', COLON: 'ON' },
          inputs: { HOURS: numShadow(12), MINUTES: numShadow(30) },
        }
      );

    case 'ic-shift-register':
      return wrapLoopBlock({
        type: 'robosa_shift595_pattern',
        fields: { TARGET: 'default_595' },
        next: { block: { type: 'robosa_wait_ms', inputs: { MS: numShadow(500) } } },
      });

    case 'ic-binary-counter':
    case 'ic-dual-jk-ff':
    case 'ic-dual-d-ff':
    case 'ic-4bit-latch':
      return wrapLoopBlock({
        type: 'robosa_logic_clock_pulse',
        fields: {
          TARGET: '2',
          EDGE:
            target === 'ic-binary-counter' || target === 'ic-dual-jk-ff'
              ? 'FALLING'
              : 'RISING',
        },
        next: { block: { type: 'robosa_wait_ms', inputs: { MS: numShadow(500) } } },
      });

    default:
      // Passive, Power, Breadboard, Instrument, Connector, Combinational Logic ICs
      return wrapLoopBlock({
        type: 'robosa_serial_label_print',
        fields: { LABEL: 'Probe A0:', UNIT: '' },
        inputs: {
          VALUE: { block: { type: 'robosa_analog_read', fields: { PIN: 'A0' } } },
        },
        next: { block: { type: 'robosa_wait_ms', inputs: { MS: numShadow(400) } } },
      });
  }
}
