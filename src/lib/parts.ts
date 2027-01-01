import type { CircuitPart, CircuitWire, LedColor, PartType } from '../types/project';

export interface PinDef {
  id: string;
  label: string;
  x: number;
  y: number;
  side: 'top' | 'bottom' | 'left' | 'right';
  kind: 'power' | 'ground' | 'digital' | 'analog' | 'passive';
}

export type PartCategory =
  | 'Boards'
  | 'Instruments'
  | 'Outputs'
  | 'Inputs & Passives'
  | 'Sensors'
  | 'Comms & IoT';

export interface PartDefinition {
  type: PartType;
  category: PartCategory;
  name: string;
  shortDesc: string;
  prefix: string;
  width: number;
  height: number;
  pins: PinDef[];
  defaultProps?: CircuitPart['props'];
}

export const WIRE_COLORS = [
  { label: 'Red', value: '#dc2626' },
  { label: 'Black', value: '#1e293b' },
  { label: 'Blue', value: '#0284c7' },
  { label: 'Green', value: '#16a34a' },
  { label: 'Amber', value: '#d97706' },
  { label: 'Violet', value: '#7c3aed' },
] as const;

export const RESISTOR_VALUES = [
  { label: '220 Ω', ohms: 220 },
  { label: '330 Ω', ohms: 330 },
  { label: '1 kΩ', ohms: 1000 },
  { label: '4.7 kΩ', ohms: 4700 },
  { label: '10 kΩ', ohms: 10000 },
] as const;

export const CAPACITOR_VALUES = [
  { label: '10 µF', uf: 10 },
  { label: '100 µF', uf: 100 },
  { label: '470 µF', uf: 470 },
  { label: '1000 µF', uf: 1000 },
] as const;

export const LED_COLORS: { label: string; value: LedColor; hex: string; glow: string }[] = [
  { label: 'Red', value: 'red', hex: '#ef4444', glow: '#fecaca' },
  { label: 'Green', value: 'green', hex: '#22c55e', glow: '#bbf7d0' },
  { label: 'Yellow', value: 'yellow', hex: '#eab308', glow: '#fef08a' },
  { label: 'Blue', value: 'blue', hex: '#3b82f6', glow: '#bfdbfe' },
];

const UNO_TOP_PINS: PinDef[] = [
  { id: 'D13', label: '13', x: 104, y: 12, side: 'top', kind: 'digital' },
  { id: 'D12', label: '12', x: 118, y: 12, side: 'top', kind: 'digital' },
  { id: 'D11', label: '11', x: 132, y: 12, side: 'top', kind: 'digital' },
  { id: 'D10', label: '10', x: 146, y: 12, side: 'top', kind: 'digital' },
  { id: 'D9', label: '9', x: 160, y: 12, side: 'top', kind: 'digital' },
  { id: 'D8', label: '8', x: 174, y: 12, side: 'top', kind: 'digital' },
  { id: 'D7', label: '7', x: 194, y: 12, side: 'top', kind: 'digital' },
  { id: 'D6', label: '6', x: 208, y: 12, side: 'top', kind: 'digital' },
  { id: 'D5', label: '5', x: 222, y: 12, side: 'top', kind: 'digital' },
  { id: 'D4', label: '4', x: 236, y: 12, side: 'top', kind: 'digital' },
  { id: 'D3', label: '3', x: 250, y: 12, side: 'top', kind: 'digital' },
  { id: 'D2', label: '2', x: 264, y: 12, side: 'top', kind: 'digital' },
  { id: 'GND_TOP', label: 'GND', x: 88, y: 12, side: 'top', kind: 'ground' },
];

const UNO_BOTTOM_PINS: PinDef[] = [
  { id: '5V', label: '5V', x: 108, y: 184, side: 'bottom', kind: 'power' },
  { id: '3V3', label: '3.3V', x: 92, y: 184, side: 'bottom', kind: 'power' },
  { id: 'GND1', label: 'GND', x: 124, y: 184, side: 'bottom', kind: 'ground' },
  { id: 'GND2', label: 'GND', x: 140, y: 184, side: 'bottom', kind: 'ground' },
  { id: 'VIN', label: 'VIN', x: 156, y: 184, side: 'bottom', kind: 'power' },
  { id: 'A0', label: 'A0', x: 194, y: 184, side: 'bottom', kind: 'analog' },
  { id: 'A1', label: 'A1', x: 208, y: 184, side: 'bottom', kind: 'analog' },
  { id: 'A2', label: 'A2', x: 222, y: 184, side: 'bottom', kind: 'analog' },
  { id: 'A3', label: 'A3', x: 236, y: 184, side: 'bottom', kind: 'analog' },
  { id: 'A4', label: 'A4', x: 250, y: 184, side: 'bottom', kind: 'analog' },
  { id: 'A5', label: 'A5', x: 264, y: 184, side: 'bottom', kind: 'analog' },
];

export const BREADBOARD_COLS = 14;
export const BREADBOARD_COL_SPACING = 18;
export const BREADBOARD_START_X = 36;

