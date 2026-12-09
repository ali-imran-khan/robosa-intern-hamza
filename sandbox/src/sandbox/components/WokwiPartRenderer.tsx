import React, { useEffect, useRef } from 'react';
import '@wokwi/elements';
import type {
  ArduinoUnoElement,
  BuzzerElement,
  DipSwitch8Element,
  GasSensorElement,
  IRRemoteElement,
  LCD1602Element,
  LEDElement,
  MembraneKeypadElement,
  PhotoresistorSensorElement,
  PotentiometerElement,
  PushbuttonElement,
  RGBLedElement,
  ResistorElement,
  ServoElement,
  SevenSegmentElement,
  SlideSwitchElement,
} from '@wokwi/elements';
import type { SandboxComponent } from '../types';
import { BreadboardSvg } from './BreadboardSvg';
import { Header8PinSvg, UsbStandardASvg } from './ConnectorSvgs';
import {
  CeramicCapacitorSvg,
  DiodeSvg,
  FuseSvg,
  InductorSvg,
  PolarizedCapacitorSvg,
  ZenerDiodeSvg,
} from './PassiveSvgs';
import {
  Battery9VSvg,
  BatteryAaSvg,
  BatteryCoin3VSvg,
  LemonBatterySvg,
  PotatoBatterySvg,
  SolarCellSvg,
} from './PowerSvgs';
import {
  BenchPowerSupplySvg,
  MultimeterSvg,
  OscilloscopeSvg,
} from './InstrumentSvgs';
import {
  BjtTransistorSvg,
  L293DSvg,
  RelaySpdtSvg,
  To220PackageSvg,
} from './PowerControlSvgs';
import {
  AmbientLightSensorSvg,
  FlexSensorSvg,
  ForceSensorSvg,
  LdrBareSvg,
  PhotodiodeSvg,
  SoilMoistureSvg,
} from './SensorSvgs';
import {
  DcMotorSvg,
  LightBulbSvg,
  VibrationMotorSvg,
} from './OutputSvgs';
import { LogicIcSvg } from './LogicIcSvg';
import {
  StudioBuzzerSvg,
  StudioDipSwitch8Svg,
  StudioLedSvg,
  StudioPotentiometerSvg,
  StudioPushbuttonSvg,
  StudioResistorSvg,
  StudioRgbLedSvg,
  StudioSlideSwitchSvg,
  StudioUnoBoardSvg,
} from './studioArt/StudioUnoAndCoreSvgs';
import {
  StudioGasSensorSvg,
  StudioIrReceiverSvg,
  StudioIrRemoteSvg,
  StudioKeypad4x4Svg,
  StudioLcd16x2Svg,
  StudioLdrModuleSvg,
  StudioMicroServoSvg,
  StudioPirSensorSvg,
  StudioSevenSegmentClockSvg,
  StudioSevenSegmentSvg,
  StudioTiltSensorSvg,
  StudioTmp36Svg,
  StudioUltrasonicSvg,
} from './studioArt/StudioSensorsDisplaysSvgs';
import { usePartArtStyle } from '../ui';

export interface LiveComponentRuntimeState {
  /** LED illumination (0 = off, >0 = lit with PWM brightness 0..1) */
  ledLit?: boolean;
  ledBrightness?: number;
  /** Over-current warning when LED current exceeds safe limit */
  overCurrent?: boolean;
  /** Buzzer active signal */
  buzzerActive?: boolean;
  /** Pushbutton visual depressed state */
  buttonPressed?: boolean;
  /** LDR sensor module power & digital threshold LEDs */
  ldrPowerLed?: boolean;
  ldrDigitalLed?: boolean;
  /** Live fuse melted state */
  fuseBlown?: boolean;
  /** Reverse polarity warning on polarized electrolytic capacitors */
  reversePolarity?: boolean;
  /** Digital Multimeter LCD display string & continuity tone flag */
  meterDisplay?: string;
  continuityBeep?: boolean;
  /** Bench Power Supply live output voltage, current, and CV/CC/OFF mode */
  psuVoltageV?: number;
  psuCurrentA?: number;
  psuMode?: 'CV' | 'CC' | 'OFF';
  /** Mini Oscilloscope rolling waveform voltage samples */
  scopeSamples?: readonly number[];
  /** SPDT Power Relay energized coil state */
  relayEnergized?: boolean;
  /** Gas sensor module indicator LEDs */
  gasPowerLed?: boolean;
  gasDigitalLed?: boolean;
  /** RGB LED channel brightnesses (0..1) */
  rgbRed?: number;
  rgbGreen?: number;
  rgbBlue?: number;
  /** Incandescent light bulb filament brightness (0..1) */
  bulbBrightness?: number;
  /** Coin vibration motor state */
  motorVibrating?: boolean;
  /** DC motor live RPM & animation rotor angle */
  motorRpm?: number;
  motorAngleDeg?: number;
  /** Micro Servo live shaft angle (0..180 deg) */
  servoAngle?: number;
  /** 1-digit or 4-digit 7-segment display values */
  sevenSegValues?: readonly number[];
  colonValue?: boolean;
  /** LCD 16x2 character display state */
  lcdText?: string;
  lcdBacklight?: boolean;
  lcdCursor?: boolean;
  lcdBlink?: boolean;
  lcdCursorX?: number;
  lcdCursorY?: number;
}

