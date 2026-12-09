/**
 * Translates Arduino C++ code lines into warm, plain-English explanations
 * for junior students exploring Blocks and Code side by side.
 */

export interface ExplainedCppResult {
  headline: string;
  explanation: string;
}

export function explainArduinoCppLines(rawSnippet: string): ExplainedCppResult {
  const lines = rawSnippet
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !l.startsWith('//') && !l.startsWith('/*') && l !== '{' && l !== '}');

  if (lines.length === 0) {
    return {
      headline: 'Helpful Note',
      explanation: 'Comments starting with // are friendly notes for humans that the Arduino ignores.',
    };
  }

  const joined = lines.join(' ');
  const primary = lines[0];

  // Robosa custom helpers first
  if (/robosaServoWrite\s*\(([^,]+),\s*([^)]+)\)/.test(joined)) {
    const m = joined.match(/robosaServoWrite\s*\(([^,]+),\s*([^)]+)\)/);
    return {
      headline: 'Move Servo Arm',
      explanation: `Rotates the servo motor on pin ${m?.[1]?.trim()} to angle ${m?.[2]?.trim()} degrees.`,
    };
  }

  if (/robosaReadUltrasonicCm\s*\(/.test(joined)) {
    return {
      headline: 'Measure Distance',
      explanation: 'Sends a tiny ultrasonic sound pulse and measures how many centimeters away an object is.',
    };
  }

  if (/robosaLcdPrint\s*\(|robosaLcdClear\s*\(/.test(joined)) {
    return {
      headline: 'Update LCD Screen',
      explanation: 'Sends text right onto your 16x2 LCD display so you can read messages on the screen.',
    };
  }

  if (/robosaShiftOut595\s*\(/.test(joined)) {
    return {
      headline: 'Send 8-Bit Pattern',
      explanation: 'Shifts an 8-bit ON/OFF pattern into the 74HC595 chip to control 8 outputs at once.',
    };
  }

  if (/robosaL293D\w*\s*\(/.test(joined)) {
    return {
      headline: 'Drive Motor Controller',
      explanation: 'Commands the L293D motor driver chip to spin, reverse, or brake your DC motor.',
    };
  }

  // Standard Arduino functions
  const dw = joined.match(/digitalWrite\s*\(\s*([^,]+)\s*,\s*([^)]+)\s*\)/);
  if (dw) {
    const pin = dw[1].trim();
    const state = dw[2].trim();
    const stateDesc =
      state === 'HIGH' || state === '1'
        ? 'ON (5V power)'
        : state === 'LOW' || state === '0'
          ? 'OFF (0V)'
          : `to ${state}`;
    return {
      headline: 'Switch Digital Pin',
      explanation: `Switches Arduino pin ${pin} ${stateDesc} to control whatever part is wired there.`,
    };
  }

  const aw = joined.match(/analogWrite\s*\(\s*([^,]+)\s*,\s*([^)]+)\s*\)/);
  if (aw) {
    return {
      headline: 'Set Smooth Brightness or Speed',
      explanation: `Sends a smooth PWM power level (${aw[2].trim()} out of 255) to pin ${aw[1].trim()}.`,
    };
  }

  const dr = joined.match(/digitalRead\s*\(\s*([^)]+)\s*\)/);
  if (dr) {
    return {
      headline: 'Read Button or Switch',
      explanation: `Checks whether pin ${dr[1].trim()} is currently receiving a HIGH (ON) or LOW (OFF) signal.`,
    };
  }

  const ar = joined.match(/analogRead\s*\(\s*([^)]+)\s*\)/);
  if (ar) {
    return {
      headline: 'Read Sensor Level',
      explanation: `Measures the voltage on analog pin ${ar[1].trim()} as a number from 0 to 1023.`,
    };
  }

  const pm = joined.match(/pinMode\s*\(\s*([^,]+)\s*,\s*([^)]+)\s*\)/);
  if (pm) {
    const modeDesc = pm[2].includes('OUTPUT')
      ? 'an OUTPUT so it can send power out'
      : 'an INPUT so it can listen to a button or sensor';
    return {
      headline: 'Configure Pin Role',
      explanation: `Tells the Arduino that pin ${pm[1].trim()} will act as ${modeDesc}.`,
    };
  }

  const dl = joined.match(/delay\s*\(\s*([^)]+)\s*\)/);
  if (dl) {
    return {
      headline: 'Pause Timer',
      explanation: `Pauses the Arduino for ${dl[1].trim()} milliseconds (1000 ms equals 1 full second) before the next step.`,
    };
  }

  const tn = joined.match(/tone\s*\(\s*([^,]+)\s*,\s*([^,)]+)/);
  if (tn) {
    return {
      headline: 'Play Musical Note',
      explanation: `Plays a ${tn[2].trim()} Hz musical pitch through the piezo buzzer on pin ${tn[1].trim()}.`,
    };
  }

  if (/noTone\s*\(/.test(joined)) {
    return {
      headline: 'Silence Buzzer',
      explanation: 'Stops the musical tone playing on the piezo buzzer so it becomes quiet again.',
    };
  }

  if (/Serial\.begin\s*\(/.test(joined)) {
    return {
      headline: 'Start Bot Console',
      explanation: 'Opens the USB message channel so the Arduino can talk to your Bot Console.',
    };
  }

  if (/Serial\.print(ln)?\s*\(/.test(joined)) {
    return {
      headline: 'Send Console Message',
      explanation: 'Prints text or sensor readings straight into the Bot Console below so you can watch live values.',
    };
  }

  if (/Serial\.(available|read|readString)/.test(joined)) {
    return {
      headline: 'Listen to Console',
      explanation: 'Checks if you typed a message into the Bot Console and reads what you sent.',
    };
  }

  if (/^void\s+setup\s*\(/.test(primary)) {
    return {
      headline: 'Start-Up Routine',
      explanation: 'Everything inside setup() runs once right when you press Run Circuit.',
    };
  }

  if (/^void\s+loop\s*\(/.test(primary)) {
    return {
      headline: 'Forever Loop',
      explanation: 'Everything inside loop() repeats over and over again while your circuit stays powered on.',
    };
  }

  if (/^if\s*\(/.test(primary)) {
    return {
      headline: 'Make a Decision',
      explanation: 'Checks a true-or-false rule and only runs the steps inside when that rule is true.',
    };
  }

  if (/^(for|while)\s*\(/.test(primary)) {
    return {
      headline: 'Repeat Steps',
      explanation: 'Repeats the steps inside this block automatically until the counting rule finishes.',
    };
  }

  if (/^(const\s+)?(int|float|double|bool|String|long|unsigned)\s+/.test(primary)) {
    return {
      headline: 'Store a Value',
      explanation: 'Creates a named memory box so your Arduino can remember a pin number or sensor reading.',
    };
  }

  return {
    headline: 'Arduino Instruction',
    explanation: 'This C++ command tells your Arduino Uno microcontroller what step to run next.',
  };
}