function buildBreadboardPins(): PinDef[] {
  const pins: PinDef[] = [];
  for (let col = 1; col <= BREADBOARD_COLS; col += 1) {
    const x = BREADBOARD_START_X + (col - 1) * BREADBOARD_COL_SPACING;
    pins.push({ id: `TP_${col}`, label: `+${col}`, x, y: 18, side: 'top', kind: 'power' });
    pins.push({ id: `TN_${col}`, label: `-${col}`, x, y: 32, side: 'top', kind: 'ground' });
    pins.push({ id: `A_${col}`, label: `A${col}`, x, y: 54, side: 'top', kind: 'passive' });
    pins.push({ id: `B_${col}`, label: `B${col}`, x, y: 70, side: 'top', kind: 'passive' });
    pins.push({ id: `C_${col}`, label: `C${col}`, x, y: 86, side: 'top', kind: 'passive' });
    pins.push({ id: `F_${col}`, label: `F${col}`, x, y: 118, side: 'bottom', kind: 'passive' });
    pins.push({ id: `G_${col}`, label: `G${col}`, x, y: 134, side: 'bottom', kind: 'passive' });
    pins.push({ id: `H_${col}`, label: `H${col}`, x, y: 150, side: 'bottom', kind: 'passive' });
    pins.push({ id: `BP_${col}`, label: `+${col}`, x, y: 172, side: 'bottom', kind: 'power' });
    pins.push({ id: `BN_${col}`, label: `-${col}`, x, y: 186, side: 'bottom', kind: 'ground' });
  }
  return pins;
}

const BREADBOARD_PINS = buildBreadboardPins();

