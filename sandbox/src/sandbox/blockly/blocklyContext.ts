/**
 * Robosa 2D Arduino Sandbox — Circuit-Aware Blockly Context & Dynamic Dropdowns
 *
 * Bridges the live workbench `CircuitState` (placed parts + equipotential wire
 * netlist) into Blockly's dynamic dropdown generators and `ArduinoGenerator`
 * so blocks display real student part names and resolve actual wired Uno pins.
 */

import { resolveComponentWiredUnoPins } from '../componentCodeLibrary';
import type { ComponentType } from '../componentRegistry';
import { STUDENT_PART_PROFILES } from '../studentCopy';
import type { CircuitState, SandboxComponent, UnoPinId } from '../types';

let activeCircuitSnapshot: CircuitState | null = null;

export function setBlocklyCircuitContext(circuit: CircuitState | null): void {
  activeCircuitSnapshot = circuit;
}

export function getBlocklyCircuitContext(): CircuitState | null {
  return activeCircuitSnapshot;
}

export function unoPinToArduinoLiteral(pin: UnoPinId | undefined, fallback: string): string {
  if (!pin) return fallback;
  if (pin.startsWith('D')) return pin.slice(1);
  if (pin.startsWith('A')) return pin;
  return fallback;
}

export function getComponentDisplayName(comp: SandboxComponent): string {
  return comp.label?.trim() || STUDENT_PART_PROFILES[comp.type].friendlyName;
}

/**
 * Returns the placed `SandboxComponent` referenced by a Blockly dropdown target
 * (`"comp:<id>"`), or `null` if the target is a raw pin literal or removed part.
 */
export function getComponentFromTarget(targetValue: string): SandboxComponent | null {
  if (!targetValue.startsWith('comp:') || !activeCircuitSnapshot) return null;
  const id = targetValue.slice(5);
  return activeCircuitSnapshot.components.find((c) => c.id === id) ?? null;
}

/**
 * Resolves a component's wired Arduino Uno pin for a specific logical pin ID
 * (e.g. LED `'A'`, Buzzer `'1'`, Servo `'PWM'`), or returns a raw pin literal
 * if the student selected a pin directly.
 */
export function resolveTargetArduinoPin(
  targetValue: string,
  preferredPinKeys: readonly string[],
  fallbackPin: string
): string {
  if (!targetValue) return fallbackPin;
  if (!targetValue.startsWith('comp:')) {
    return targetValue;
  }
  const comp = getComponentFromTarget(targetValue);
  if (!comp || !activeCircuitSnapshot) return fallbackPin;
  const wired = resolveComponentWiredUnoPins(activeCircuitSnapshot, comp);
  for (const key of preferredPinKeys) {
    if (wired[key]) {
      return unoPinToArduinoLiteral(wired[key], fallbackPin);
    }
  }
  return fallbackPin;
}

/**
 * Resolves multiple named pins on a placed component (e.g. RGB LED `['R','G','B']`
 * or L293D `['EN12','IN1','IN2']`), falling back cleanly to sensible Uno pins.
 */
export function resolveMultiPinTarget(
  targetValue: string,
  pinSpecs: ReadonlyArray<{ pinId: string; fallback: string }>
): Record<string, string> {
  const result: Record<string, string> = {};
  const comp = getComponentFromTarget(targetValue);
  const wired =
    comp && activeCircuitSnapshot
      ? resolveComponentWiredUnoPins(activeCircuitSnapshot, comp)
      : {};
  for (const spec of pinSpecs) {
    result[spec.pinId] = unoPinToArduinoLiteral(wired[spec.pinId], spec.fallback);
  }
  return result;
}

export const RAW_DIGITAL_PIN_OPTIONS: ReadonlyArray<[string, string]> = [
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

export const RAW_PWM_PIN_OPTIONS: ReadonlyArray<[string, string]> = [
  ['Pin D11 (PWM)', '11'],
  ['Pin D10 (PWM)', '10'],
  ['Pin D9 (PWM)', '9'],
  ['Pin D6 (PWM)', '6'],
  ['Pin D5 (PWM)', '5'],
  ['Pin D3 (PWM)', '3'],
];

export const RAW_ANALOG_PIN_OPTIONS: ReadonlyArray<[string, string]> = [
  ['Pin A0', 'A0'],
  ['Pin A1', 'A1'],
  ['Pin A2', 'A2'],
  ['Pin A3', 'A3'],
  ['Pin A4', 'A4'],
  ['Pin A5', 'A5'],
];

/**
 * Builds Blockly dropdown options starting with any matching components placed
 * on the workbench mat (labeled with their live wired Uno pin!), followed by
 * raw pin fallbacks so students can code before or after wiring.
 */
export function buildComponentPinDropdownOptions(
  matchingTypes: readonly ComponentType[],
  signalPinKeys: readonly string[],
  rawFallbackOptions: ReadonlyArray<[string, string]>
): Array<[string, string]> {
  const options: Array<[string, string]> = [];
  const typeSet = new Set<string>(matchingTypes);

  if (activeCircuitSnapshot) {
    for (const comp of activeCircuitSnapshot.components) {
      if (!typeSet.has(comp.type)) continue;
      const wired = resolveComponentWiredUnoPins(activeCircuitSnapshot, comp);
      let foundUno: UnoPinId | undefined;
      for (const k of signalPinKeys) {
        if (wired[k]) {
          foundUno = wired[k];
          break;
        }
      }
      const name = getComponentDisplayName(comp);
      const label = foundUno ? `${name} (${foundUno})` : `${name} (unwired)`;
      options.push([label, `comp:${comp.id}`]);
    }
  }

  for (const [label, val] of rawFallbackOptions) {
    options.push([label, val]);
  }
  return options;
}

/**
 * Builds dropdown options for multi-pin parts (RGB LED, L293D, HC-SR04, LCD, etc.).
 */
export function buildMultiPinComponentOptions(
  matchingTypes: readonly ComponentType[],
  pinKeys: readonly string[],
  defaultFallbackLabel: string,
  defaultFallbackValue: string
): Array<[string, string]> {
  const options: Array<[string, string]> = [];
  const typeSet = new Set<string>(matchingTypes);

  if (activeCircuitSnapshot) {
    for (const comp of activeCircuitSnapshot.components) {
      if (!typeSet.has(comp.type)) continue;
      const wired = resolveComponentWiredUnoPins(activeCircuitSnapshot, comp);
      const foundPins = pinKeys
        .map((k) => wired[k])
        .filter((p): p is UnoPinId => Boolean(p));
      const name = getComponentDisplayName(comp);
      const suffix = foundPins.length > 0 ? foundPins.join('/') : 'unwired';
      options.push([`${name} (${suffix})`, `comp:${comp.id}`]);
    }
  }

  options.push([defaultFallbackLabel, defaultFallbackValue]);
  return options;
}
