/**
 * Robosa 2D Arduino Sandbox — Milestone 4 Custom Display Blocks
 *
 * Circuit-aware visual blocks for LCD 16x2 (both 4-pin I2C backpack and full
 * 16-pin parallel mode), 1-Digit 7-Segment Display (Cathode & Anode aware),
 * and 4-Digit TM1637 Clock Display.
 */

import * as Blockly from 'blockly';
import { buildMultiPinComponentOptions } from '../blocklyContext';

let displayBlocksRegistered = false;

export function registerDisplayBlocks(): void {
  if (displayBlocksRegistered) return;
  displayBlocksRegistered = true;

  // 1. LCD 16x2 Print at Row / Column
  Blockly.Blocks['robosa_lcd_print'] = {
    init(this: Blockly.Block) {
      this.appendValueInput('TEXT')
        .appendField('on')
        .appendField(
          new Blockly.FieldDropdown(() =>
            buildMultiPinComponentOptions(
              ['lcd-16x2'],
              ['SDA', 'SCL', 'RS', 'E'],
              'LCD 16x2 (I2C 0x27)',
              'default_lcd'
            )
          ),
          'TARGET'
        )
        .appendField('print');
      this.appendDummyInput()
        .appendField('at row')
        .appendField(
          new Blockly.FieldDropdown([
            ['Top (0)', '0'],
            ['Bottom (1)', '1'],
          ]),
          'ROW'
        );
      this.appendValueInput('COL').setCheck('Number').appendField('col');
      this.setInputsInline(true);
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setStyle('display_blocks');
      this.setTooltip(
        'Prints text or a number on your 16x2 LCD screen at the chosen row and column (works in I2C and Parallel modes).'
      );
    },
  };

  // 2. LCD 16x2 Clear Screen
  Blockly.Blocks['robosa_lcd_clear'] = {
    init(this: Blockly.Block) {
      this.appendDummyInput()
        .appendField('clear screen on')
        .appendField(
          new Blockly.FieldDropdown(() =>
            buildMultiPinComponentOptions(
              ['lcd-16x2'],
              ['SDA', 'SCL', 'RS', 'E'],
              'LCD 16x2 (I2C 0x27)',
              'default_lcd'
            )
          ),
          'TARGET'
        );
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setStyle('display_blocks');
      this.setTooltip('Erases all characters from the 16x2 LCD display and resets the cursor.');
    },
  };

  // 3. LCD 16x2 Backlight Toggle
  Blockly.Blocks['robosa_lcd_backlight'] = {
    init(this: Blockly.Block) {
      this.appendDummyInput()
        .appendField('turn')
        .appendField(
          new Blockly.FieldDropdown(() =>
            buildMultiPinComponentOptions(
              ['lcd-16x2'],
              ['SDA', 'SCL'],
              'LCD 16x2 (I2C 0x27)',
              'default_lcd'
            )
          ),
          'TARGET'
        )
        .appendField('backlight')
        .appendField(
          new Blockly.FieldDropdown([
            ['ON', 'ON'],
            ['OFF', 'OFF'],
          ]),
          'STATE'
        );
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setStyle('display_blocks');
      this.setTooltip('Switches the 16x2 I2C LCD screen backlight ON or OFF.');
    },
  };

  // 4. 1-Digit 7-Segment Display Show Digit (0-9)
  Blockly.Blocks['robosa_7seg_digit'] = {
    init(this: Blockly.Block) {
      this.appendValueInput('DIGIT')
        .setCheck('Number')
        .appendField('show digit');
      this.appendDummyInput()
        .appendField('on')
        .appendField(
          new Blockly.FieldDropdown(() =>
            buildMultiPinComponentOptions(
              ['seven-segment'],
              ['A', 'B', 'C', 'D', 'E', 'F', 'G'],
              '7-Segment (D2..D8)',
              'default_7seg'
            )
          ),
          'TARGET'
        );
      this.setInputsInline(true);
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setStyle('display_blocks');
      this.setTooltip(
        'Displays a single digit (0 to 9) on a 7-segment display and automatically adapts to common cathode or anode.'
      );
    },
  };

  // 5. 4-Digit TM1637 Clock Display Show Time (HH:MM)
  Blockly.Blocks['robosa_clock_time'] = {
    init(this: Blockly.Block) {
      this.appendValueInput('HOURS').setCheck('Number').appendField('show time');
      this.appendValueInput('MINUTES').setCheck('Number').appendField(':');
      this.appendDummyInput()
        .appendField('colon')
        .appendField(
          new Blockly.FieldDropdown([
            ['ON', 'ON'],
            ['OFF', 'OFF'],
          ]),
          'COLON'
        )
        .appendField('on')
        .appendField(
          new Blockly.FieldDropdown(() =>
            buildMultiPinComponentOptions(
              ['seven-segment-clock'],
              ['CLK', 'DIO'],
              'Clock Display (CLK D2 / DIO D3)',
              'default_clock'
            )
          ),
          'TARGET'
        );
      this.setInputsInline(true);
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setStyle('display_blocks');
      this.setTooltip('Displays hours and minutes with an optional glowing colon on the 4-digit clock display.');
    },
  };

  // 6. 4-Digit TM1637 Clock Display Show Number (0-9999)
  Blockly.Blocks['robosa_clock_number'] = {
    init(this: Blockly.Block) {
      this.appendValueInput('VALUE').setCheck('Number').appendField('show number');
      this.appendDummyInput()
        .appendField('on')
        .appendField(
          new Blockly.FieldDropdown(() =>
            buildMultiPinComponentOptions(
              ['seven-segment-clock'],
              ['CLK', 'DIO'],
              'Clock Display (CLK D2 / DIO D3)',
              'default_clock'
            )
          ),
          'TARGET'
        );
      this.setInputsInline(true);
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setStyle('display_blocks');
      this.setTooltip('Shows any whole number from 0 to 9999 on the 4-digit TM1637 display.');
    },
  };
}