export const PART_DEFINITIONS: Record<PartType, PartDefinition> = {
  'arduino-uno': {
    type: 'arduino-uno',
    category: 'Boards',
    name: 'Arduino Uno',
    shortDesc: 'ATmega328P dev board (5V)',
    prefix: 'UNO',
    width: 288,
    height: 196,
    pins: [...UNO_TOP_PINS, ...UNO_BOTTOM_PINS],
  },
  'esp32-devkit': {
    type: 'esp32-devkit',
    category: 'Boards',
    name: 'ESP32 DevKit',
    shortDesc: 'Wi-Fi & Bluetooth MCU (3.3V)',
    prefix: 'ESP',
    width: 176,
    height: 184,
    pins: [
      { id: '3V3', label: '3.3V', x: 14, y: 38, side: 'left', kind: 'power' },
      { id: 'GND1', label: 'GND', x: 14, y: 58, side: 'left', kind: 'ground' },
      { id: 'GPIO13', label: 'D13', x: 14, y: 78, side: 'left', kind: 'digital' },
      { id: 'GPIO12', label: 'D12', x: 14, y: 98, side: 'left', kind: 'digital' },
      { id: 'GPIO14', label: 'D14', x: 14, y: 118, side: 'left', kind: 'digital' },
      { id: 'GPIO27', label: 'D27', x: 14, y: 138, side: 'left', kind: 'digital' },
      { id: 'GPIO34', label: 'A34', x: 14, y: 158, side: 'left', kind: 'analog' },
      { id: '5V', label: 'VIN', x: 162, y: 38, side: 'right', kind: 'power' },
      { id: 'GND2', label: 'GND', x: 162, y: 58, side: 'right', kind: 'ground' },
      { id: 'GPIO23', label: 'D23', x: 162, y: 78, side: 'right', kind: 'digital' },
      { id: 'GPIO22', label: 'SCL', x: 162, y: 98, side: 'right', kind: 'analog' },
      { id: 'GPIO21', label: 'SDA', x: 162, y: 118, side: 'right', kind: 'analog' },
      { id: 'TX', label: 'TX', x: 162, y: 138, side: 'right', kind: 'digital' },
      { id: 'RX', label: 'RX', x: 162, y: 158, side: 'right', kind: 'digital' },
    ],
  },
  breadboard: {
    type: 'breadboard',
    category: 'Boards',
    name: 'Breadboard',
    shortDesc: 'Half-size with power rails',
    prefix: 'BB',
    width: 306,
    height: 204,
    pins: BREADBOARD_PINS,
  },
  led: {
    type: 'led',
    category: 'Outputs',
    name: 'LED',
    shortDesc: '5mm light-emitting diode',
    prefix: 'LED',
    width: 56,
    height: 82,
    pins: [
      { id: 'A', label: 'A (+)', x: 18, y: 74, side: 'bottom', kind: 'passive' },
      { id: 'K', label: 'K (-)', x: 38, y: 74, side: 'bottom', kind: 'passive' },
    ],
    defaultProps: { ledColor: 'red' },
  },
  'rgb-led': {
    type: 'rgb-led',
    category: 'Outputs',
    name: 'RGB LED',
    shortDesc: '4-pin common cathode LED',
    prefix: 'RGB',
    width: 76,
    height: 86,
    pins: [
      { id: 'R', label: 'R', x: 14, y: 78, side: 'bottom', kind: 'passive' },
      { id: 'GND', label: 'GND', x: 30, y: 78, side: 'bottom', kind: 'ground' },
      { id: 'G', label: 'G', x: 46, y: 78, side: 'bottom', kind: 'passive' },
      { id: 'B', label: 'B', x: 62, y: 78, side: 'bottom', kind: 'passive' },
    ],
  },
  buzzer: {
    type: 'buzzer',
    category: 'Outputs',
    name: 'Buzzer',
    shortDesc: 'Piezo sounder for tone alerts',
    prefix: 'BZ',
    width: 72,
    height: 78,
    pins: [
      { id: 'POS', label: '+', x: 24, y: 70, side: 'bottom', kind: 'passive' },
      { id: 'NEG', label: '-', x: 48, y: 70, side: 'bottom', kind: 'passive' },
    ],
  },
  servo: {
    type: 'servo',
    category: 'Outputs',
    name: 'Micro Servo',
    shortDesc: 'SG90 180° positional motor',
    prefix: 'SRV',
    width: 112,
    height: 82,
    pins: [
      { id: 'GND', label: 'GND', x: 32, y: 74, side: 'bottom', kind: 'ground' },
      { id: 'VCC', label: '5V', x: 56, y: 74, side: 'bottom', kind: 'power' },
      { id: 'SIG', label: 'SIG', x: 80, y: 74, side: 'bottom', kind: 'digital' },
    ],
    defaultProps: { servoAngle: 90 },
  },
  'dc-motor': {
    type: 'dc-motor',
    category: 'Outputs',
    name: 'DC Motor',
    shortDesc: 'Small brushed hobby motor',
    prefix: 'M',
    width: 88,
    height: 82,
    pins: [
      { id: 'POS', label: '+', x: 28, y: 74, side: 'bottom', kind: 'passive' },
      { id: 'NEG', label: '-', x: 60, y: 74, side: 'bottom', kind: 'passive' },
    ],
  },
  relay: {
    type: 'relay',
    category: 'Outputs',
    name: 'Relay Module',
    shortDesc: '1-channel 5V switch module',
    prefix: 'RLY',
    width: 116,
    height: 76,
    pins: [
      { id: 'VCC', label: 'VCC', x: 10, y: 20, side: 'left', kind: 'power' },
      { id: 'GND', label: 'GND', x: 10, y: 38, side: 'left', kind: 'ground' },
      { id: 'IN', label: 'IN', x: 10, y: 56, side: 'left', kind: 'digital' },
      { id: 'NO', label: 'NO', x: 106, y: 20, side: 'right', kind: 'passive' },
      { id: 'COM', label: 'COM', x: 106, y: 38, side: 'right', kind: 'passive' },
      { id: 'NC', label: 'NC', x: 106, y: 56, side: 'right', kind: 'passive' },
    ],
  },
  lcd16x2: {
    type: 'lcd16x2',
    category: 'Outputs',
    name: '16×2 LCD (I2C)',
    shortDesc: 'Character screen on A4/A5',
    prefix: 'LCD',
    width: 196,
    height: 92,
    pins: [
      { id: 'GND', label: 'GND', x: 10, y: 26, side: 'left', kind: 'ground' },
      { id: 'VCC', label: '5V', x: 10, y: 40, side: 'left', kind: 'power' },
      { id: 'SDA', label: 'SDA', x: 10, y: 54, side: 'left', kind: 'analog' },
      { id: 'SCL', label: 'SCL', x: 10, y: 68, side: 'left', kind: 'analog' },
    ],
  },
  oled: {
    type: 'oled',
    category: 'Outputs',
    name: 'OLED 0.96" (I2C)',
    shortDesc: 'SSD1306 crisp mini display',
    prefix: 'OLED',
    width: 120,
    height: 96,
    pins: [
      { id: 'GND', label: 'GND', x: 24, y: 8, side: 'top', kind: 'ground' },
      { id: 'VCC', label: 'VCC', x: 48, y: 8, side: 'top', kind: 'power' },
      { id: 'SCL', label: 'SCL', x: 72, y: 8, side: 'top', kind: 'analog' },
      { id: 'SDA', label: 'SDA', x: 96, y: 8, side: 'top', kind: 'analog' },
    ],
  },
  resistor: {
    type: 'resistor',
    category: 'Inputs & Passives',
    name: 'Resistor',
    shortDesc: 'Current-limiting resistor',
    prefix: 'R',
    width: 104,
    height: 36,
    pins: [
      { id: '1', label: '1', x: 6, y: 18, side: 'left', kind: 'passive' },
      { id: '2', label: '2', x: 98, y: 18, side: 'right', kind: 'passive' },
    ],
    defaultProps: { resistanceOhms: 220 },
  },
  capacitor: {
    type: 'capacitor',
    category: 'Inputs & Passives',
    name: 'Capacitor',
    shortDesc: 'Electrolytic filter capacitor',
    prefix: 'C',
    width: 60,
    height: 82,
    pins: [
      { id: 'POS', label: '+', x: 20, y: 74, side: 'bottom', kind: 'passive' },
      { id: 'NEG', label: '-', x: 40, y: 74, side: 'bottom', kind: 'passive' },
    ],
    defaultProps: { capacitanceUf: 100 },
  },
  button: {
    type: 'button',
    category: 'Inputs & Passives',
    name: 'Push Button',
    shortDesc: 'Momentary tactile switch',
    prefix: 'BTN',
    width: 68,
    height: 68,
    pins: [
      { id: '1A', label: '1a', x: 8, y: 18, side: 'left', kind: 'passive' },
      { id: '2A', label: '2a', x: 60, y: 18, side: 'right', kind: 'passive' },
      { id: '1B', label: '1b', x: 8, y: 50, side: 'left', kind: 'passive' },
      { id: '2B', label: '2b', x: 60, y: 50, side: 'right', kind: 'passive' },
    ],
  },
  'slide-switch': {
    type: 'slide-switch',
    category: 'Inputs & Passives',
    name: 'Slide Switch',
    shortDesc: 'SPDT toggle switch',
    prefix: 'SW',
    width: 82,
    height: 58,
    pins: [
      { id: '1', label: '1', x: 21, y: 50, side: 'bottom', kind: 'passive' },
      { id: 'COM', label: 'COM', x: 41, y: 50, side: 'bottom', kind: 'passive' },
      { id: '2', label: '2', x: 61, y: 50, side: 'bottom', kind: 'passive' },
    ],
  },
  potentiometer: {
    type: 'potentiometer',
    category: 'Inputs & Passives',
    name: 'Potentiometer',
    shortDesc: 'Rotary analog dial (0–5V)',
    prefix: 'POT',
    width: 74,
    height: 82,
    pins: [
      { id: 'VCC', label: 'VCC', x: 17, y: 74, side: 'bottom', kind: 'power' },
      { id: 'SIG', label: 'SIG', x: 37, y: 74, side: 'bottom', kind: 'analog' },
      { id: 'GND', label: 'GND', x: 57, y: 74, side: 'bottom', kind: 'ground' },
    ],
    defaultProps: { potPercent: 50 },
  },
  'battery-9v': {
    type: 'battery-9v',
    category: 'Inputs & Passives',
    name: '9V Battery',
    shortDesc: 'External DC power cell',
    prefix: 'BAT',
    width: 84,
    height: 112,
    pins: [
      { id: 'POS', label: '+9V', x: 28, y: 8, side: 'top', kind: 'power' },
      { id: 'NEG', label: 'GND', x: 56, y: 8, side: 'top', kind: 'ground' },
    ],
  },
  hcsr04: {
    type: 'hcsr04',
    category: 'Sensors',
    name: 'Ultrasonic (HC-SR04)',
    shortDesc: 'Distance sensor (2–400 cm)',
    prefix: 'US',
    width: 124,
    height: 76,
    pins: [
      { id: 'VCC', label: 'VCC', x: 26, y: 68, side: 'bottom', kind: 'power' },
      { id: 'TRIG', label: 'TRIG', x: 50, y: 68, side: 'bottom', kind: 'digital' },
      { id: 'ECHO', label: 'ECHO', x: 74, y: 68, side: 'bottom', kind: 'digital' },
      { id: 'GND', label: 'GND', x: 98, y: 68, side: 'bottom', kind: 'ground' },
    ],
    defaultProps: { distanceCm: 100 },
  },
  'ir-sensor': {
    type: 'ir-sensor',
    category: 'Sensors',
    name: 'IR Obstacle Sensor',
    shortDesc: 'Infrared proximity detector',
    prefix: 'IR',
    width: 108,
    height: 74,
    pins: [
      { id: 'VCC', label: 'VCC', x: 30, y: 66, side: 'bottom', kind: 'power' },
      { id: 'GND', label: 'GND', x: 54, y: 66, side: 'bottom', kind: 'ground' },
      { id: 'OUT', label: 'OUT', x: 78, y: 66, side: 'bottom', kind: 'digital' },
    ],
    defaultProps: { detected: false },
  },
  dht22: {
    type: 'dht22',
    category: 'Sensors',
    name: 'DHT22 Temp/Humidity',
    shortDesc: 'Digital climate sensor',
    prefix: 'DHT',
    width: 84,
    height: 92,
    pins: [
      { id: 'VCC', label: 'VCC', x: 22, y: 84, side: 'bottom', kind: 'power' },
      { id: 'DATA', label: 'DATA', x: 42, y: 84, side: 'bottom', kind: 'digital' },
      { id: 'GND', label: 'GND', x: 62, y: 84, side: 'bottom', kind: 'ground' },
    ],
    defaultProps: { tempC: 24, humidityPct: 55 },
  },
  pir: {
    type: 'pir',
    category: 'Sensors',
    name: 'PIR Motion (HC-SR501)',
    shortDesc: 'Passive infrared motion',
    prefix: 'PIR',
    width: 94,
    height: 92,
    pins: [
      { id: 'VCC', label: 'VCC', x: 23, y: 84, side: 'bottom', kind: 'power' },
      { id: 'OUT', label: 'OUT', x: 47, y: 84, side: 'bottom', kind: 'digital' },
      { id: 'GND', label: 'GND', x: 71, y: 84, side: 'bottom', kind: 'ground' },
    ],
    defaultProps: { detected: false },
  },
  mq2: {
    type: 'mq2',
    category: 'Sensors',
    name: 'Gas / Smoke (MQ-2)',
    shortDesc: 'LPG, smoke & air quality',
    prefix: 'MQ2',
    width: 96,
    height: 86,
    pins: [
      { id: 'VCC', label: 'VCC', x: 18, y: 78, side: 'bottom', kind: 'power' },
      { id: 'GND', label: 'GND', x: 38, y: 78, side: 'bottom', kind: 'ground' },
      { id: 'DO', label: 'DO', x: 58, y: 78, side: 'bottom', kind: 'digital' },
      { id: 'AO', label: 'AO', x: 78, y: 78, side: 'bottom', kind: 'analog' },
    ],
    defaultProps: { gasPpm: 120 },
  },
  'soil-moisture': {
    type: 'soil-moisture',
    category: 'Sensors',
    name: 'Soil Moisture',
    shortDesc: 'Smart farming probe sensor',
    prefix: 'SOIL',
    width: 78,
    height: 98,
    pins: [
      { id: 'VCC', label: 'VCC', x: 18, y: 8, side: 'top', kind: 'power' },
      { id: 'GND', label: 'GND', x: 39, y: 8, side: 'top', kind: 'ground' },
      { id: 'AO', label: 'AO', x: 60, y: 8, side: 'top', kind: 'analog' },
    ],
    defaultProps: { moisturePct: 45 },
  },
  ldr: {
    type: 'ldr',
    category: 'Sensors',
    name: 'Light Sensor (LDR)',
    shortDesc: 'Photoresistor divider part',
    prefix: 'LDR',
    width: 68,
    height: 78,
    pins: [
      { id: '1', label: '1', x: 22, y: 70, side: 'bottom', kind: 'passive' },
      { id: '2', label: '2', x: 46, y: 70, side: 'bottom', kind: 'passive' },
    ],
    defaultProps: { lightPct: 50 },
  },
  'flame-sensor': {
    type: 'flame-sensor',
    category: 'Sensors',
    name: 'Flame Sensor',
    shortDesc: 'Fire IR spectrum detector',
    prefix: 'FLM',
    width: 96,
    height: 74,
    pins: [
      { id: 'VCC', label: 'VCC', x: 24, y: 66, side: 'bottom', kind: 'power' },
      { id: 'GND', label: 'GND', x: 48, y: 66, side: 'bottom', kind: 'ground' },
      { id: 'DO', label: 'DO', x: 72, y: 66, side: 'bottom', kind: 'digital' },
    ],
    defaultProps: { detected: false },
  },
  mpu6050: {
    type: 'mpu6050',
    category: 'Sensors',
    name: 'IMU (MPU-6050)',
    shortDesc: '3-axis gyro + accelerometer',
    prefix: 'IMU',
    width: 108,
    height: 74,
    pins: [
      { id: 'VCC', label: 'VCC', x: 21, y: 66, side: 'bottom', kind: 'power' },
      { id: 'GND', label: 'GND', x: 43, y: 66, side: 'bottom', kind: 'ground' },
      { id: 'SCL', label: 'SCL', x: 65, y: 66, side: 'bottom', kind: 'analog' },
      { id: 'SDA', label: 'SDA', x: 87, y: 66, side: 'bottom', kind: 'analog' },
    ],
  },
  'gsm-sim800l': {
    type: 'gsm-sim800l',
    category: 'Comms & IoT',
    name: 'GSM (SIM800L)',
    shortDesc: 'SMS, call & GPRS cellular',
    prefix: 'GSM',
    width: 120,
    height: 98,
    pins: [
      { id: 'VCC', label: 'VCC', x: 24, y: 90, side: 'bottom', kind: 'power' },
      { id: 'TX', label: 'TXD', x: 48, y: 90, side: 'bottom', kind: 'digital' },
      { id: 'RX', label: 'RXD', x: 72, y: 90, side: 'bottom', kind: 'digital' },
      { id: 'GND', label: 'GND', x: 96, y: 90, side: 'bottom', kind: 'ground' },
    ],
  },
  'gps-neo6m': {
    type: 'gps-neo6m',
    category: 'Comms & IoT',
    name: 'GPS (NEO-6M)',
    shortDesc: 'Satellite location tracker',
    prefix: 'GPS',
    width: 124,
    height: 96,
    pins: [
      { id: 'VCC', label: 'VCC', x: 26, y: 88, side: 'bottom', kind: 'power' },
      { id: 'RX', label: 'RX', x: 50, y: 88, side: 'bottom', kind: 'digital' },
      { id: 'TX', label: 'TX', x: 74, y: 88, side: 'bottom', kind: 'digital' },
      { id: 'GND', label: 'GND', x: 98, y: 88, side: 'bottom', kind: 'ground' },
    ],
  },
  hc05: {
    type: 'hc05',
    category: 'Comms & IoT',
    name: 'Bluetooth (HC-05)',
    shortDesc: 'Wireless serial link',
    prefix: 'BT',
    width: 112,
    height: 82,
    pins: [
      { id: 'VCC', label: 'VCC', x: 20, y: 74, side: 'bottom', kind: 'power' },
      { id: 'GND', label: 'GND', x: 44, y: 74, side: 'bottom', kind: 'ground' },
      { id: 'TX', label: 'TXD', x: 68, y: 74, side: 'bottom', kind: 'digital' },
      { id: 'RX', label: 'RXD', x: 92, y: 74, side: 'bottom', kind: 'digital' },
    ],
  },
  esp8266: {
    type: 'esp8266',
    category: 'Comms & IoT',
    name: 'Wi-Fi (ESP8266)',
    shortDesc: 'ESP-01 cloud connectivity',
    prefix: 'WIFI',
    width: 110,
    height: 82,
    pins: [
      { id: 'VCC', label: '3.3V', x: 18, y: 74, side: 'bottom', kind: 'power' },
      { id: 'TX', label: 'TX', x: 42, y: 74, side: 'bottom', kind: 'digital' },
      { id: 'RX', label: 'RX', x: 66, y: 74, side: 'bottom', kind: 'digital' },
      { id: 'GND', label: 'GND', x: 90, y: 74, side: 'bottom', kind: 'ground' },
    ],
  },
  'rfid-rc522': {
    type: 'rfid-rc522',
    category: 'Comms & IoT',
    name: 'RFID (RC522)',
    shortDesc: '13.56 MHz smart card reader',
    prefix: 'RFID',
    width: 124,
    height: 98,
    pins: [
      { id: 'VCC', label: '3.3V', x: 18, y: 90, side: 'bottom', kind: 'power' },
      { id: 'GND', label: 'GND', x: 38, y: 90, side: 'bottom', kind: 'ground' },
      { id: 'SDA', label: 'SS', x: 58, y: 90, side: 'bottom', kind: 'digital' },
      { id: 'SCK', label: 'SCK', x: 78, y: 90, side: 'bottom', kind: 'digital' },
      { id: 'MOSI', label: 'MOSI', x: 98, y: 90, side: 'bottom', kind: 'digital' },
    ],
  },
  multimeter: {
    type: 'multimeter',
    category: 'Instruments',
    name: 'Multimeter (V)',
    shortDesc: 'Measures live DC voltage',
    prefix: 'DMM',
    width: 112,
    height: 128,
    pins: [
      { id: 'VPOS', label: 'V+', x: 34, y: 120, side: 'bottom', kind: 'passive' },
      { id: 'COM', label: 'COM', x: 78, y: 120, side: 'bottom', kind: 'ground' },
    ],
  },
  'power-supply': {
    type: 'power-supply',
    category: 'Instruments',
    name: 'DC Power Supply',
    shortDesc: 'Adjustable 3.3 / 5 / 9 / 12 V',
    prefix: 'PSU',
    width: 136,
    height: 100,
    pins: [
      { id: 'POS', label: '+V', x: 128, y: 34, side: 'right', kind: 'power' },
      { id: 'NEG', label: 'GND', x: 128, y: 66, side: 'right', kind: 'ground' },
    ],
    defaultProps: { supplyVolts: 5, supplyOn: true },
  },
  'logic-probe': {
    type: 'logic-probe',
    category: 'Instruments',
    name: 'Oscilloscope',
    shortDesc: 'Live signal waveform viewer',
    prefix: 'OSC',
    width: 146,
    height: 98,
    pins: [
      { id: 'CH1', label: 'CH1', x: 36, y: 90, side: 'bottom', kind: 'passive' },
      { id: 'GND', label: 'GND', x: 110, y: 90, side: 'bottom', kind: 'ground' },
    ],
  },
  'seven-seg': {
    type: 'seven-seg',
    category: 'Outputs',
    name: '7-Segment Display',
    shortDesc: 'Common-cathode digit display (A–G)',
    prefix: 'SEG',
    width: 96,
    height: 114,
    pins: [
      { id: 'G', label: 'G', x: 14, y: 8, side: 'top', kind: 'digital' },
      { id: 'F', label: 'F', x: 32, y: 8, side: 'top', kind: 'digital' },
      { id: 'COM', label: 'GND', x: 50, y: 8, side: 'top', kind: 'ground' },
      { id: 'A', label: 'A', x: 68, y: 8, side: 'top', kind: 'digital' },
      { id: 'B', label: 'B', x: 84, y: 8, side: 'top', kind: 'digital' },
      { id: 'E', label: 'E', x: 14, y: 106, side: 'bottom', kind: 'digital' },
      { id: 'D', label: 'D', x: 32, y: 106, side: 'bottom', kind: 'digital' },
      { id: 'COM2', label: 'GND', x: 50, y: 106, side: 'bottom', kind: 'ground' },
      { id: 'C', label: 'C', x: 68, y: 106, side: 'bottom', kind: 'digital' },
      { id: 'DP', label: 'DP', x: 84, y: 106, side: 'bottom', kind: 'digital' },
    ],
  },
  keypad4x4: {
    type: 'keypad4x4',
    category: 'Inputs & Passives',
    name: '4×4 Matrix Keypad',
    shortDesc: '16-key clickable matrix pad',
    prefix: 'KP',
    width: 116,
    height: 130,
    pins: [
      { id: 'R1', label: 'R1', x: 16, y: 122, side: 'bottom', kind: 'digital' },
      { id: 'R2', label: 'R2', x: 28, y: 122, side: 'bottom', kind: 'digital' },
      { id: 'R3', label: 'R3', x: 40, y: 122, side: 'bottom', kind: 'digital' },
      { id: 'R4', label: 'R4', x: 52, y: 122, side: 'bottom', kind: 'digital' },
      { id: 'C1', label: 'C1', x: 64, y: 122, side: 'bottom', kind: 'digital' },
      { id: 'C2', label: 'C2', x: 76, y: 122, side: 'bottom', kind: 'digital' },
      { id: 'C3', label: 'C3', x: 88, y: 122, side: 'bottom', kind: 'digital' },
      { id: 'C4', label: 'C4', x: 100, y: 122, side: 'bottom', kind: 'digital' },
    ],
  },
  'shift-74hc595': {
    type: 'shift-74hc595',
    category: 'Outputs',
    name: 'Shift Register (74HC595)',
    shortDesc: '8-bit serial-to-parallel IC',
    prefix: 'SR',
    width: 136,
    height: 88,
    pins: [
      { id: 'VCC', label: 'VCC', x: 20, y: 8, side: 'top', kind: 'power' },
      { id: 'DS', label: 'DS', x: 44, y: 8, side: 'top', kind: 'digital' },
      { id: 'SHCP', label: 'SHCP', x: 68, y: 8, side: 'top', kind: 'digital' },
      { id: 'STCP', label: 'STCP', x: 92, y: 8, side: 'top', kind: 'digital' },
      { id: 'GND', label: 'GND', x: 116, y: 8, side: 'top', kind: 'ground' },
      { id: 'Q0', label: 'Q0', x: 16, y: 80, side: 'bottom', kind: 'digital' },
      { id: 'Q1', label: 'Q1', x: 31, y: 80, side: 'bottom', kind: 'digital' },
      { id: 'Q2', label: 'Q2', x: 46, y: 80, side: 'bottom', kind: 'digital' },
      { id: 'Q3', label: 'Q3', x: 61, y: 80, side: 'bottom', kind: 'digital' },
      { id: 'Q4', label: 'Q4', x: 76, y: 80, side: 'bottom', kind: 'digital' },
      { id: 'Q5', label: 'Q5', x: 91, y: 80, side: 'bottom', kind: 'digital' },
      { id: 'Q6', label: 'Q6', x: 106, y: 80, side: 'bottom', kind: 'digital' },
      { id: 'Q7', label: 'Q7', x: 121, y: 80, side: 'bottom', kind: 'digital' },
    ],
  },
  l298n: {
    type: 'l298n',
    category: 'Outputs',
    name: 'Motor Driver (L298N)',
    shortDesc: 'Dual H-bridge speed & direction',
    prefix: 'DRV',
    width: 128,
    height: 98,
    pins: [
      { id: 'VCC', label: '5V', x: 20, y: 90, side: 'bottom', kind: 'power' },
      { id: 'GND', label: 'GND', x: 40, y: 90, side: 'bottom', kind: 'ground' },
      { id: 'ENA', label: 'ENA', x: 62, y: 90, side: 'bottom', kind: 'digital' },
      { id: 'IN1', label: 'IN1', x: 84, y: 90, side: 'bottom', kind: 'digital' },
      { id: 'IN2', label: 'IN2', x: 106, y: 90, side: 'bottom', kind: 'digital' },
      { id: 'OUT1', label: 'OUT1', x: 36, y: 8, side: 'top', kind: 'passive' },
      { id: 'OUT2', label: 'OUT2', x: 92, y: 8, side: 'top', kind: 'passive' },
    ],
  },
  'stepper-28byj': {
    type: 'stepper-28byj',
    category: 'Outputs',
    name: 'Stepper + ULN2003',
    shortDesc: '4-phase precision step motor',
    prefix: 'STP',
    width: 132,
    height: 96,
    pins: [
      { id: 'VCC', label: '5V', x: 18, y: 88, side: 'bottom', kind: 'power' },
      { id: 'GND', label: 'GND', x: 38, y: 88, side: 'bottom', kind: 'ground' },
      { id: 'IN1', label: 'IN1', x: 58, y: 88, side: 'bottom', kind: 'digital' },
      { id: 'IN2', label: 'IN2', x: 76, y: 88, side: 'bottom', kind: 'digital' },
      { id: 'IN3', label: 'IN3', x: 94, y: 88, side: 'bottom', kind: 'digital' },
      { id: 'IN4', label: 'IN4', x: 112, y: 88, side: 'bottom', kind: 'digital' },
    ],
  },
  ds3231: {
    type: 'ds3231',
    category: 'Sensors',
    name: 'RTC Clock (DS3231)',
    shortDesc: 'Real-time I2C clock module',
    prefix: 'RTC',
    width: 112,
    height: 82,
    pins: [
      { id: 'VCC', label: '5V', x: 20, y: 74, side: 'bottom', kind: 'power' },
      { id: 'GND', label: 'GND', x: 44, y: 74, side: 'bottom', kind: 'ground' },
      { id: 'SDA', label: 'SDA', x: 68, y: 74, side: 'bottom', kind: 'analog' },
      { id: 'SCL', label: 'SCL', x: 92, y: 74, side: 'bottom', kind: 'analog' },
    ],
  },
  microsd: {
    type: 'microsd',
    category: 'Comms & IoT',
    name: 'MicroSD Card Module',
    shortDesc: 'SPI data logging module',
    prefix: 'SD',
    width: 122,
    height: 88,
    pins: [
      { id: 'VCC', label: '5V', x: 16, y: 80, side: 'bottom', kind: 'power' },
      { id: 'GND', label: 'GND', x: 34, y: 80, side: 'bottom', kind: 'ground' },
      { id: 'CS', label: 'CS', x: 52, y: 80, side: 'bottom', kind: 'digital' },
      { id: 'SCK', label: 'SCK', x: 70, y: 80, side: 'bottom', kind: 'digital' },
      { id: 'MOSI', label: 'MOSI', x: 88, y: 80, side: 'bottom', kind: 'digital' },
      { id: 'MISO', label: 'MISO', x: 106, y: 80, side: 'bottom', kind: 'digital' },
    ],
  },
};