export interface SandboxUnoBoardProps {
  ledPower?: boolean;
  led13?: boolean;
  ledTX?: boolean;
  ledRX?: boolean;
}

export const SandboxUnoBoard: React.FC<SandboxUnoBoardProps> = ({
  ledPower = false,
  led13 = false,
  ledTX = false,
  ledRX = false,
}) => {
  const { artStyle } = usePartArtStyle();
  const unoRef = useRef<ArduinoUnoElement | null>(null);

  useEffect(() => {
    if (artStyle !== 'realistic') return;
    const el = unoRef.current;
    if (!el) return;
    el.ledPower = ledPower;
    el.led13 = led13;
    el.ledTX = ledTX;
    el.ledRX = ledRX;
  }, [artStyle, ledPower, led13, ledTX, ledRX]);

  if (artStyle === 'studio') {
    return (
      <StudioUnoBoardSvg
        ledPower={ledPower}
        led13={led13}
        ledTX={ledTX}
        ledRX={ledRX}
      />
    );
  }

  return <wokwi-arduino-uno ref={unoRef} />;
};

export interface WokwiPartRendererProps {
  component: SandboxComponent;
  runtimeState?: LiveComponentRuntimeState;
  interactiveControls?: boolean;
  onButtonPress?: (componentId: string) => void;
  onButtonRelease?: (componentId: string) => void;
  onPotentiometerInput?: (componentId: string, value: number) => void;
  onSlideSwitchChange?: (componentId: string, position: 'left' | 'right') => void;
  onDipSwitchChange?: (
    componentId: string,
    states: [boolean, boolean, boolean, boolean, boolean, boolean, boolean, boolean]
  ) => void;
  onKeypadPress?: (componentId: string, row: number, column: number) => void;
  onKeypadRelease?: (componentId: string, row: number, column: number) => void;
  onIrRemotePress?: (componentId: string, key: string, irCode: number) => void;
  onIrRemoteRelease?: (componentId: string) => void;
}

