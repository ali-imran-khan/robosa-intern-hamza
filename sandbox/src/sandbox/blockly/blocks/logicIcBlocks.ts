/**
 * Robosa 2D Arduino Sandbox — Milestone 4 Custom Digital Logic IC Blocks
 *
 * Includes a visual 8-checkbox bitmask builder for the 74HC595 8-Bit Shift
 * Register, dynamic byte shifting, and a clean rising/falling clock pulser
 * for 74HC93 Binary Counters and 74HC73/74HC74 Flip-Flops.
 */

import * as Blockly from 'blockly';
import {
  RAW_DIGITAL_PIN_OPTIONS,
  buildComponentPinDropdownOptions,
  buildMultiPinComponentOptions,
} from '../blocklyContext';

let logicIcBlocksRegistered = false;

export function registerLogicIcBlocks(): void {
  if (logicIcBlocksRegistered) return;
  logicIcBlocksRegistered = true;

  // 1. Visual 8-Bit LED Checkbox Grid for 74HC595 Shift Register
  Blockly.Blocks['robosa_shift595_pattern'] = {
    init(this: Blockly.Block) {
      this.appendDummyInput()
        .appendField('set 8 outputs on')
        .appendField(
          new Blockly.FieldDropdown(() =>
            buildMultiPinComponentOptions(
              ['ic-shift-register'],
              ['DS', 'SHCP', 'STCP'],
              '74HC595 (DS D11 / SHCP D12 / STCP D8)',
              'default_595'
            )
          ),
          'TARGET'
        );
      const row = this.appendDummyInput().appendField('Q7→Q0:');
      for (let bit = 7; bit >= 0; bit--) {
        row.appendField(
          new Blockly.FieldCheckbox(bit % 2 === 0 ? 'TRUE' : 'FALSE'),
          `B${bit}`
        );
      }
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setStyle('logic_ic_blocks');
      this.setTooltip(
        'Check any combination of Q7 through Q0 and shift that exact 8-bit binary pattern out to a 74HC595 chip.'
      );
    },
  };

  // 2. Send Dynamic Byte (0-255) to 74HC595 Shift Register
  Blockly.Blocks['robosa_shift595_byte'] = {
    init(this: Blockly.Block) {
      this.appendValueInput('BYTE')
        .setCheck('Number')
        .appendField('send byte');
      this.appendDummyInput()
        .appendField('to')
        .appendField(
          new Blockly.FieldDropdown(() =>
            buildMultiPinComponentOptions(
              ['ic-shift-register'],
              ['DS', 'SHCP', 'STCP'],
              '74HC595 (DS D11 / SHCP D12 / STCP D8)',
              'default_595'
            )
          ),
          'TARGET'
        );
      this.setInputsInline(true);
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setStyle('logic_ic_blocks');
      this.setTooltip(
        'Shifts any number (0 to 255) into a 74HC595 Shift Register and latches it onto outputs Q0 through Q7.'
      );
    },
  };

  // 3. Rising / Falling Clock Pulse for Counters, Latches & Flip-Flops
  Blockly.Blocks['robosa_logic_clock_pulse'] = {
    init(this: Blockly.Block) {
      this.appendDummyInput()
        .appendField('send')
        .appendField(
          new Blockly.FieldDropdown([
            ['rising (LOW → HIGH)', 'RISING'],
            ['falling (HIGH → LOW)', 'FALLING'],
          ]),
          'EDGE'
        )
        .appendField('clock pulse to')
        .appendField(
          new Blockly.FieldDropdown(() =>
            buildComponentPinDropdownOptions(
              ['ic-binary-counter', 'ic-dual-jk-ff', 'ic-dual-d-ff', 'ic-4bit-latch'],
              ['CP0', '1CLK', 'LE12'],
              RAW_DIGITAL_PIN_OPTIONS
            )
          ),
          'TARGET'
        );
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setStyle('logic_ic_blocks');
      this.setTooltip(
        'Generates a clean clock pulse to advance a 74HC93 Binary Counter or trigger a 74HC73/74HC74 Flip-Flop.'
      );
    },
  };
}