export const PART_CATEGORIES: PartCategory[] = [
  'Instruments',
  'Boards',
  'Outputs',
  'Inputs & Passives',
  'Sensors',
  'Comms & IoT',
];

export const PART_LIST: PartDefinition[] = [
  PART_DEFINITIONS['arduino-uno'],
  PART_DEFINITIONS['esp32-devkit'],
  PART_DEFINITIONS.breadboard,
  PART_DEFINITIONS.led,
  PART_DEFINITIONS['rgb-led'],
  PART_DEFINITIONS.buzzer,
  PART_DEFINITIONS.servo,
  PART_DEFINITIONS['dc-motor'],
  PART_DEFINITIONS.relay,
  PART_DEFINITIONS.lcd16x2,
  PART_DEFINITIONS.oled,
  PART_DEFINITIONS.resistor,
  PART_DEFINITIONS.capacitor,
  PART_DEFINITIONS.button,
  PART_DEFINITIONS['slide-switch'],
  PART_DEFINITIONS.potentiometer,
  PART_DEFINITIONS['battery-9v'],
  PART_DEFINITIONS.hcsr04,
  PART_DEFINITIONS['ir-sensor'],
  PART_DEFINITIONS.dht22,
  PART_DEFINITIONS.pir,
  PART_DEFINITIONS.mq2,
  PART_DEFINITIONS['soil-moisture'],
  PART_DEFINITIONS.ldr,
  PART_DEFINITIONS['flame-sensor'],
  PART_DEFINITIONS.mpu6050,
  PART_DEFINITIONS['gsm-sim800l'],
  PART_DEFINITIONS['gps-neo6m'],
  PART_DEFINITIONS.hc05,
  PART_DEFINITIONS.esp8266,
  PART_DEFINITIONS['rfid-rc522'],
  PART_DEFINITIONS.multimeter,
  PART_DEFINITIONS['power-supply'],
  PART_DEFINITIONS['logic-probe'],
  PART_DEFINITIONS['seven-seg'],
  PART_DEFINITIONS.keypad4x4,
  PART_DEFINITIONS['shift-74hc595'],
  PART_DEFINITIONS.l298n,
  PART_DEFINITIONS['stepper-28byj'],
  PART_DEFINITIONS.ds3231,
  PART_DEFINITIONS.microsd,
];

