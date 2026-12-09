/**
 * Robosa 2D Arduino Sandbox — Milestone 3 Custom Sensor & Input Blocks
 *
 * Circuit-aware dynamic blocks for all 16 Robosa input sensors: Pushbutton,
 * Slide/DIP Switch, Potentiometer, LDR & Ambient Light, TMP36 Temperature,
 * HC-SR04 Ultrasonic Distance, PIR Motion, Tilt Switch, IR Receiver, Soil
 * Moisture, Gas Sensor, Flex/Force Sensors, and 4x4 Membrane Keypad.
 */

import * as Blockly from 'blockly';
import {
  RAW_ANALOG_PIN_OPTIONS,
  RAW_DIGITAL_PIN_OPTIONS,
  buildComponentPinDropdownOptions,
  buildMultiPinComponentOptions,
} from '../blocklyContext';

const KEYPAD_KEYS: Array<[string, string]> = [
  ['1', '1'], ['2', '2'], ['3', '3'], ['A', 'A'],
  ['4', '4'], ['5', '5'], ['6', '6'], ['B', 'B'],
  ['7', '7'], ['8', '8'], ['9', '9'], ['C', 'C'],
  ['*', '*'], ['0', '0'], ['#', '#'], ['D', 'D'],
];

let sensorBlocksRegistered = false;

