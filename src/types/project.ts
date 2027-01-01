import type { Timestamp } from 'firebase/firestore';

export type BoardType = 'arduino-uno';

export type PartType =
  | 'arduino-uno'
  | 'esp32-devkit'
  | 'breadboard'
  | 'led'
  | 'rgb-led'
  | 'resistor'
  | 'capacitor'
  | 'button'
  | 'slide-switch'
  | 'potentiometer'
  | 'battery-9v'
  | 'buzzer'
  | 'dc-motor'
  | 'relay'
  | 'hcsr04'
  | 'ir-sensor'
  | 'dht22'
  | 'pir'
  | 'mq2'
  | 'soil-moisture'
  | 'ldr'
  | 'flame-sensor'
  | 'mpu6050'
  | 'servo'
  | 'lcd16x2'
  | 'oled'
  | 'gsm-sim800l'
  | 'gps-neo6m'
  | 'hc05'
  | 'esp8266'
  | 'rfid-rc522'
  | 'multimeter'
  | 'power-supply'
  | 'logic-probe'
  | 'seven-seg'
  | 'keypad4x4'
  | 'shift-74hc595'
  | 'l298n'
  | 'stepper-28byj'
  | 'ds3231'
  | 'microsd';

export type LedColor = 'red' | 'green' | 'yellow' | 'blue';

export interface PartProps {
  ledColor?: LedColor;
  resistanceOhms?: number;
  capacitanceUf?: number;
  distanceCm?: number;
  potPercent?: number;
  servoAngle?: number;
  tempC?: number;
  humidityPct?: number;
  gasPpm?: number;
  moisturePct?: number;
  detected?: boolean;
  supplyVolts?: number;
  supplyOn?: boolean;
  lightPct?: number;
  pressedKey?: string;
}

export interface CircuitPart {
  id: string;
  type: PartType;
  x: number;
  y: number;
  rotation?: number;
  label: string;
  props?: PartProps;
}

export interface CircuitWire {
  id: string;
  fromPartId: string;
  fromPin: string;
  toPartId: string;
  toPin: string;
  color: string;
}

export interface PinTarget {
  partId: string;
  pinId: string;
  badge: string;
}

export interface ElectricalWarning {
  id: string;
  severity: 'error' | 'warning';
  code:
    | 'missing-ground'
    | 'led-no-resistor'
    | 'short-circuit'
    | 'button-short'
    | 'reversed-polarity';
  title: string;
  detail: string;
  partIds: string[];
  wireIds: string[];
  pinTargets: PinTarget[];
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL?: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface Project {
  id: string;
  ownerId: string;
  name: string;
  description: string;
  board: BoardType;
  code: string;
  circuitParts: CircuitPart[];
  circuitWires: CircuitWire[];
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export const DEFAULT_STARTER_SKETCH = `// ElectroLab 360 — Arduino Uno Starter Sketch
const int LED_PIN = 13;

void setup() {
  pinMode(LED_PIN, OUTPUT);
  Serial.begin(9600);
  Serial.println("ElectroLab 360 ready");
}

void loop() {
  digitalWrite(LED_PIN, HIGH);
  delay(500);
  digitalWrite(LED_PIN, LOW);
  delay(500);
}
`;