export const WokwiPartRenderer: React.FC<WokwiPartRendererProps> = ({
  component,
  runtimeState,
  interactiveControls = false,
  onButtonPress,
  onButtonRelease,
  onPotentiometerInput,
  onSlideSwitchChange,
  onDipSwitchChange,
  onKeypadPress,
  onKeypadRelease,
  onIrRemotePress,
  onIrRemoteRelease,
}) => {
  const { artStyle } = usePartArtStyle();
  const isStudio = artStyle === 'studio';

  const resistorRef = useRef<ResistorElement | null>(null);
  const slideSwitchRef = useRef<SlideSwitchElement | null>(null);
  const dipSwitchRef = useRef<DipSwitch8Element | null>(null);
  const ledRef = useRef<LEDElement | null>(null);
  const btnRef = useRef<PushbuttonElement | null>(null);
  const potRef = useRef<PotentiometerElement | null>(null);
  const ldrRef = useRef<PhotoresistorSensorElement | null>(null);
  const buzzerRef = useRef<BuzzerElement | null>(null);
  const gasRef = useRef<GasSensorElement | null>(null);
  const keypadRef = useRef<MembraneKeypadElement | null>(null);
  const rgbRef = useRef<RGBLedElement | null>(null);
  const servoRef = useRef<ServoElement | null>(null);
  const irRemoteRef = useRef<IRRemoteElement | null>(null);
  const sevenSegRef = useRef<SevenSegmentElement | null>(null);
  const lcdRef = useRef<LCD1602Element | null>(null);

  const onPressCbRef = useRef(onButtonPress);
  const onReleaseCbRef = useRef(onButtonRelease);
  const onPotCbRef = useRef(onPotentiometerInput);
  const onSlideSwitchCbRef = useRef(onSlideSwitchChange);
  const onDipSwitchCbRef = useRef(onDipSwitchChange);
  const onKeypadPressCbRef = useRef(onKeypadPress);
  const onKeypadReleaseCbRef = useRef(onKeypadRelease);
  const onIrPressCbRef = useRef(onIrRemotePress);
  const onIrReleaseCbRef = useRef(onIrRemoteRelease);

  useEffect(() => {
    onPressCbRef.current = onButtonPress;
    onReleaseCbRef.current = onButtonRelease;
    onPotCbRef.current = onPotentiometerInput;
    onSlideSwitchCbRef.current = onSlideSwitchChange;
    onDipSwitchCbRef.current = onDipSwitchChange;
    onKeypadPressCbRef.current = onKeypadPress;
    onKeypadReleaseCbRef.current = onKeypadRelease;
    onIrPressCbRef.current = onIrRemotePress;
    onIrReleaseCbRef.current = onIrRemoteRelease;
  }, [
    onButtonPress,
    onButtonRelease,
    onPotentiometerInput,
    onSlideSwitchChange,
    onDipSwitchChange,
    onKeypadPress,
    onKeypadRelease,
    onIrRemotePress,
    onIrRemoteRelease,
  ]);

  // Sync RGB LED live intensities
  useEffect(() => {
    if (isStudio || component.type !== 'rgb-led' || !rgbRef.current) return;
    rgbRef.current.ledRed = runtimeState?.rgbRed ?? 0;
    rgbRef.current.ledGreen = runtimeState?.rgbGreen ?? 0;
    rgbRef.current.ledBlue = runtimeState?.rgbBlue ?? 0;
  }, [isStudio, component.type, runtimeState?.rgbRed, runtimeState?.rgbGreen, runtimeState?.rgbBlue]);

  // Sync Micro Servo shaft angle
  useEffect(() => {
    if (isStudio || component.type !== 'micro-servo' || !servoRef.current) return;
    servoRef.current.angle = runtimeState?.servoAngle ?? component.props.angle;
  }, [isStudio, component, runtimeState?.servoAngle]);

  // Sync IR Remote button press/release broadcasts
  useEffect(() => {
    if (isStudio || component.type !== 'ir-remote' || !irRemoteRef.current) return;
    const el = irRemoteRef.current;
    const handlePress = (evt: Event) => {
      const detail = (evt as CustomEvent<{ key: string; irCode: number }>).detail;
      if (detail) {
        onIrPressCbRef.current?.(component.id, detail.key, detail.irCode);
      }
    };
    const handleRelease = () => {
      onIrReleaseCbRef.current?.(component.id);
    };
    el.addEventListener('button-press', handlePress);
    el.addEventListener('button-release', handleRelease);
    return () => {
      el.removeEventListener('button-press', handlePress);
      el.removeEventListener('button-release', handleRelease);
    };
  }, [isStudio, component.id, component.type]);

  // Sync 7-Segment & 4-Digit Clock Display segments
  useEffect(() => {
    if (
      isStudio ||
      (component.type !== 'seven-segment' && component.type !== 'seven-segment-clock') ||
      !sevenSegRef.current
    ) {
      return;
    }
    const el = sevenSegRef.current;
    el.color = component.props.color;
    const count = component.type === 'seven-segment-clock' ? 32 : 8;
    el.values = runtimeState?.sevenSegValues
      ? [...runtimeState.sevenSegValues]
      : new Array<number>(count).fill(0);
    if (component.type === 'seven-segment-clock') {
      el.colonValue = Boolean(runtimeState?.colonValue);
    }
  }, [isStudio, component, runtimeState?.sevenSegValues, runtimeState?.colonValue]);

  // Sync LCD 16x2 text, backlight, and cursor
  useEffect(() => {
    if (isStudio || component.type !== 'lcd-16x2' || !lcdRef.current) return;
    const el = lcdRef.current;
    el.pins = component.props.pinMode;
    el.background = component.props.background;
    el.backlight = runtimeState?.lcdBacklight ?? true;
    el.text = runtimeState?.lcdText ?? ' '.repeat(32);
    el.cursor = Boolean(runtimeState?.lcdCursor);
    el.blink = Boolean(runtimeState?.lcdBlink);
    el.cursorX = runtimeState?.lcdCursorX ?? 0;
    el.cursorY = runtimeState?.lcdCursorY ?? 0;
  }, [
    isStudio,
    component,
    runtimeState?.lcdText,
    runtimeState?.lcdBacklight,
    runtimeState?.lcdCursor,
    runtimeState?.lcdBlink,
    runtimeState?.lcdCursorX,
    runtimeState?.lcdCursorY,
  ]);

  // Sync Gas sensor LEDs
  useEffect(() => {
    if (isStudio || component.type !== 'gas-sensor' || !gasRef.current) return;
    gasRef.current.ledPower = Boolean(runtimeState?.gasPowerLed);
    gasRef.current.ledD0 = Boolean(runtimeState?.gasDigitalLed);
  }, [isStudio, component.type, runtimeState?.gasPowerLed, runtimeState?.gasDigitalLed]);

  // Sync 4x4 Membrane Keypad interactive key press/release events
  useEffect(() => {
    if (isStudio || component.type !== 'keypad-4x4' || !keypadRef.current) return;
    const el = keypadRef.current;
    const handleKeyDown = (evt: Event) => {
      const detail = (evt as CustomEvent<{ row: number; column: number }>).detail;
      if (detail && typeof detail.row === 'number' && typeof detail.column === 'number') {
        onKeypadPressCbRef.current?.(component.id, detail.row, detail.column);
      }
    };
    const handleKeyUp = (evt: Event) => {
      const detail = (evt as CustomEvent<{ row: number; column: number }>).detail;
      if (detail && typeof detail.row === 'number' && typeof detail.column === 'number') {
        onKeypadReleaseCbRef.current?.(component.id, detail.row, detail.column);
      }
    };
    el.addEventListener('button-press', handleKeyDown);
    el.addEventListener('button-release', handleKeyUp);
    return () => {
      el.removeEventListener('button-press', handleKeyDown);
      el.removeEventListener('button-release', handleKeyUp);
    };
  }, [isStudio, component.id, component.type]);

  // Sync DIP Switch 8 values & toggle listener
  useEffect(() => {
    if (isStudio || component.type !== 'dip-switch-8' || !dipSwitchRef.current) return;
    dipSwitchRef.current.values = component.props.states.map((s) => (s ? 1 : 0));
  }, [isStudio, component]);

  useEffect(() => {
    if (isStudio || component.type !== 'dip-switch-8' || !dipSwitchRef.current) return;
    const el = dipSwitchRef.current;
    const handleChange = () => {
      const next = Array.from({ length: 8 }, (_, idx) => Boolean(el.values?.[idx])) as [
        boolean,
        boolean,
        boolean,
        boolean,
        boolean,
        boolean,
        boolean,
        boolean,
      ];
      onDipSwitchCbRef.current?.(component.id, next);
    };
    el.addEventListener('switch-change', handleChange);
    return () => el.removeEventListener('switch-change', handleChange);
  }, [isStudio, component.id, component.type]);

  // Sync Resistor ohm bands
  useEffect(() => {
    if (isStudio || component.type !== 'resistor' || !resistorRef.current) return;
    resistorRef.current.value = String(component.props.ohms);
  }, [isStudio, component]);

  // Sync Slide Switch position & click input listener
  useEffect(() => {
    if (isStudio || component.type !== 'slide-switch' || !slideSwitchRef.current) return;
    slideSwitchRef.current.value = component.props.position === 'right' ? 1 : 0;
  }, [isStudio, component]);

  useEffect(() => {
    if (isStudio || component.type !== 'slide-switch' || !slideSwitchRef.current) return;
    const el = slideSwitchRef.current;
    const handleInput = () => {
      onSlideSwitchCbRef.current?.(component.id, el.value ? 'right' : 'left');
    };
    el.addEventListener('input', handleInput);
    return () => el.removeEventListener('input', handleInput);
  }, [isStudio, component.id, component.type]);

  // Sync LED properties
  useEffect(() => {
    if (isStudio || component.type !== 'led' || !ledRef.current) return;
    const el = ledRef.current;
    el.color = component.props.color;
    const isLit = Boolean(runtimeState?.ledLit);
    const brightness = runtimeState?.ledBrightness ?? (isLit ? 1 : 0);
    el.value = isLit && brightness > 0.005;
    el.brightness = el.value ? Math.min(1, Math.max(0.1, brightness)) : 0;
  }, [isStudio, component, runtimeState?.ledLit, runtimeState?.ledBrightness]);

  // Sync Pushbutton properties & custom press/release listeners
  useEffect(() => {
    if (isStudio || component.type !== 'pushbutton' || !btnRef.current) return;
    const el = btnRef.current;
    el.color = component.props.color;
    if (runtimeState?.buttonPressed !== undefined) {
      el.pressed = runtimeState.buttonPressed;
    }
  }, [isStudio, component, runtimeState?.buttonPressed]);

  useEffect(() => {
    if (isStudio || component.type !== 'pushbutton' || !btnRef.current) return;
    const el = btnRef.current;
    const handlePress = () => onPressCbRef.current?.(component.id);
    const handleRelease = () => onReleaseCbRef.current?.(component.id);
    el.addEventListener('button-press', handlePress);
    el.addEventListener('button-release', handleRelease);
    return () => {
      el.removeEventListener('button-press', handlePress);
      el.removeEventListener('button-release', handleRelease);
    };
  }, [isStudio, component.id, component.type]);

  // Sync Potentiometer value & interactive rotary knob listener
  useEffect(() => {
    if (isStudio || component.type !== 'potentiometer' || !potRef.current) return;
    const el = potRef.current;
    el.min = 0;
    el.max = 1023;
    el.step = 1;
    el.value = component.props.value;
  }, [isStudio, component]);

  useEffect(() => {
    if (isStudio || component.type !== 'potentiometer' || !potRef.current) return;
    const el = potRef.current;
    const handleInput = () => {
      if (typeof el.value === 'number' && Number.isFinite(el.value)) {
        onPotCbRef.current?.(component.id, Math.round(el.value));
      }
    };
    el.addEventListener('input', handleInput);
    return () => el.removeEventListener('input', handleInput);
  }, [isStudio, component.id, component.type]);

  // Sync Photoresistor module LEDs
  useEffect(() => {
    if (isStudio || component.type !== 'ldr' || !ldrRef.current) return;
    ldrRef.current.ledPower = Boolean(runtimeState?.ldrPowerLed);
    ldrRef.current.ledDO = Boolean(runtimeState?.ldrDigitalLed);
  }, [isStudio, component.type, runtimeState?.ldrPowerLed, runtimeState?.ldrDigitalLed]);

  // Sync Buzzer signal
  useEffect(() => {
    if (isStudio || component.type !== 'buzzer' || !buzzerRef.current) return;
    buzzerRef.current.hasSignal = Boolean(runtimeState?.buzzerActive);
  }, [isStudio, component.type, runtimeState?.buzzerActive]);

  const wrapperStyle: React.CSSProperties = {
    pointerEvents: interactiveControls ? 'auto' : 'none',
    position: 'relative',
  };

  switch (component.type) {
    case 'resistor':
      return (
        <div style={wrapperStyle}>
          {isStudio ? (
            <StudioResistorSvg ohms={component.props.ohms} />
          ) : (
            <wokwi-resistor ref={resistorRef} value={String(component.props.ohms)} />
          )}
        </div>
      );

    case 'capacitor':
      return (
        <div style={wrapperStyle}>
          <CeramicCapacitorSvg capacitanceUf={component.props.capacitanceUf} />
        </div>
      );

    case 'polarized-capacitor':
      return (
        <div style={wrapperStyle}>
          <PolarizedCapacitorSvg
            capacitanceUf={component.props.capacitanceUf}
            reversePolarity={Boolean(runtimeState?.reversePolarity)}
          />
        </div>
      );

    case 'diode':
      return (
        <div style={wrapperStyle}>
          <DiodeSvg />
        </div>
      );

    case 'zener-diode':
      return (
        <div style={wrapperStyle}>
          <ZenerDiodeSvg zenerVoltageV={component.props.zenerVoltageV} />
        </div>
      );

    case 'inductor':
      return (
        <div style={wrapperStyle}>
          <InductorSvg inductanceMh={component.props.inductanceMh} />
        </div>
      );

    case 'slide-switch':
      return (
        <div style={wrapperStyle}>
          {isStudio ? (
            <StudioSlideSwitchSvg
              position={component.props.position}
              interactive={interactiveControls}
              onToggle={() =>
                onSlideSwitchCbRef.current?.(
                  component.id,
                  component.props.position === 'right' ? 'left' : 'right'
                )
              }
            />
          ) : (
            <wokwi-slide-switch
              ref={slideSwitchRef}
              value={component.props.position === 'right' ? 1 : 0}
            />
          )}
        </div>
      );

    case 'dip-switch-8':
      return (
        <div style={wrapperStyle}>
          {isStudio ? (
            <StudioDipSwitch8Svg
              states={component.props.states}
              interactive={interactiveControls}
              onToggleIndex={(idx) => {
                const next = [...component.props.states] as [
                  boolean,
                  boolean,
                  boolean,
                  boolean,
                  boolean,
                  boolean,
                  boolean,
                  boolean,
                ];
                next[idx] = !next[idx];
                onDipSwitchCbRef.current?.(component.id, next);
              }}
            />
          ) : (
            <wokwi-dip-switch-8
              ref={dipSwitchRef}
              values={component.props.states.map((s) => (s ? 1 : 0))}
            />
          )}
        </div>
      );

    case 'fuse':
      return (
        <div style={wrapperStyle}>
          <FuseSvg
            ratingMa={component.props.ratingMa}
            blown={Boolean(component.props.blown || runtimeState?.fuseBlown)}
          />
        </div>
      );

    case 'led':
      return (
        <div style={wrapperStyle}>
          {isStudio ? (
            <StudioLedSvg
              color={component.props.color}
              lit={Boolean(runtimeState?.ledLit)}
              brightness={runtimeState?.ledBrightness ?? (runtimeState?.ledLit ? 1 : 0)}
            />
          ) : (
            <wokwi-led ref={ledRef} color={component.props.color} />
          )}
        </div>
      );

    case 'pushbutton':
      return (
        <div style={wrapperStyle}>
          {isStudio ? (
            <StudioPushbuttonSvg
              color={component.props.color}
              pressed={Boolean(runtimeState?.buttonPressed)}
              interactive={interactiveControls}
              onPress={() => onPressCbRef.current?.(component.id)}
              onRelease={() => onReleaseCbRef.current?.(component.id)}
            />
          ) : (
            <wokwi-pushbutton ref={btnRef} color={component.props.color} />
          )}
        </div>
      );

    case 'potentiometer':
      return (
        <div style={wrapperStyle}>
          {isStudio ? (
            <StudioPotentiometerSvg
              value={component.props.value}
              interactive={interactiveControls}
              onChangeValue={(v) => onPotCbRef.current?.(component.id, v)}
            />
          ) : (
            <wokwi-potentiometer
              ref={potRef}
              min={0}
              max={1023}
              value={component.props.value}
            />
          )}
        </div>
      );

    case 'ldr':
      return (
        <div style={wrapperStyle}>
          {isStudio ? (
            <StudioLdrModuleSvg
              powerLed={Boolean(runtimeState?.ldrPowerLed)}
              doLed={Boolean(runtimeState?.ldrDigitalLed)}
            />
          ) : (
            <wokwi-photoresistor-sensor ref={ldrRef} />
          )}
        </div>
      );

    case 'tmp36':
      return (
        <div style={wrapperStyle}>
          {isStudio ? (
            <StudioTmp36Svg />
          ) : (
            <>
              <wokwi-ntc-temperature-sensor />
              <span
                style={{
                  position: 'absolute',
                  left: '50px',
                  top: '24px',
                  backgroundColor: '#0B0F17',
                  border: '1px solid #06B6D4',
                  borderRadius: '3px',
                  padding: '1px 5px',
                  fontSize: '9px',
                  fontFamily: 'var(--font-mono)',
                  fontWeight: 800,
                  color: '#06B6D4',
                  pointerEvents: 'none',
                }}
              >
                TMP36
              </span>
            </>
          )}
        </div>
      );

    case 'hcsr04':
      return (
        <div style={wrapperStyle}>
          {isStudio ? <StudioUltrasonicSvg /> : <wokwi-hc-sr04 />}
        </div>
      );

    case 'buzzer':
      return (
        <div style={wrapperStyle}>
          {isStudio ? (
            <StudioBuzzerSvg active={Boolean(runtimeState?.buzzerActive)} />
          ) : (
            <wokwi-buzzer ref={buzzerRef} />
          )}
        </div>
      );

    case 'breadboard-full':
    case 'breadboard-half':
    case 'breadboard-mini':
      return (
        <div style={wrapperStyle}>
          <BreadboardSvg type={component.type} />
        </div>
      );

    case 'header-8pin':
      return (
        <div style={wrapperStyle}>
          <Header8PinSvg />
        </div>
      );

    case 'usb-standard-a':
      return (
        <div style={wrapperStyle}>
          <UsbStandardASvg />
        </div>
      );

    case 'battery-9v':
      return (
        <div style={wrapperStyle}>
          <Battery9VSvg />
        </div>
      );

    case 'battery-aa':
      return (
        <div style={wrapperStyle}>
          <BatteryAaSvg cellCount={component.props.cellCount} />
        </div>
      );

    case 'battery-coin-3v':
      return (
        <div style={wrapperStyle}>
          <BatteryCoin3VSvg />
        </div>
      );

    case 'solar-cell':
      return (
        <div style={wrapperStyle}>
          <SolarCellSvg sunlightPct={component.props.sunlightPct} />
        </div>
      );

    case 'battery-potato':
      return (
        <div style={wrapperStyle}>
          <PotatoBatterySvg />
        </div>
      );

    case 'battery-lemon':
      return (
        <div style={wrapperStyle}>
          <LemonBatterySvg />
        </div>
      );

    case 'multimeter':
      return (
        <div style={wrapperStyle}>
          <MultimeterSvg
            mode={component.props.mode}
            displayText={runtimeState?.meterDisplay}
            continuityBeep={Boolean(runtimeState?.continuityBeep)}
          />
        </div>
      );

    case 'bench-power-supply':
      return (
        <div style={wrapperStyle}>
          <BenchPowerSupplySvg
            setVoltageV={component.props.voltageV}
            liveVoltageV={runtimeState?.psuVoltageV}
            liveCurrentA={runtimeState?.psuCurrentA}
            psuMode={runtimeState?.psuMode}
            outputEnabled={component.props.outputEnabled}
          />
        </div>
      );

    case 'oscilloscope':
      return (
        <div style={wrapperStyle}>
          <OscilloscopeSvg
            samples={runtimeState?.scopeSamples}
            voltsPerDiv={component.props.voltsPerDiv}
            timebaseMsPerDiv={component.props.timebaseMsPerDiv}
          />
        </div>
      );

    case 'npn-transistor':
      return (
        <div style={wrapperStyle}>
          <BjtTransistorSvg polarity="NPN" />
        </div>
      );

    case 'pnp-transistor':
      return (
        <div style={wrapperStyle}>
          <BjtTransistorSvg polarity="PNP" />
        </div>
      );

    case 'nmos-transistor':
      return (
        <div style={wrapperStyle}>
          <To220PackageSvg
            partCode="IRLZ44"
            accentColor="#BEFF0A"
            pinLabels={['G', 'D', 'S']}
          />
        </div>
      );

    case 'relay-spdt':
      return (
        <div style={wrapperStyle}>
          <RelaySpdtSvg
            coilVoltageV={component.props.coilVoltageV}
            energized={Boolean(runtimeState?.relayEnergized)}
          />
        </div>
      );

    case 'regulator-5v':
      return (
        <div style={wrapperStyle}>
          <To220PackageSvg
            partCode="LM7805"
            accentColor="#1AD1A5"
            pinLabels={['IN', 'GND', 'OUT']}
          />
        </div>
      );

    case 'regulator-3v3':
      return (
        <div style={wrapperStyle}>
          <To220PackageSvg
            partCode="LD1117"
            accentColor="#38BDF8"
            pinLabels={['GND', 'OUT', 'IN']}
          />
        </div>
      );

    case 'l293d':
      return (
        <div style={wrapperStyle}>
          <L293DSvg />
        </div>
      );

    case 'ldr-bare':
      return (
        <div style={wrapperStyle}>
          <LdrBareSvg lightPct={component.props.lightPct} />
        </div>
      );

    case 'photodiode':
      return (
        <div style={wrapperStyle}>
          <PhotodiodeSvg lightPct={component.props.lightPct} />
        </div>
      );

    case 'ambient-light-sensor':
      return (
        <div style={wrapperStyle}>
          <AmbientLightSensorSvg lightPct={component.props.lightPct} />
        </div>
      );

    case 'flex-sensor':
      return (
        <div style={wrapperStyle}>
          <FlexSensorSvg bendDeg={component.props.bendDeg} />
        </div>
      );

    case 'force-sensor':
      return (
        <div style={wrapperStyle}>
          <ForceSensorSvg forceN={component.props.forceN} />
        </div>
      );

    case 'ir-sensor':
      return (
        <div style={wrapperStyle}>
          {isStudio ? <StudioIrReceiverSvg /> : <wokwi-ir-receiver />}
        </div>
      );

    case 'pir-sensor':
      return (
        <div style={wrapperStyle}>
          {isStudio ? <StudioPirSensorSvg /> : <wokwi-pir-motion-sensor />}
        </div>
      );

    case 'soil-moisture':
      return (
        <div style={wrapperStyle}>
          <SoilMoistureSvg moisturePct={component.props.moisturePct} />
        </div>
      );

    case 'gas-sensor':
      return (
        <div style={wrapperStyle}>
          {isStudio ? (
            <StudioGasSensorSvg
              powerLed={Boolean(runtimeState?.gasPowerLed)}
              doLed={Boolean(runtimeState?.gasDigitalLed)}
            />
          ) : (
            <wokwi-gas-sensor ref={gasRef} />
          )}
        </div>
      );

    case 'tilt-sensor':
      return (
        <div style={wrapperStyle}>
          {isStudio ? <StudioTiltSensorSvg /> : <wokwi-tilt-switch />}
        </div>
      );

    case 'keypad-4x4':
      return (
        <div style={wrapperStyle}>
          {isStudio ? (
            <StudioKeypad4x4Svg
              interactive={interactiveControls}
              onPress={(r, c) => onKeypadPressCbRef.current?.(component.id, r, c)}
              onRelease={(r, c) => onKeypadReleaseCbRef.current?.(component.id, r, c)}
            />
          ) : (
            <wokwi-membrane-keypad ref={keypadRef} columns="4" connector />
          )}
        </div>
      );

    case 'rgb-led':
      return (
        <div style={wrapperStyle}>
          {isStudio ? (
            <StudioRgbLedSvg
              red={runtimeState?.rgbRed ?? 0}
              green={runtimeState?.rgbGreen ?? 0}
              blue={runtimeState?.rgbBlue ?? 0}
            />
          ) : (
            <wokwi-rgb-led ref={rgbRef} />
          )}
        </div>
      );

    case 'light-bulb':
      return (
        <div style={wrapperStyle}>
          <LightBulbSvg brightness={runtimeState?.bulbBrightness ?? 0} />
        </div>
      );

    case 'vibration-motor':
      return (
        <div style={wrapperStyle}>
          <VibrationMotorSvg vibrating={Boolean(runtimeState?.motorVibrating)} />
        </div>
      );

    case 'dc-motor':
      return (
        <div style={wrapperStyle}>
          <DcMotorSvg
            rpm={runtimeState?.motorRpm ?? 0}
            angleDeg={runtimeState?.motorAngleDeg ?? 0}
          />
        </div>
      );

    case 'micro-servo':
      return (
        <div style={wrapperStyle}>
          {isStudio ? (
            <StudioMicroServoSvg
              angle={runtimeState?.servoAngle ?? component.props.angle}
            />
          ) : (
            <wokwi-servo
              ref={servoRef}
              angle={runtimeState?.servoAngle ?? component.props.angle}
            />
          )}
        </div>
      );

    case 'ir-remote':
      return (
        <div style={wrapperStyle}>
          {isStudio ? (
            <StudioIrRemoteSvg
              interactive={interactiveControls}
              onPress={(key, code) => onIrPressCbRef.current?.(component.id, key, code)}
              onRelease={() => onIrReleaseCbRef.current?.(component.id)}
            />
          ) : (
            <wokwi-ir-remote ref={irRemoteRef} />
          )}
        </div>
      );

    case 'seven-segment':
      return (
        <div style={wrapperStyle}>
          {isStudio ? (
            <StudioSevenSegmentSvg
              color={component.props.color}
              values={runtimeState?.sevenSegValues ?? [0, 0, 0, 0, 0, 0, 0, 0]}
            />
          ) : (
            <wokwi-7segment
              ref={sevenSegRef}
              digits={1}
              color={component.props.color}
              pins="top"
            />
          )}
        </div>
      );

    case 'seven-segment-clock':
      if (isStudio) {
        return (
          <div style={wrapperStyle}>
            <StudioSevenSegmentClockSvg
              color={component.props.color}
              pinMode={component.props.pinMode}
              values={runtimeState?.sevenSegValues ?? new Array<number>(32).fill(0)}
              colon={Boolean(runtimeState?.colonValue)}
            />
          </div>
        );
      }
      return (
        <div
          style={{
            ...wrapperStyle,
            display: 'flex',
            alignItems: 'center',
            width: '212px',
            height: '83px',
          }}
        >
          {/* Left-edge 4-pin TM1637 Backpack Header */}
          <svg
            width={22}
            height={83}
            viewBox="0 0 22 83"
            style={{
              display: 'block',
              flexShrink: 0,
              opacity: component.props.pinMode === 'tm1637' ? 1 : 0.18,
            }}
          >
            <rect x={2} y={14} width={20} height={50} rx={2.5} fill="#14382A" stroke="#1AD1A5" strokeWidth={1} />
            {[
              { y: 24, label: 'CLK' },
              { y: 34, label: 'DIO' },
              { y: 44, label: 'VCC' },
              { y: 54, label: 'GND' },
            ].map((p) => (
              <g key={p.label}>
                <line x1={0} y1={p.y} x2={7} y2={p.y} stroke="#CBD5E1" strokeWidth={1.8} />
                <text x={8.5} y={p.y + 2} fontSize="4.6" fontWeight="800" fill="#E2E8F0" fontFamily="monospace">
                  {p.label}
                </text>
              </g>
            ))}
          </svg>
          <wokwi-7segment
            ref={sevenSegRef}
            digits={4}
            colon
            color={component.props.color}
            pins={component.props.pinMode === 'parallel' ? 'top' : 'none'}
          />
        </div>
      );

    case 'lcd-16x2':
      return (
        <div style={wrapperStyle}>
          {isStudio ? (
            <StudioLcd16x2Svg
              pinMode={component.props.pinMode}
              background={component.props.background}
              backlight={runtimeState?.lcdBacklight ?? true}
              text={runtimeState?.lcdText ?? ' '.repeat(32)}
            />
          ) : (
            <wokwi-lcd1602
              ref={lcdRef}
              pins={component.props.pinMode}
              background={component.props.background}
            />
          )}
        </div>
      );

    case 'ic-triple-3in':
    case 'ic-dual-4in':
      return (
        <div style={wrapperStyle}>
          <LogicIcSvg type={component.type} gateOp={component.props.gateOp} />
        </div>
      );

    case 'ic-74hc00':
    case 'ic-74hc08':
    case 'ic-74hc32':
    case 'ic-74hc02':
    case 'ic-74hc86':
    case 'ic-74hc04':
    case 'ic-4bit-latch':
    case 'ic-binary-counter':
    case 'ic-4bit-adder':
    case 'ic-shift-register':
    case 'ic-7seg-decoder':
    case 'ic-dual-jk-ff':
    case 'ic-dual-d-ff':
      return (
        <div style={wrapperStyle}>
          <LogicIcSvg type={component.type} />
        </div>
      );
  }
};