export function registerSensorBlocks(): void {
  if (sensorBlocksRegistered) return;
  sensorBlocksRegistered = true;

  // 1. Pushbutton / Switch Pressed? (auto INPUT_PULLUP)
  Blockly.Blocks['robosa_button_pressed'] = {
    init(this: Blockly.Block) {
      this.appendDummyInput()
        .appendField('is')
        .appendField(
          new Blockly.FieldDropdown(() =>
            buildComponentPinDropdownOptions(
              ['pushbutton', 'slide-switch', 'dip-switch-8'],
              ['SIG', '2', '1a'],
              RAW_DIGITAL_PIN_OPTIONS
            )
          ),
          'TARGET'
        )
        .appendField('pressed?');
      this.setOutput(true, 'Boolean');
      this.setStyle('sensor_blocks');
      this.setTooltip(
        'Returns true while the Pushbutton or Switch is pressed (automatically enables INPUT_PULLUP).'
      );
    },
  };

  // 2. Potentiometer Read (Percent / Raw / Voltage)
  Blockly.Blocks['robosa_pot_read'] = {
    init(this: Blockly.Block) {
      this.appendDummyInput()
        .appendField('read')
        .appendField(
          new Blockly.FieldDropdown(() =>
            buildComponentPinDropdownOptions(['potentiometer'], ['SIG'], RAW_ANALOG_PIN_OPTIONS)
          ),
          'TARGET'
        )
        .appendField('as')
        .appendField(
          new Blockly.FieldDropdown([
            ['percent (0-100)', 'PCT'],
            ['raw (0-1023)', 'RAW'],
            ['voltage (0-5V)', 'VOLTS'],
          ]),
          'UNIT'
        );
      this.setOutput(true, 'Number');
      this.setStyle('sensor_blocks');
      this.setTooltip('Reads the twist dial position as a percentage, raw ADC value, or voltage.');
    },
  };

  // 3. Light Sensor Read (0-100%)
  Blockly.Blocks['robosa_light_read'] = {
    init(this: Blockly.Block) {
      this.appendDummyInput()
        .appendField('read light level (%) from')
        .appendField(
          new Blockly.FieldDropdown(() =>
            buildComponentPinDropdownOptions(
              ['ldr', 'ambient-light-sensor', 'ldr-bare', 'photodiode'],
              ['AO', 'SIG', '1', 'A'],
              RAW_ANALOG_PIN_OPTIONS
            )
          ),
          'TARGET'
        );
      this.setOutput(true, 'Number');
      this.setStyle('sensor_blocks');
      this.setTooltip('Measures brightness from an LDR, Ambient Light Sensor, or Photodiode (0 to 100%).');
    },
  };

  // 4. TMP36 Temperature Read (°C / °F)
  Blockly.Blocks['robosa_temp_read'] = {
    init(this: Blockly.Block) {
      this.appendDummyInput()
        .appendField('read temperature in')
        .appendField(
          new Blockly.FieldDropdown([
            ['°C', 'C'],
            ['°F', 'F'],
          ]),
          'UNIT'
        )
        .appendField('from')
        .appendField(
          new Blockly.FieldDropdown(() =>
            buildComponentPinDropdownOptions(['tmp36'], ['OUT'], RAW_ANALOG_PIN_OPTIONS)
          ),
          'TARGET'
        );
      this.setOutput(true, 'Number');
      this.setStyle('sensor_blocks');
      this.setTooltip('Reads the TMP36 sensor voltage and converts it accurately to Celsius or Fahrenheit.');
    },
  };

  // 5. HC-SR04 Ultrasonic Distance Sensor (cm / inches)
  Blockly.Blocks['robosa_ultrasonic_read'] = {
    init(this: Blockly.Block) {
      this.appendDummyInput()
        .appendField('measure distance in')
        .appendField(
          new Blockly.FieldDropdown([
            ['cm', 'CM'],
            ['inches', 'IN'],
          ]),
          'UNIT'
        )
        .appendField('from')
        .appendField(
          new Blockly.FieldDropdown(() =>
            buildMultiPinComponentOptions(
              ['hcsr04'],
              ['TRIG', 'ECHO'],
              'HC-SR04 (TRIG D7 / ECHO D6)',
              'default_hcsr04'
            )
          ),
          'TARGET'
        );
      this.setOutput(true, 'Number');
      this.setStyle('sensor_blocks');
      this.setTooltip(
        'Pulses TRIG and times the ECHO return to measure obstacle distance in centimeters or inches.'
      );
    },
  };

  // 6. Digital Sensor Triggered? (PIR Motion / Tilt / IR Receiver / Threshold DO)
  Blockly.Blocks['robosa_digital_sensor_active'] = {
    init(this: Blockly.Block) {
      this.appendDummyInput()
        .appendField('is')
        .appendField(
          new Blockly.FieldDropdown(() =>
            buildComponentPinDropdownOptions(
              ['pir-sensor', 'tilt-sensor', 'ir-sensor', 'soil-moisture', 'gas-sensor', 'ldr'],
              ['OUT', 'DAT', 'DO', 'DOUT'],
              RAW_DIGITAL_PIN_OPTIONS
            )
          ),
          'TARGET'
        )
        .appendField('triggered?');
      this.setOutput(true, 'Boolean');
      this.setStyle('sensor_blocks');
      this.setTooltip(
        'Checks if a PIR motion sensor, tilt switch, IR receiver, or digital alarm pin is currently active.'
      );
    },
  };

  // 7. Environment / Analog Sensor Read (Soil Moisture %, Gas ppm, Flex/Force %)
  Blockly.Blocks['robosa_env_sensor_read'] = {
    init(this: Blockly.Block) {
      this.appendDummyInput()
        .appendField('read')
        .appendField(
          new Blockly.FieldDropdown([
            ['soil moisture (%)', 'SOIL'],
            ['gas level (ppm)', 'GAS'],
            ['flex / force (%)', 'FORCE'],
          ]),
          'KIND'
        )
        .appendField('from')
        .appendField(
          new Blockly.FieldDropdown(() =>
            buildComponentPinDropdownOptions(
              ['soil-moisture', 'gas-sensor', 'flex-sensor', 'force-sensor'],
              ['AO', 'AOUT', '1'],
              RAW_ANALOG_PIN_OPTIONS
            )
          ),
          'TARGET'
        );
      this.setOutput(true, 'Number');
      this.setStyle('sensor_blocks');
      this.setTooltip(
        'Reads scaled analog readings from a Soil Moisture, Gas (MQ), Flex, or Force sensor.'
      );
    },
  };

  // 8. 4x4 Membrane Keypad Read Pressed Key (String)
  Blockly.Blocks['robosa_keypad_read'] = {
    init(this: Blockly.Block) {
      this.appendDummyInput()
        .appendField('read pressed key from')
        .appendField(
          new Blockly.FieldDropdown(() =>
            buildMultiPinComponentOptions(
              ['keypad-4x4'],
              ['R1', 'R2', 'R3', 'R4', 'C1', 'C2', 'C3', 'C4'],
              '4x4 Keypad (D9..D2)',
              'default_keypad'
            )
          ),
          'TARGET'
        );
      this.setOutput(true, 'String');
      this.setStyle('sensor_blocks');
      this.setTooltip(
        'Scans the 4x4 membrane keypad matrix and returns the pressed key text (or empty string if none).'
      );
    },
  };

  // 9. 4x4 Membrane Keypad Is Specific Key Pressed? (Boolean)
  Blockly.Blocks['robosa_keypad_is_key'] = {
    init(this: Blockly.Block) {
      this.appendDummyInput()
        .appendField('is key')
        .appendField(new Blockly.FieldDropdown(KEYPAD_KEYS), 'KEY')
        .appendField('pressed on')
        .appendField(
          new Blockly.FieldDropdown(() =>
            buildMultiPinComponentOptions(
              ['keypad-4x4'],
              ['R1', 'R2', 'R3', 'R4', 'C1', 'C2', 'C3', 'C4'],
              '4x4 Keypad (D9..D2)',
              'default_keypad'
            )
          ),
          'TARGET'
        )
        .appendField('?');
      this.setOutput(true, 'Boolean');
      this.setStyle('sensor_blocks');
      this.setTooltip('Returns true whenever the selected key is being held on the 4x4 Keypad.');
    },
  };
}