export function getPinDef(partType: PartType, pinId: string): PinDef | undefined {
  return PART_DEFINITIONS[partType].pins.find((p) => p.id === pinId);
}

export function getAbsolutePinPos(part: CircuitPart, pinId: string): { x: number; y: number } | null {
  const def = PART_DEFINITIONS[part.type];
  const pin = def.pins.find((p) => p.id === pinId);
  if (!pin) return null;
  return { x: part.x + pin.x, y: part.y + pin.y };
}

export function generateNextLabel(type: PartType, existing: CircuitPart[]): string {
  const prefix = PART_DEFINITIONS[type].prefix;
  let index = 1;
  const labels = new Set(existing.map((p) => p.label));
  while (labels.has(`${prefix}${index}`)) {
    index += 1;
  }
  return `${prefix}${index}`;
}

export function createPartInstance(
  type: PartType,
  x: number,
  y: number,
  existing: CircuitPart[]
): CircuitPart {
  const def = PART_DEFINITIONS[type];
  const snapX = Math.round(x / 10) * 10;
  const snapY = Math.round(y / 10) * 10;
  const id = `part_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  const part: CircuitPart = {
    id,
    type,
    x: Math.max(10, snapX),
    y: Math.max(10, snapY),
    rotation: 0,
    label: generateNextLabel(type, existing),
  };
  if (def.defaultProps) {
    part.props = { ...def.defaultProps };
  }
  return part;
}

export function formatOhms(ohms: number): string {
  if (ohms >= 1000) {
    const k = ohms / 1000;
    return Number.isInteger(k) ? `${k} kΩ` : `${k.toFixed(1)} kΩ`;
  }
  return `${ohms} Ω`;
}

const DIGIT_BAND_COLORS = [
  '#1e293b', // 0 black
  '#78350f', // 1 brown
  '#dc2626', // 2 red
  '#ea580c', // 3 orange
  '#eab308', // 4 yellow
  '#16a34a', // 5 green
  '#2563eb', // 6 blue
  '#7c3aed', // 7 violet
  '#64748b', // 8 gray
  '#f8fafc', // 9 white
];

export function getResistorBands(ohms: number): [string, string, string, string] {
  const safe = Math.max(10, Math.round(ohms));
  const exp = Math.floor(Math.log10(safe)) - 1;
  const base = Math.round(safe / Math.pow(10, exp));
  const d1 = Math.floor(base / 10) % 10;
  const d2 = base % 10;
  const mult = Math.max(0, Math.min(9, exp));
  return [
    DIGIT_BAND_COLORS[d1] ?? '#dc2626',
    DIGIT_BAND_COLORS[d2] ?? '#dc2626',
    DIGIT_BAND_COLORS[mult] ?? '#78350f',
    '#d4a017', // gold 5% tolerance band
  ];
}

export function buildExampleCircuit(): { parts: CircuitPart[]; wires: CircuitWire[] } {
  const parts: CircuitPart[] = [
    {
      id: 'uno_starter',
      type: 'arduino-uno',
      x: 120,
      y: 220,
      rotation: 0,
      label: 'UNO1',
    },
    {
      id: 'res_starter',
      type: 'resistor',
      x: 170,
      y: 120,
      rotation: 0,
      label: 'R1',
      props: { resistanceOhms: 220 },
    },
    {
      id: 'led_starter',
      type: 'led',
      x: 320,
      y: 90,
      rotation: 0,
      label: 'LED1',
      props: { ledColor: 'red' },
    },
    {
      id: 'btn_starter',
      type: 'button',
      x: 470,
      y: 120,
      rotation: 0,
      label: 'BTN1',
    },
    {
      id: 'bz_starter',
      type: 'buzzer',
      x: 470,
      y: 280,
      rotation: 0,
      label: 'BZ1',
    },
  ];

  const wires: CircuitWire[] = [
    {
      id: 'w_d13_r1',
      fromPartId: 'uno_starter',
      fromPin: 'D13',
      toPartId: 'res_starter',
      toPin: '1',
      color: '#dc2626',
    },
    {
      id: 'w_r1_led',
      fromPartId: 'res_starter',
      fromPin: '2',
      toPartId: 'led_starter',
      toPin: 'A',
      color: '#d97706',
    },
    {
      id: 'w_led_gnd',
      fromPartId: 'led_starter',
      fromPin: 'K',
      toPartId: 'uno_starter',
      toPin: 'GND_TOP',
      color: '#1e293b',
    },
    {
      id: 'w_d2_btn',
      fromPartId: 'uno_starter',
      fromPin: 'D2',
      toPartId: 'btn_starter',
      toPin: '1A',
      color: '#0284c7',
    },
    {
      id: 'w_btn_gnd',
      fromPartId: 'btn_starter',
      fromPin: '2B',
      toPartId: 'uno_starter',
      toPin: 'GND1',
      color: '#1e293b',
    },
    {
      id: 'w_d8_bz',
      fromPartId: 'uno_starter',
      fromPin: 'D8',
      toPartId: 'bz_starter',
      toPin: 'POS',
      color: '#7c3aed',
    },
    {
      id: 'w_bz_gnd',
      fromPartId: 'bz_starter',
      fromPin: 'NEG',
      toPartId: 'uno_starter',
      toPin: 'GND2',
      color: '#1e293b',
    },
  ];

  return { parts, wires };
}
