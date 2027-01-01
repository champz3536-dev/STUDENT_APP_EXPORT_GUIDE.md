import type { CircuitPart, CircuitWire, LedColor, PartType } from '../types/project';
import type {
  BlockKind,
  CodingBlock,
  ComponentLessonCard,
  FullExperimentLesson,
  LearningTask,
  QuizQuestion,
  WireExplanation,
  WiringRequirement,
} from '../types/learning';

export interface CircuitTemplate {
  components: ComponentLessonCard[];
  wireSteps: WireExplanation[];
  wiringCheck: WiringRequirement;
  starterParts: () => CircuitPart[];
  solutionCircuit: () => { parts: CircuitPart[]; wires: CircuitWire[] };
  defaultBlocks: CodingBlock[];
  allowedBlockKinds: BlockKind[];
  blockPins: { label: string; pin: number }[];
}

export const UNO_CARD: ComponentLessonCard = {
  partType: 'arduino-uno',
  name: 'Arduino Uno',
  juniorName: 'Arduino Brain Board',
  purpose: 'Runs your sketch, reads sensors, sends Serial messages, and controls outputs.',
  juniorPurpose: 'The tiny computer brain that listens to sensors and turns things ON and OFF.',
  pins: [
    { name: 'D2–D13', role: 'Digital input/output pins (PWM on 3, 5, 6, 9, 10, 11).' },
    { name: 'A0–A5', role: 'Analog inputs (0–1023) and I2C pins (A4 SDA, A5 SCL).' },
    { name: '5V / 3.3V / GND', role: 'Power supply rails and 0V ground return.' },
  ],
};

export function makeResCard(ohms = '220 Ω', role = 'Limits current through the LED so it stays safe.'): ComponentLessonCard {
  return {
    partType: 'resistor',
    name: `Resistor (${ohms})`,
    juniorName: `Helper Resistor (${ohms})`,
    purpose: role,
    juniorPurpose: 'Slows down electricity so parts stay safe and cool.',
    pins: [
      { name: '1', role: 'First lead (no polarity).' },
      { name: '2', role: 'Second lead (either way works).' },
    ],
  };
}

export function makeLedCard(colorLabel = 'LED', role = 'Shows ON/OFF or PWM brightness visually.'): ComponentLessonCard {
  return {
    partType: 'led',
    name: colorLabel,
    juniorName: `${colorLabel} Light`,
    purpose: role,
    juniorPurpose: 'A small light that shines when power goes in (+) and back to GND (−).',
    pins: [
      { name: 'A (+)', role: 'Anode — longer leg, receives signal via resistor.' },
      { name: 'K (−)', role: 'Cathode — shorter leg, connects to GND.' },
    ],
  };
}

export const BUZZER_CARD: ComponentLessonCard = {
  partType: 'buzzer',
  name: 'Piezo Buzzer',
  juniorName: 'Beep Speaker (Buzzer)',
  purpose: 'Plays beeps, sirens, or musical tones from a digital pin.',
  juniorPurpose: 'Makes cool beeps and music notes when Arduino sends a signal!',
  pins: [
    { name: '+', role: 'Positive signal pin from Arduino.' },
    { name: '−', role: 'Negative pin to GND.' },
  ],
};

export const BUTTON_CARD: ComponentLessonCard = {
  partType: 'button',
  name: 'Push Button',
  juniorName: 'Red Push Button',
  purpose: 'Momentary switch read with INPUT_PULLUP (LOW when pressed).',
  juniorPurpose: 'A clicky button that tells Arduino when you press it!',
  pins: [
    { name: '1a / 1b', role: 'Connects to Arduino input pin.' },
    { name: '2a / 2b', role: 'Connects to Arduino GND.' },
  ],
};

export const POT_CARD: ComponentLessonCard = {
  partType: 'potentiometer',
  name: 'Potentiometer (10 kΩ)',
  juniorName: 'Turn Knob (Dial)',
  purpose: 'Outputs a smooth 0V to 5V analog voltage as you turn the knob.',
  juniorPurpose: 'A dial you can spin to pick numbers from 0 to 1023!',
  pins: [
    { name: 'VCC', role: 'Connects to Arduino 5V.' },
    { name: 'SIG', role: 'Middle wiper pin — connects to analog pin A0.' },
    { name: 'GND', role: 'Connects to Arduino GND.' },
  ],
};

export const LDR_CARD: ComponentLessonCard = {
  partType: 'ldr',
  name: 'Light Sensor (LDR)',
  juniorName: 'Magic Light Eye (LDR)',
  purpose: 'Photoresistor whose resistance drops in bright light and rises in the dark.',
  juniorPurpose: 'Senses whether the room is bright like daytime or dark like night!',
  pins: [
    { name: '1', role: 'Connects to 5V.' },
    { name: '2', role: 'Connects to A0 and a 10 kΩ pull-down resistor to GND.' },
  ],
};

export const DHT_CARD: ComponentLessonCard = {
  partType: 'dht22',
  name: 'DHT22 Temp/Humidity',
  juniorName: 'Weather Sensor (DHT22)',
  purpose: 'Digital sensor that measures ambient temperature (°C) and humidity (%).',
  juniorPurpose: 'Checks how hot, cold, or rainy-feeling the air is!',
  pins: [
    { name: 'VCC', role: 'Connects to 5V.' },
    { name: 'DATA', role: 'Connects to Arduino digital pin D4.' },
    { name: 'GND', role: 'Connects to GND.' },
  ],
};

export const HCSR04_CARD: ComponentLessonCard = {
  partType: 'hcsr04',
  name: 'Ultrasonic Sensor (HC-SR04)',
  juniorName: 'Bat Distance Sensor',
  purpose: 'Measures distance (2–400 cm) by timing ultrasonic echo pulses.',
  juniorPurpose: 'Uses invisible sound echoes (like a bat!) to measure how far away things are.',
  pins: [
    { name: 'VCC', role: 'Connects to 5V.' },
    { name: 'TRIG', role: 'Trigger pulse output from Arduino D9.' },
    { name: 'ECHO', role: 'Echo return timing input to Arduino D10.' },
    { name: 'GND', role: 'Connects to GND.' },
  ],
};

export const PIR_CARD: ComponentLessonCard = {
  partType: 'pir',
  name: 'PIR Motion Sensor',
  juniorName: 'Movement Sensor (PIR)',
  purpose: 'Outputs HIGH whenever warm body movement is detected nearby.',
  juniorPurpose: 'Spots when someone walks past!',
  pins: [
    { name: 'VCC', role: 'Connects to 5V.' },
    { name: 'OUT', role: 'Digital motion signal to Arduino D2.' },
    { name: 'GND', role: 'Connects to GND.' },
  ],
};

export const IR_CARD: ComponentLessonCard = {
  partType: 'ir-sensor',
  name: 'IR Obstacle Sensor',
  juniorName: 'Close-Up Object Sensor',
  purpose: 'Detects nearby objects using reflected infrared light (LOW when detected).',
  juniorPurpose: 'Shines invisible light to tell when your hand gets close!',
  pins: [
    { name: 'VCC', role: 'Connects to 5V.' },
    { name: 'GND', role: 'Connects to GND.' },
    { name: 'OUT', role: 'Digital detection output to Arduino D3.' },
  ],
};

export const SERVO_CARD: ComponentLessonCard = {
  partType: 'servo',
  name: 'Micro Servo (SG90)',
  juniorName: 'Mini Robot Arm (Servo)',
  purpose: 'Rotates its horn smoothly to an exact angle between 0° and 180°.',
  juniorPurpose: 'A clever little motor that turns to any angle you tell it!',
  pins: [
    { name: 'GND', role: 'Connects to GND (brown/black wire).' },
    { name: '5V', role: 'Connects to 5V (red wire).' },
    { name: 'SIG', role: 'Control signal from Arduino D9 (or D6).' },
  ],
};

export const LCD_CARD: ComponentLessonCard = {
  partType: 'lcd16x2',
  name: '16×2 I2C LCD Screen',
  juniorName: 'Text Screen (LCD)',
  purpose: 'Displays 2 lines of 16 characters over just two I2C wires (A4/A5).',
  juniorPurpose: 'A tiny green message screen that shows words and numbers!',
  pins: [
    { name: 'GND', role: 'Connects to GND.' },
    { name: '5V', role: 'Connects to 5V.' },
    { name: 'SDA', role: 'I2C data line to Arduino A4.' },
    { name: 'SCL', role: 'I2C clock line to Arduino A5.' },
  ],
};

export const OLED_CARD: ComponentLessonCard = {
  partType: 'oled',
  name: '0.96" OLED Display (I2C)',
  juniorName: 'Mini Glow Screen (OLED)',
  purpose: 'Crisp SSD1306 graphic display sharing the same I2C bus (A4/A5).',
  juniorPurpose: 'A sharp tiny TV screen that shares wires with the LCD!',
  pins: [
    { name: 'GND', role: 'Connects to GND.' },
    { name: 'VCC', role: 'Connects to 5V.' },
    { name: 'SCL', role: 'I2C clock line to A5.' },
    { name: 'SDA', role: 'I2C data line to A4.' },
  ],
};

export const RELAY_CARD: ComponentLessonCard = {
  partType: 'relay',
  name: '5V Relay Module',
  juniorName: 'Safe Power Switch (Relay)',
  purpose: 'Electromagnetic switch letting a tiny Arduino signal safely turn a 5V load ON/OFF.',
  juniorPurpose: 'A big helper switch that lets Arduino safely control stronger 5V gadgets!',
  pins: [
    { name: 'VCC / GND', role: '5V coil power from Arduino.' },
    { name: 'IN', role: 'Control signal from Arduino D7.' },
    { name: 'COM / NO', role: 'Low-voltage switched output contacts (5V ONLY).' },
  ],
};

export const MOTOR_CARD: ComponentLessonCard = {
  partType: 'dc-motor',
  name: '5V DC Motor',
  juniorName: 'Spinning Motor',
  purpose: 'Converts electrical power into continuous rotary motion.',
  juniorPurpose: 'Spins around fast like a toy fan or robot wheel!',
  pins: [
    { name: '+', role: 'Positive terminal.' },
    { name: '−', role: 'Negative return terminal.' },
  ],
};

export const RFID_CARD: ComponentLessonCard = {
  partType: 'rfid-rc522',
  name: 'SPI Module (RC522)',
  juniorName: 'SPI Card Reader',
  purpose: 'Demonstrates 3.3V SPI bus wiring (SS, SCK, MOSI) on Arduino Uno.',
  juniorPurpose: 'Shows how fast 4-wire SPI gadgets talk to the Arduino!',
  pins: [
    { name: '3.3V / GND', role: 'Connects to 3.3V (NOT 5V!) and GND.' },
    { name: 'SS (SDA)', role: 'Chip Select to D10.' },
    { name: 'SCK', role: 'SPI Clock to D13.' },
    { name: 'MOSI', role: 'Master-Out Slave-In data to D11.' },
  ],
};

export const MICROSD_CARD: ComponentLessonCard = {
  partType: 'microsd',
  name: 'MicroSD Card Module',
  juniorName: 'Memory Card Module',
  purpose: 'Stores sensor readings and text/CSV log files on a removable memory card via SPI.',
  juniorPurpose: 'Saves your project data onto a tiny memory card so you can open it later!',
  pins: [
    { name: 'VCC / GND', role: '5V module power (with onboard 3.3V regulator) and GND.' },
    { name: 'CS', role: 'Chip Select to D10.' },
    { name: 'SCK', role: 'SPI Clock to D13.' },
    { name: 'MOSI', role: 'Master-Out Slave-In data to D11.' },
    { name: 'MISO', role: 'Master-In Slave-Out data to D12.' },
  ],
};

export const SEVEN_SEG_CARD: ComponentLessonCard = {
  partType: 'seven-seg',
  name: '7-Segment Display',
  juniorName: 'Glowing Number Display',
  purpose: 'Lights segments A–G individually to show crisp digits 0–9.',
  juniorPurpose: 'Lights up little bars to show numbers from 0 to 9 like a scoreboard!',
  pins: [
    { name: 'A–G', role: '7 bar segment pins connected to D2–D8.' },
    { name: 'COM (GND)', role: 'Common cathode return to Arduino GND.' },
  ],
};

export const KEYPAD_CARD: ComponentLessonCard = {
  partType: 'keypad4x4',
  name: '4×4 Matrix Keypad',
  juniorName: '16-Button Number Pad',
  purpose: 'Reads 16 clickable keys (0–9, A–D, *, #) using just 4 row + 4 column pins.',
  juniorPurpose: 'Lets you click 16 buttons like a calculator or secret door lock!',
  pins: [
    { name: 'R1–R4', role: 'Row pins connected to D2–D5.' },
    { name: 'C1–C4', role: 'Column pins connected to D6–D9.' },
  ],
};

export const SHIFT_REG_CARD: ComponentLessonCard = {
  partType: 'shift-74hc595',
  name: 'Shift Register (74HC595)',
  juniorName: 'Pin-Stretcher Chip',
  purpose: 'Converts serial data from 3 Arduino pins into 8 parallel output pins (Q0–Q7).',
  juniorPurpose: 'Turns just 3 Arduino wires into 8 extra outputs!',
  pins: [
    { name: 'VCC / GND', role: '5V power and GND.' },
    { name: 'DS', role: 'Serial Data input from D11.' },
    { name: 'STCP', role: 'Latch pin from D8.' },
    { name: 'SHCP', role: 'Shift Clock from D12.' },
  ],
};

export const L298N_CARD: ComponentLessonCard = {
  partType: 'l298n',
  name: 'Motor Driver (L298N)',
  juniorName: 'Motor Helper Board',
  purpose: 'Dual H-bridge driver that controls DC motor speed (ENA) and direction (IN1/IN2) safely.',
  juniorPurpose: 'Helps the Arduino spin a motor forward, backward, fast, or slow!',
  pins: [
    { name: 'VCC / GND', role: '5V logic power and shared GND.' },
    { name: 'ENA', role: 'PWM speed pin from D9.' },
    { name: 'IN1 / IN2', role: 'Direction pins from D7 and D8.' },
    { name: 'OUT1 / OUT2', role: 'Connects to DC motor terminals.' },
  ],
};

export const STEPPER_CARD: ComponentLessonCard = {
  partType: 'stepper-28byj',
  name: 'Stepper + ULN2003',
  juniorName: 'Exact-Step Motor',
  purpose: 'Geared 4-phase stepper motor with ULN2003 driver for exact angle and position moves.',
  juniorPurpose: 'Turns one tiny exact step at a time—just like clock hands!',
  pins: [
    { name: '5V / GND', role: '5V power supply and GND.' },
    { name: 'IN1–IN4', role: '4 coil control pins from D8–D11.' },
  ],
};

export const RTC_CARD: ComponentLessonCard = {
  partType: 'ds3231',
  name: 'RTC Clock (DS3231)',
  juniorName: 'Real-Time Clock Module',
  purpose: 'Keeps accurate wall-clock time and date over I2C even when main power is off.',
  juniorPurpose: 'Remembers the real time with its own tiny coin battery!',
  pins: [
    { name: '5V / GND', role: 'Power supply and GND.' },
    { name: 'SDA / SCL', role: 'I2C data (A4) and clock (A5) shared with LCD.' },
  ],
};

export const RGB_CARD: ComponentLessonCard = {
  partType: 'rgb-led',
  name: 'RGB LED (Common Cathode)',
  juniorName: 'Rainbow Light (RGB)',
  purpose: 'Combines Red, Green, and Blue emitters inside one 4-pin package.',
  juniorPurpose: 'Mixes Red, Green, and Blue light into any rainbow color!',
  pins: [
    { name: 'R / G / B', role: 'PWM color pins via 220 Ω resistors.' },
    { name: 'GND', role: 'Shared negative return.' },
  ],
};

export function wireStep(id: string, from: string, to: string, color: string, colorName: string, why: string, juniorWhy: string): WireExplanation {
  return { id, from, to, color, colorName, why, juniorWhy };
}

export function ledCircuit(n: number, pin: `D${number}` = 'D9', color: LedColor = 'blue'): CircuitTemplate {
  const p = `e${n}`;
  const pinNum = Number(pin.slice(1));
  return {
    components: [UNO_CARD, makeResCard(), makeLedCard(`${color[0].toUpperCase()}${color.slice(1)} LED`)],
    wireSteps: [
      wireStep('w1', `UNO1 · ${pin}`, 'R1 · 1', '#dc2626', 'Red', `Sends signal from ${pin} into the 220 Ω resistor.`, `Sends power from pin ${pinNum} to the helper resistor.`),
      wireStep('w2', 'R1 · 2', 'LED1 · A (+)', '#d97706', 'Amber', 'Delivers safe current to the LED anode.', 'Gives gentle power to the plus (+) leg of the light.'),
      wireStep('w3', 'LED1 · K (−)', 'UNO1 · GND', '#1e293b', 'Black', 'Returns current safely to ground.', 'Brings electricity back home to GND.'),
    ],
    wiringCheck: {
      requiredPartCounts: { 'arduino-uno': 1, resistor: 1, led: 1 },
      connections: [
        { label: `Pin ${pin} reaches LED A (+) via resistor`, juniorLabel: `Pin ${pinNum} connects to light (+)`, fromType: 'arduino-uno', fromPin: pin, toType: 'led', toPin: 'A', allowViaResistor: true },
        { label: 'LED K (−) returns to GND', juniorLabel: 'Light (−) connects to GND', fromType: 'led', fromPin: 'K', toType: 'arduino-uno', toPin: 'GND1' },
      ],
      mustPassElectricalChecks: true,
    },
    starterParts: () => [
      { id: `${p}_uno`, type: 'arduino-uno', x: 70, y: 190, label: 'UNO1' },
      { id: `${p}_r1`, type: 'resistor', x: 250, y: 78, label: 'R1', props: { resistanceOhms: 220 } },
      { id: `${p}_led`, type: 'led', x: 430, y: 54, label: 'LED1', props: { ledColor: color } },
    ],
    solutionCircuit: () => ({
      parts: [
        { id: `${p}_uno`, type: 'arduino-uno', x: 70, y: 190, label: 'UNO1' },
        { id: `${p}_r1`, type: 'resistor', x: 250, y: 78, label: 'R1', props: { resistanceOhms: 220 } },
        { id: `${p}_led`, type: 'led', x: 430, y: 54, label: 'LED1', props: { ledColor: color } },
      ],
      wires: [
        { id: `${p}_w1`, fromPartId: `${p}_uno`, fromPin: pin, toPartId: `${p}_r1`, toPin: '1', color: '#dc2626' },
        { id: `${p}_w2`, fromPartId: `${p}_r1`, fromPin: '2', toPartId: `${p}_led`, toPin: 'A', color: '#d97706' },
        { id: `${p}_w3`, fromPartId: `${p}_led`, fromPin: 'K', toPartId: `${p}_uno`, toPin: 'GND_TOP', color: '#1e293b' },
      ],
    }),
    defaultBlocks: [{ id: `${p}_b1`, kind: 'led-on', pin: pinNum }, { id: `${p}_b2`, kind: 'wait', ms: 500 }, { id: `${p}_b3`, kind: 'led-off', pin: pinNum }, { id: `${p}_b4`, kind: 'wait', ms: 500 }],
    allowedBlockKinds: ['led-on', 'led-off', 'wait'],
    blockPins: [{ label: `LED (Pin ${pinNum})`, pin: pinNum }],
  };
}

export function buzzerCircuit(n: number, pin: `D${number}` = 'D8'): CircuitTemplate {
  const p = `e${n}`;
  const pinNum = Number(pin.slice(1));
  return {
    components: [UNO_CARD, BUZZER_CARD],
    wireSteps: [
      wireStep('w1', `UNO1 · ${pin}`, 'BZ1 · POS (+)', '#7c3aed', 'Violet', `Sends tone() square wave from ${pin} to the buzzer.`, `Sends music waves from pin ${pinNum} to the buzzer!`),
      wireStep('w2', 'BZ1 · NEG (−)', 'UNO1 · GND', '#1e293b', 'Black', 'Returns current to GND to complete the sound loop.', 'Brings power back home to GND.'),
    ],
    wiringCheck: {
      requiredPartCounts: { 'arduino-uno': 1, buzzer: 1 },
      connections: [
        { label: `Pin ${pin} connects to buzzer POS (+)`, juniorLabel: `Pin ${pinNum} connects to buzzer (+)`, fromType: 'arduino-uno', fromPin: pin, toType: 'buzzer', toPin: 'POS' },
        { label: 'Buzzer NEG (−) connects to GND', juniorLabel: 'Buzzer (−) connects to GND', fromType: 'buzzer', fromPin: 'NEG', toType: 'arduino-uno', toPin: 'GND1' },
      ],
      mustPassElectricalChecks: true,
    },
    starterParts: () => [
      { id: `${p}_uno`, type: 'arduino-uno', x: 70, y: 185, label: 'UNO1' },
      { id: `${p}_bz`, type: 'buzzer', x: 400, y: 65, label: 'BZ1' },
    ],
    solutionCircuit: () => ({
      parts: [
        { id: `${p}_uno`, type: 'arduino-uno', x: 70, y: 185, label: 'UNO1' },
        { id: `${p}_bz`, type: 'buzzer', x: 400, y: 65, label: 'BZ1' },
      ],
      wires: [
        { id: `${p}_w1`, fromPartId: `${p}_uno`, fromPin: pin, toPartId: `${p}_bz`, toPin: 'POS', color: '#7c3aed' },
        { id: `${p}_w2`, fromPartId: `${p}_bz`, fromPin: 'NEG', toPartId: `${p}_uno`, toPin: 'GND_TOP', color: '#1e293b' },
      ],
    }),
    defaultBlocks: [
      { id: `${p}_b1`, kind: 'tone', pin: pinNum, freq: 440 },
      { id: `${p}_b2`, kind: 'wait', ms: 400 },
      { id: `${p}_b3`, kind: 'tone', pin: pinNum, freq: 523 },
      { id: `${p}_b4`, kind: 'wait', ms: 400 },
      { id: `${p}_b5`, kind: 'no-tone', pin: pinNum },
      { id: `${p}_b6`, kind: 'wait', ms: 300 },
    ],
    allowedBlockKinds: ['tone', 'no-tone', 'buzzer-on', 'buzzer-off', 'wait'],
    blockPins: [{ label: `Buzzer (Pin ${pinNum})`, pin: pinNum }],
  };
}

export function potCircuit(n: number, withLed = false, ledPin: `D${number}` = 'D9'): CircuitTemplate {
  const p = `e${n}`;
  const pinNum = Number(ledPin.slice(1));
  const parts: CircuitPart[] = [
    { id: `${p}_uno`, type: 'arduino-uno', x: 80, y: 100, label: 'UNO1' },
    { id: `${p}_pot`, type: 'potentiometer', x: 160, y: 340, label: 'POT1', props: { potPercent: 50 } },
  ];
  const wires: CircuitWire[] = [
    { id: `${p}_w1`, fromPartId: `${p}_uno`, fromPin: '5V', toPartId: `${p}_pot`, toPin: 'VCC', color: '#dc2626' },
    { id: `${p}_w2`, fromPartId: `${p}_pot`, fromPin: 'SIG', toPartId: `${p}_uno`, toPin: 'A0', color: '#7c3aed' },
    { id: `${p}_w3`, fromPartId: `${p}_pot`, fromPin: 'GND', toPartId: `${p}_uno`, toPin: 'GND1', color: '#1e293b' },
  ];
  const wireSteps: WireExplanation[] = [
    wireStep('w1', 'UNO1 · 5V', 'POT1 · VCC', '#dc2626', 'Red', 'Powers the potentiometer resistor track with 5V.', 'Gives 5V power to the turn knob.'),
    wireStep('w2', 'POT1 · SIG', 'UNO1 · A0', '#7c3aed', 'Violet', 'Feeds the adjustable wiper voltage into analog input A0.', 'Sends the knob number into pin A0!'),
    wireStep('w3', 'POT1 · GND', 'UNO1 · GND', '#1e293b', 'Black', 'Ground reference for the potentiometer.', 'Connects the knob back to GND.'),
  ];
  const conns: WiringRequirement['connections'] = [
    { label: 'Potentiometer VCC connects to 5V', juniorLabel: 'Knob VCC connects to 5V', fromType: 'potentiometer', fromPin: 'VCC', toType: 'arduino-uno', toPin: '5V' },
    { label: 'Potentiometer SIG connects to A0', juniorLabel: 'Knob SIG connects to A0', fromType: 'potentiometer', fromPin: 'SIG', toType: 'arduino-uno', toPin: 'A0' },
    { label: 'Potentiometer GND connects to GND', juniorLabel: 'Knob GND connects to GND', fromType: 'potentiometer', fromPin: 'GND', toType: 'arduino-uno', toPin: 'GND1' },
  ];
  const components = [UNO_CARD, POT_CARD];
  const counts: Partial<Record<PartType, number>> = { 'arduino-uno': 1, potentiometer: 1 };

  if (withLed) {
    parts.push(
      { id: `${p}_r1`, type: 'resistor', x: 420, y: 120, label: 'R1', props: { resistanceOhms: 220 } },
      { id: `${p}_led`, type: 'led', x: 460, y: 185, label: 'LED1', props: { ledColor: 'yellow' } }
    );
    wires.push(
      { id: `${p}_w4`, fromPartId: `${p}_uno`, fromPin: ledPin, toPartId: `${p}_r1`, toPin: '1', color: '#d97706' },
      { id: `${p}_w5`, fromPartId: `${p}_r1`, fromPin: '2', toPartId: `${p}_led`, toPin: 'A', color: '#d97706' },
      { id: `${p}_w6`, fromPartId: `${p}_led`, fromPin: 'K', toPartId: `${p}_uno`, toPin: 'GND_TOP', color: '#1e293b' }
    );
    wireSteps.push(
      wireStep('w4', `UNO1 · ${ledPin}`, 'R1 · 1 → LED1 A (+)', '#d97706', 'Amber', `Drives the LED on PWM pin ${ledPin} through R1.`, `Sends brightness power from pin ${pinNum} to the light.`),
      wireStep('w5', 'LED1 · K (−)', 'UNO1 · GND', '#1e293b', 'Black', 'Returns LED current to GND.', 'Connects light (−) back to GND.')
    );
    conns.push(
      { label: `Pin ${ledPin} reaches LED A (+) via resistor`, juniorLabel: `Pin ${pinNum} connects to light (+)`, fromType: 'arduino-uno', fromPin: ledPin, toType: 'led', toPin: 'A', allowViaResistor: true },
      { label: 'LED K (−) returns to GND', juniorLabel: 'Light (−) connects to GND', fromType: 'led', fromPin: 'K', toType: 'arduino-uno', toPin: 'GND1' }
    );
    components.push(makeResCard(), makeLedCard('Yellow LED'));
    counts.resistor = 1;
    counts.led = 1;
  }

  return {
    components,
    wireSteps,
    wiringCheck: { requiredPartCounts: counts, connections: conns, mustPassElectricalChecks: true },
    starterParts: () => parts.map((x) => ({ ...x })),
    solutionCircuit: () => ({ parts: parts.map((x) => ({ ...x })), wires }),
    defaultBlocks: withLed
      ? [{ id: `${p}_b1`, kind: 'led-on', pin: pinNum }, { id: `${p}_b2`, kind: 'wait', ms: 500 }, { id: `${p}_b3`, kind: 'led-off', pin: pinNum }, { id: `${p}_b4`, kind: 'wait', ms: 500 }]
      : [{ id: `${p}_b1`, kind: 'led-on', pin: 13 }, { id: `${p}_b2`, kind: 'wait', ms: 500 }],
    allowedBlockKinds: ['led-on', 'led-off', 'wait'],
    blockPins: [{ label: withLed ? `LED (Pin ${pinNum})` : 'Onboard LED (13)', pin: withLed ? pinNum : 13 }],
  };
}

export function potRgbCircuit(n: number): CircuitTemplate {
  const p = `e${n}`;
  const parts: CircuitPart[] = [
    { id: `${p}_uno`, type: 'arduino-uno', x: 70, y: 150, label: 'UNO1' },
    { id: `${p}_pot`, type: 'potentiometer', x: 140, y: 380, label: 'POT1', props: { potPercent: 40 } },
    { id: `${p}_r1`, type: 'resistor', x: 250, y: 40, label: 'R1', props: { resistanceOhms: 220 } },
    { id: `${p}_r2`, type: 'resistor', x: 250, y: 86, label: 'R2', props: { resistanceOhms: 220 } },
    { id: `${p}_r3`, type: 'resistor', x: 250, y: 132, label: 'R3', props: { resistanceOhms: 220 } },
    { id: `${p}_rgb`, type: 'rgb-led', x: 460, y: 50, label: 'RGB1' },
  ];
  const wires: CircuitWire[] = [
    { id: `${p}_w1`, fromPartId: `${p}_uno`, fromPin: '5V', toPartId: `${p}_pot`, toPin: 'VCC', color: '#dc2626' },
    { id: `${p}_w2`, fromPartId: `${p}_pot`, fromPin: 'SIG', toPartId: `${p}_uno`, toPin: 'A0', color: '#7c3aed' },
    { id: `${p}_w3`, fromPartId: `${p}_pot`, fromPin: 'GND', toPartId: `${p}_uno`, toPin: 'GND1', color: '#1e293b' },
    { id: `${p}_w4`, fromPartId: `${p}_uno`, fromPin: 'D9', toPartId: `${p}_r1`, toPin: '1', color: '#dc2626' },
    { id: `${p}_w5`, fromPartId: `${p}_r1`, fromPin: '2', toPartId: `${p}_rgb`, toPin: 'R', color: '#dc2626' },
    { id: `${p}_w6`, fromPartId: `${p}_uno`, fromPin: 'D10', toPartId: `${p}_r2`, toPin: '1', color: '#16a34a' },
    { id: `${p}_w7`, fromPartId: `${p}_r2`, fromPin: '2', toPartId: `${p}_rgb`, toPin: 'G', color: '#16a34a' },
    { id: `${p}_w8`, fromPartId: `${p}_uno`, fromPin: 'D11', toPartId: `${p}_r3`, toPin: '1', color: '#0284c7' },
    { id: `${p}_w9`, fromPartId: `${p}_r3`, fromPin: '2', toPartId: `${p}_rgb`, toPin: 'B', color: '#0284c7' },
    { id: `${p}_w10`, fromPartId: `${p}_rgb`, fromPin: 'GND', toPartId: `${p}_uno`, toPin: 'GND_TOP', color: '#1e293b' },
  ];
  return {
    components: [UNO_CARD, POT_CARD, makeResCard('3× 220 Ω'), RGB_CARD],
    wireSteps: [
      wireStep('w1', 'POT1 · VCC / SIG / GND', 'UNO1 · 5V / A0 / GND', '#7c3aed', 'Violet', 'Reads dial position (0–1023) on A0.', 'Lets the Arduino read your turn knob!'),
      wireStep('w2', 'UNO1 · D9/D10/D11', 'R1–R3 → RGB1 R/G/B', '#dc2626', 'Red/Green/Blue', 'Drives each RGB channel safely via 220 Ω resistors.', 'Connects Red, Green, and Blue legs safely.'),
      wireStep('w3', 'RGB1 · GND', 'UNO1 · GND', '#1e293b', 'Black', 'Shared common-cathode ground return.', 'Brings power back home to GND.'),
    ],
    wiringCheck: {
      requiredPartCounts: { 'arduino-uno': 1, potentiometer: 1, resistor: 3, 'rgb-led': 1 },
      connections: [
        { label: 'Potentiometer SIG connects to A0', juniorLabel: 'Knob SIG connects to A0', fromType: 'potentiometer', fromPin: 'SIG', toType: 'arduino-uno', toPin: 'A0' },
        { label: 'D9 reaches RGB R via resistor', juniorLabel: 'Pin 9 connects to R', fromType: 'arduino-uno', fromPin: 'D9', toType: 'rgb-led', toPin: 'R', allowViaResistor: true },
        { label: 'D10 reaches RGB G via resistor', juniorLabel: 'Pin 10 connects to G', fromType: 'arduino-uno', fromPin: 'D10', toType: 'rgb-led', toPin: 'G', allowViaResistor: true },
        { label: 'D11 reaches RGB B via resistor', juniorLabel: 'Pin 11 connects to B', fromType: 'arduino-uno', fromPin: 'D11', toType: 'rgb-led', toPin: 'B', allowViaResistor: true },
        { label: 'RGB GND connects to GND', juniorLabel: 'RGB GND connects to GND', fromType: 'rgb-led', fromPin: 'GND', toType: 'arduino-uno', toPin: 'GND1' },
      ],
      mustPassElectricalChecks: true,
    },
    starterParts: () => parts.map((x) => ({ ...x })),
    solutionCircuit: () => ({ parts: parts.map((x) => ({ ...x })), wires }),
    defaultBlocks: [
      { id: `${p}_b1`, kind: 'rgb-color', colorName: 'Red' },
      { id: `${p}_b2`, kind: 'wait', ms: 600 },
      { id: `${p}_b3`, kind: 'rgb-color', colorName: 'Green' },
      { id: `${p}_b4`, kind: 'wait', ms: 600 },
      { id: `${p}_b5`, kind: 'rgb-color', colorName: 'Blue' },
      { id: `${p}_b6`, kind: 'wait', ms: 600 },
    ],
    allowedBlockKinds: ['rgb-color', 'wait'],
    blockPins: [{ label: 'RGB (D9–D11)', pin: 9 }],
  };
}

export function ldrCircuit(n: number, withLed = false): CircuitTemplate {
  const p = `e${n}`;
  const parts: CircuitPart[] = [
    { id: `${p}_uno`, type: 'arduino-uno', x: 70, y: 120, label: 'UNO1' },
    { id: `${p}_ldr`, type: 'ldr', x: 140, y: 345, label: 'LDR1' },
    { id: `${p}_rpull`, type: 'resistor', x: 255, y: 375, label: 'R1', props: { resistanceOhms: 10000 } },
  ];
  const wires: CircuitWire[] = [
    { id: `${p}_w1`, fromPartId: `${p}_uno`, fromPin: '5V', toPartId: `${p}_ldr`, toPin: '1', color: '#dc2626' },
    { id: `${p}_w2`, fromPartId: `${p}_ldr`, fromPin: '2', toPartId: `${p}_uno`, toPin: 'A0', color: '#7c3aed' },
    { id: `${p}_w3`, fromPartId: `${p}_ldr`, fromPin: '2', toPartId: `${p}_rpull`, toPin: '1', color: '#d97706' },
    { id: `${p}_w4`, fromPartId: `${p}_rpull`, fromPin: '2', toPartId: `${p}_uno`, toPin: 'GND1', color: '#1e293b' },
  ];
  const wireSteps: WireExplanation[] = [
    wireStep('w1', 'UNO1 · 5V', 'LDR1 · 1', '#dc2626', 'Red', 'Supplies 5V to the top of the light voltage divider.', 'Gives 5V power to the light sensor.'),
    wireStep('w2', 'LDR1 · 2', 'UNO1 · A0', '#7c3aed', 'Violet', 'Reads changing light voltage on analog input A0.', 'Sends the room brightness to pin A0!'),
    wireStep('w3', 'LDR1 · 2', 'R1 (10 kΩ) · 1 → GND', '#1e293b', 'Black', 'Forms a voltage divider so A0 changes smoothly with light.', 'Completes the divider down to GND.'),
  ];
  const conns: WiringRequirement['connections'] = [
    { label: 'LDR pin 1 connects to 5V', juniorLabel: 'Light sensor pin 1 connects to 5V', fromType: 'ldr', fromPin: '1', toType: 'arduino-uno', toPin: '5V' },
    { label: 'LDR pin 2 connects to A0', juniorLabel: 'Light sensor pin 2 connects to A0', fromType: 'ldr', fromPin: '2', toType: 'arduino-uno', toPin: 'A0' },
  ];
  const components = [UNO_CARD, LDR_CARD, makeResCard('10 kΩ', 'Pull-down resistor forming a voltage divider with the LDR.')];
  const counts: Partial<Record<PartType, number>> = { 'arduino-uno': 1, ldr: 1, resistor: 1 };

  if (withLed) {
    parts.push(
      { id: `${p}_rled`, type: 'resistor', x: 380, y: 65, label: 'R2', props: { resistanceOhms: 220 } },
      { id: `${p}_led`, type: 'led', x: 500, y: 40, label: 'LED1', props: { ledColor: 'yellow' } }
    );
    wires.push(
      { id: `${p}_w5`, fromPartId: `${p}_uno`, fromPin: 'D9', toPartId: `${p}_rled`, toPin: '1', color: '#0284c7' },
      { id: `${p}_w6`, fromPartId: `${p}_rled`, fromPin: '2', toPartId: `${p}_led`, toPin: 'A', color: '#0284c7' },
      { id: `${p}_w7`, fromPartId: `${p}_led`, fromPin: 'K', toPartId: `${p}_uno`, toPin: 'GND_TOP', color: '#1e293b' }
    );
    wireSteps.push(wireStep('w4', 'UNO1 · D9', 'R2 (220 Ω) → LED1 A (+) → GND', '#0284c7', 'Blue', 'PWM night-lamp output LED controlled by room brightness.', 'Connects the night lamp light to pin 9!'));
    conns.push(
      { label: 'Pin D9 reaches LED A (+) via resistor', juniorLabel: 'Pin 9 connects to light (+)', fromType: 'arduino-uno', fromPin: 'D9', toType: 'led', toPin: 'A', allowViaResistor: true },
      { label: 'LED K (−) returns to GND', juniorLabel: 'Light (−) connects to GND', fromType: 'led', fromPin: 'K', toType: 'arduino-uno', toPin: 'GND1' }
    );
    components.push(makeResCard('220 Ω'), makeLedCard('Night Lamp LED'));
    counts.resistor = 2;
    counts.led = 1;
  }

  return {
    components,
    wireSteps,
    wiringCheck: { requiredPartCounts: counts, connections: conns, mustPassElectricalChecks: true },
    starterParts: () => parts.map((x) => ({ ...x })),
    solutionCircuit: () => ({ parts: parts.map((x) => ({ ...x })), wires }),
    defaultBlocks: [{ id: `${p}_b1`, kind: 'led-on', pin: withLed ? 9 : 13 }, { id: `${p}_b2`, kind: 'wait', ms: 500 }],
    allowedBlockKinds: ['led-on', 'led-off', 'wait'],
    blockPins: [{ label: withLed ? 'Lamp (Pin 9)' : 'Status LED (13)', pin: withLed ? 9 : 13 }],
  };
}

export function dhtCircuit(n: number, withBuzzer = false): CircuitTemplate {
  const p = `e${n}`;
  const parts: CircuitPart[] = [
    { id: `${p}_uno`, type: 'arduino-uno', x: 80, y: 120, label: 'UNO1' },
    { id: `${p}_dht`, type: 'dht22', x: 420, y: 60, label: 'DHT1', props: { tempC: 24, humidityPct: 55 } },
    { id: `${p}_r1`, type: 'resistor', x: 420, y: 205, label: 'R1', props: { resistanceOhms: 220 } },
    { id: `${p}_led`, type: 'led', x: 545, y: 175, label: 'LED1', props: { ledColor: 'red' } },
  ];
  const wires: CircuitWire[] = [
    { id: `${p}_w1`, fromPartId: `${p}_uno`, fromPin: '5V', toPartId: `${p}_dht`, toPin: 'VCC', color: '#dc2626' },
    { id: `${p}_w2`, fromPartId: `${p}_dht`, fromPin: 'DATA', toPartId: `${p}_uno`, toPin: 'D4', color: '#0284c7' },
    { id: `${p}_w3`, fromPartId: `${p}_dht`, fromPin: 'GND', toPartId: `${p}_uno`, toPin: 'GND1', color: '#1e293b' },
    { id: `${p}_w4`, fromPartId: `${p}_uno`, fromPin: 'D13', toPartId: `${p}_r1`, toPin: '1', color: '#d97706' },
    { id: `${p}_w5`, fromPartId: `${p}_r1`, fromPin: '2', toPartId: `${p}_led`, toPin: 'A', color: '#d97706' },
    { id: `${p}_w6`, fromPartId: `${p}_led`, fromPin: 'K', toPartId: `${p}_uno`, toPin: 'GND_TOP', color: '#1e293b' },
  ];
  const wireSteps: WireExplanation[] = [
    wireStep('w1', 'UNO1 · 5V', 'DHT1 · VCC', '#dc2626', 'Red', 'Supplies 5V power to the DHT22.', 'Powers up the weather sensor.'),
    wireStep('w2', 'DHT1 · DATA', 'UNO1 · D4', '#0284c7', 'Blue', 'Digital data line read by the DHT library.', 'Sends temperature messages to pin 4.'),
    wireStep('w3', 'DHT1 · GND', 'UNO1 · GND', '#1e293b', 'Black', 'Ground return for DHT22.', 'Connects weather sensor to GND.'),
    wireStep('w4', 'UNO1 · D13', 'R1 → LED1 A (+) → GND', '#d97706', 'Amber', 'Alert LED lights when temperature exceeds threshold.', 'Connects the warning red light to pin 13.'),
  ];
  const conns: WiringRequirement['connections'] = [
    { label: 'DHT22 VCC connects to 5V', juniorLabel: 'Sensor VCC to 5V', fromType: 'dht22', fromPin: 'VCC', toType: 'arduino-uno', toPin: '5V' },
    { label: 'DHT22 DATA connects to D4', juniorLabel: 'Sensor DATA to D4', fromType: 'dht22', fromPin: 'DATA', toType: 'arduino-uno', toPin: 'D4' },
    { label: 'DHT22 GND connects to GND', juniorLabel: 'Sensor GND to GND', fromType: 'dht22', fromPin: 'GND', toType: 'arduino-uno', toPin: 'GND1' },
    { label: 'Pin D13 reaches LED A (+) via resistor', juniorLabel: 'Pin 13 connects to light (+)', fromType: 'arduino-uno', fromPin: 'D13', toType: 'led', toPin: 'A', allowViaResistor: true },
    { label: 'LED K (−) returns to GND', juniorLabel: 'Light (−) connects to GND', fromType: 'led', fromPin: 'K', toType: 'arduino-uno', toPin: 'GND1' },
  ];
  const components = [UNO_CARD, DHT_CARD, makeResCard(), makeLedCard('Alert LED')];
  const counts: Partial<Record<PartType, number>> = { 'arduino-uno': 1, dht22: 1, resistor: 1, led: 1 };

  if (withBuzzer) {
    parts.push({ id: `${p}_bz`, type: 'buzzer', x: 525, y: 295, label: 'BZ1' });
    wires.push(
      { id: `${p}_w7`, fromPartId: `${p}_uno`, fromPin: 'D8', toPartId: `${p}_bz`, toPin: 'POS', color: '#7c3aed' },
      { id: `${p}_w8`, fromPartId: `${p}_bz`, fromPin: 'NEG', toPartId: `${p}_uno`, toPin: 'GND2', color: '#1e293b' }
    );
    wireSteps.push(wireStep('w5', 'UNO1 · D8', 'BZ1 · POS (+) → GND', '#7c3aed', 'Violet', 'Sounds an alarm beep if temperature gets too high.', 'Adds a loud alarm beep on pin 8!'));
    conns.push(
      { label: 'Pin D8 connects to buzzer POS (+)', juniorLabel: 'Pin 8 to buzzer (+)', fromType: 'arduino-uno', fromPin: 'D8', toType: 'buzzer', toPin: 'POS' },
      { label: 'Buzzer NEG (−) connects to GND', juniorLabel: 'Buzzer (−) to GND', fromType: 'buzzer', fromPin: 'NEG', toType: 'arduino-uno', toPin: 'GND1' }
    );
    components.push(BUZZER_CARD);
    counts.buzzer = 1;
  }

  return {
    components,
    wireSteps,
    wiringCheck: { requiredPartCounts: counts, connections: conns, mustPassElectricalChecks: true },
    starterParts: () => parts.map((x) => ({ ...x })),
    solutionCircuit: () => ({ parts: parts.map((x) => ({ ...x })), wires }),
    defaultBlocks: withBuzzer
      ? [{ id: `${p}_b1`, kind: 'led-on', pin: 13 }, { id: `${p}_b2`, kind: 'buzzer-on', pin: 8 }, { id: `${p}_b3`, kind: 'wait', ms: 500 }, { id: `${p}_b4`, kind: 'buzzer-off', pin: 8 }, { id: `${p}_b5`, kind: 'led-off', pin: 13 }]
      : [{ id: `${p}_b1`, kind: 'led-on', pin: 13 }, { id: `${p}_b2`, kind: 'wait', ms: 500 }],
    allowedBlockKinds: withBuzzer ? ['led-on', 'led-off', 'buzzer-on', 'buzzer-off', 'wait'] : ['led-on', 'led-off', 'wait'],
    blockPins: withBuzzer ? [{ label: 'LED (13)', pin: 13 }, { label: 'Buzzer (8)', pin: 8 }] : [{ label: 'LED (13)', pin: 13 }],
  };
}

export function ultrasonicCircuit(n: number, opts?: { buzzer?: boolean; servo?: boolean }): CircuitTemplate {
  const p = `e${n}`;
  const parts: CircuitPart[] = [
    { id: `${p}_uno`, type: 'arduino-uno', x: 70, y: 165, label: 'UNO1' },
    { id: `${p}_us`, type: 'hcsr04', x: 245, y: 38, label: 'US1', props: { distanceCm: 65 } },
  ];
  const wires: CircuitWire[] = [
    { id: `${p}_w1`, fromPartId: `${p}_uno`, fromPin: '5V', toPartId: `${p}_us`, toPin: 'VCC', color: '#dc2626' },
    { id: `${p}_w2`, fromPartId: `${p}_uno`, fromPin: 'D9', toPartId: `${p}_us`, toPin: 'TRIG', color: '#0284c7' },
    { id: `${p}_w3`, fromPartId: `${p}_us`, fromPin: 'ECHO', toPartId: `${p}_uno`, toPin: 'D10', color: '#16a34a' },
    { id: `${p}_w4`, fromPartId: `${p}_us`, fromPin: 'GND', toPartId: `${p}_uno`, toPin: 'GND_TOP', color: '#1e293b' },
  ];
  const wireSteps: WireExplanation[] = [
    wireStep('w1', 'UNO1 · 5V', 'US1 · VCC', '#dc2626', 'Red', 'Powers the HC-SR04 ultrasonic sensor.', 'Gives 5V power to the distance sensor.'),
    wireStep('w2', 'UNO1 · D9', 'US1 · TRIG', '#0284c7', 'Blue', 'Triggers a 10 µs ultrasonic ping.', 'Tells the sensor to send a sound ping.'),
    wireStep('w3', 'US1 · ECHO', 'UNO1 · D10', '#16a34a', 'Green', 'Measures the echo pulse return time.', 'Listens for the bouncing sound echo!'),
    wireStep('w4', 'US1 · GND', 'UNO1 · GND', '#1e293b', 'Black', 'Completes the sensor power loop.', 'Connects the sensor to GND.'),
  ];
  const conns: WiringRequirement['connections'] = [
    { label: 'HC-SR04 VCC connects to 5V', juniorLabel: 'Sensor VCC to 5V', fromType: 'hcsr04', fromPin: 'VCC', toType: 'arduino-uno', toPin: '5V' },
    { label: 'HC-SR04 TRIG connects to D9', juniorLabel: 'Sensor TRIG to D9', fromType: 'hcsr04', fromPin: 'TRIG', toType: 'arduino-uno', toPin: 'D9' },
    { label: 'HC-SR04 ECHO connects to D10', juniorLabel: 'Sensor ECHO to D10', fromType: 'hcsr04', fromPin: 'ECHO', toType: 'arduino-uno', toPin: 'D10' },
    { label: 'HC-SR04 GND connects to GND', juniorLabel: 'Sensor GND to GND', fromType: 'hcsr04', fromPin: 'GND', toType: 'arduino-uno', toPin: 'GND1' },
  ];
  const components = [UNO_CARD, HCSR04_CARD];
  const counts: Partial<Record<PartType, number>> = { 'arduino-uno': 1, hcsr04: 1 };

  if (opts?.buzzer) {
    parts.push({ id: `${p}_bz`, type: 'buzzer', x: 450, y: 120, label: 'BZ1' });
    wires.push(
      { id: `${p}_w5`, fromPartId: `${p}_uno`, fromPin: 'D8', toPartId: `${p}_bz`, toPin: 'POS', color: '#7c3aed' },
      { id: `${p}_w6`, fromPartId: `${p}_bz`, fromPin: 'NEG', toPartId: `${p}_uno`, toPin: 'GND1', color: '#1e293b' }
    );
    wireSteps.push(wireStep('w5', 'UNO1 · D8', 'BZ1 · POS (+) → GND', '#7c3aed', 'Violet', 'Sounds faster warning beeps when an object gets close.', 'Beeps when something comes near!'));
    conns.push(
      { label: 'Pin D8 connects to buzzer POS (+)', juniorLabel: 'Pin 8 to buzzer (+)', fromType: 'arduino-uno', fromPin: 'D8', toType: 'buzzer', toPin: 'POS' },
      { label: 'Buzzer NEG (−) connects to GND', juniorLabel: 'Buzzer (−) to GND', fromType: 'buzzer', fromPin: 'NEG', toType: 'arduino-uno', toPin: 'GND1' }
    );
    components.push(BUZZER_CARD);
    counts.buzzer = 1;
  }

  if (opts?.servo) {
    parts.push({ id: `${p}_srv`, type: 'servo', x: 450, y: 225, label: 'SRV1', props: { servoAngle: 90 } });
    wires.push(
      { id: `${p}_w7`, fromPartId: `${p}_uno`, fromPin: '5V', toPartId: `${p}_srv`, toPin: 'VCC', color: '#dc2626' },
      { id: `${p}_w8`, fromPartId: `${p}_uno`, fromPin: 'D6', toPartId: `${p}_srv`, toPin: 'SIG', color: '#d97706' },
      { id: `${p}_w9`, fromPartId: `${p}_srv`, fromPin: 'GND', toPartId: `${p}_uno`, toPin: 'GND2', color: '#1e293b' }
    );
    wireSteps.push(wireStep('w5', 'UNO1 · D6 / 5V / GND', 'SRV1 · SIG / 5V / GND', '#d97706', 'Amber', 'Opens the servo gate when an object approaches.', 'Turns the robot arm gate when something is close!'));
    conns.push(
      { label: 'Servo 5V connects to 5V', juniorLabel: 'Servo 5V to 5V', fromType: 'servo', fromPin: 'VCC', toType: 'arduino-uno', toPin: '5V' },
      { label: 'Servo SIG connects to D6', juniorLabel: 'Servo SIG to D6', fromType: 'servo', fromPin: 'SIG', toType: 'arduino-uno', toPin: 'D6' },
      { label: 'Servo GND connects to GND', juniorLabel: 'Servo GND to GND', fromType: 'servo', fromPin: 'GND', toType: 'arduino-uno', toPin: 'GND1' }
    );
    components.push(SERVO_CARD);
    counts.servo = 1;
  }

  return {
    components,
    wireSteps,
    wiringCheck: { requiredPartCounts: counts, connections: conns, mustPassElectricalChecks: true },
    starterParts: () => parts.map((x) => ({ ...x })),
    solutionCircuit: () => ({ parts: parts.map((x) => ({ ...x })), wires }),
    defaultBlocks: opts?.buzzer
      ? [{ id: `${p}_b1`, kind: 'tone', pin: 8, freq: 880 }, { id: `${p}_b2`, kind: 'wait', ms: 300 }, { id: `${p}_b3`, kind: 'no-tone', pin: 8 }, { id: `${p}_b4`, kind: 'wait', ms: 300 }]
      : [{ id: `${p}_b1`, kind: 'led-on', pin: 13 }, { id: `${p}_b2`, kind: 'wait', ms: 500 }],
    allowedBlockKinds: opts?.buzzer ? ['tone', 'no-tone', 'buzzer-on', 'buzzer-off', 'wait'] : ['led-on', 'led-off', 'wait'],
    blockPins: opts?.buzzer ? [{ label: 'Buzzer (8)', pin: 8 }] : [{ label: 'Status LED (13)', pin: 13 }],
  };
}

export function digitalSensorCircuit(
  n: number,
  sensorType: 'pir' | 'ir-sensor',
  sensorPin: `D${number}`,
  withBuzzer = false
): CircuitTemplate {
  const p = `e${n}`;
  const isPir = sensorType === 'pir';
  const parts: CircuitPart[] = [
    { id: `${p}_uno`, type: 'arduino-uno', x: 70, y: 155, label: 'UNO1' },
    { id: `${p}_sen`, type: sensorType, x: 400, y: 40, label: isPir ? 'PIR1' : 'IR1', props: { detected: false } },
    { id: `${p}_r1`, type: 'resistor', x: 400, y: 175, label: 'R1', props: { resistanceOhms: 220 } },
    { id: `${p}_led`, type: 'led', x: 525, y: 150, label: 'LED1', props: { ledColor: isPir ? 'green' : 'red' } },
  ];
  const wires: CircuitWire[] = [
    { id: `${p}_w1`, fromPartId: `${p}_uno`, fromPin: '5V', toPartId: `${p}_sen`, toPin: 'VCC', color: '#dc2626' },
    { id: `${p}_w2`, fromPartId: `${p}_sen`, fromPin: 'OUT', toPartId: `${p}_uno`, toPin: sensorPin, color: '#0284c7' },
    { id: `${p}_w3`, fromPartId: `${p}_sen`, fromPin: 'GND', toPartId: `${p}_uno`, toPin: 'GND1', color: '#1e293b' },
    { id: `${p}_w4`, fromPartId: `${p}_uno`, fromPin: 'D13', toPartId: `${p}_r1`, toPin: '1', color: '#d97706' },
    { id: `${p}_w5`, fromPartId: `${p}_r1`, fromPin: '2', toPartId: `${p}_led`, toPin: 'A', color: '#d97706' },
    { id: `${p}_w6`, fromPartId: `${p}_led`, fromPin: 'K', toPartId: `${p}_uno`, toPin: 'GND_TOP', color: '#1e293b' },
  ];
  const conns: WiringRequirement['connections'] = [
    { label: `${isPir ? 'PIR' : 'IR'} VCC connects to 5V`, juniorLabel: 'Sensor VCC to 5V', fromType: sensorType, fromPin: 'VCC', toType: 'arduino-uno', toPin: '5V' },
    { label: `${isPir ? 'PIR' : 'IR'} OUT connects to ${sensorPin}`, juniorLabel: `Sensor OUT to ${sensorPin}`, fromType: sensorType, fromPin: 'OUT', toType: 'arduino-uno', toPin: sensorPin },
    { label: `${isPir ? 'PIR' : 'IR'} GND connects to GND`, juniorLabel: 'Sensor GND to GND', fromType: sensorType, fromPin: 'GND', toType: 'arduino-uno', toPin: 'GND1' },
    { label: 'Pin D13 reaches LED A (+) via resistor', juniorLabel: 'Pin 13 to light (+)', fromType: 'arduino-uno', fromPin: 'D13', toType: 'led', toPin: 'A', allowViaResistor: true },
    { label: 'LED K (−) returns to GND', juniorLabel: 'Light (−) to GND', fromType: 'led', fromPin: 'K', toType: 'arduino-uno', toPin: 'GND1' },
  ];
  const wireSteps: WireExplanation[] = [
    wireStep('w1', `UNO1 · 5V`, `${isPir ? 'PIR1' : 'IR1'} · VCC`, '#dc2626', 'Red', 'Powers the sensor module at 5V.', 'Gives power to the sensor.'),
    wireStep('w2', `${isPir ? 'PIR1' : 'IR1'} · OUT`, `UNO1 · ${sensorPin}`, '#0284c7', 'Blue', `Sends digital detection signal to ${sensorPin}.`, `Tells pin ${sensorPin} when something is spotted!`),
    wireStep('w3', `${isPir ? 'PIR1' : 'IR1'} · GND`, 'UNO1 · GND', '#1e293b', 'Black', 'Ground return for sensor.', 'Connects sensor to GND.'),
    wireStep('w4', 'UNO1 · D13', 'R1 → LED1 A (+) → GND', '#d97706', 'Amber', 'Lights indicator LED when triggered.', 'Turns on the light when triggered!'),
  ];
  const components = [UNO_CARD, isPir ? PIR_CARD : IR_CARD, makeResCard(), makeLedCard('Indicator LED')];
  const counts: Partial<Record<PartType, number>> = { 'arduino-uno': 1, [sensorType]: 1, resistor: 1, led: 1 };

  if (withBuzzer) {
    parts.push({ id: `${p}_bz`, type: 'buzzer', x: 495, y: 275, label: 'BZ1' });
    wires.push(
      { id: `${p}_w7`, fromPartId: `${p}_uno`, fromPin: 'D8', toPartId: `${p}_bz`, toPin: 'POS', color: '#7c3aed' },
      { id: `${p}_w8`, fromPartId: `${p}_bz`, fromPin: 'NEG', toPartId: `${p}_uno`, toPin: 'GND2', color: '#1e293b' }
    );
    wireSteps.push(wireStep('w5', 'UNO1 · D8', 'BZ1 · POS (+) → GND', '#7c3aed', 'Violet', 'Sounds alarm buzzer when sensor triggers.', 'Makes an alarm beep on pin 8!'));
    conns.push(
      { label: 'Pin D8 connects to buzzer POS (+)', juniorLabel: 'Pin 8 to buzzer (+)', fromType: 'arduino-uno', fromPin: 'D8', toType: 'buzzer', toPin: 'POS' },
      { label: 'Buzzer NEG (−) connects to GND', juniorLabel: 'Buzzer (−) to GND', fromType: 'buzzer', fromPin: 'NEG', toType: 'arduino-uno', toPin: 'GND1' }
    );
    components.push(BUZZER_CARD);
    counts.buzzer = 1;
  }

  return {
    components,
    wireSteps,
    wiringCheck: { requiredPartCounts: counts, connections: conns, mustPassElectricalChecks: true },
    starterParts: () => parts.map((x) => ({ ...x })),
    solutionCircuit: () => ({ parts: parts.map((x) => ({ ...x })), wires }),
    defaultBlocks: withBuzzer
      ? [{ id: `${p}_b1`, kind: 'led-on', pin: 13 }, { id: `${p}_b2`, kind: 'buzzer-on', pin: 8 }, { id: `${p}_b3`, kind: 'wait', ms: 400 }, { id: `${p}_b4`, kind: 'buzzer-off', pin: 8 }, { id: `${p}_b5`, kind: 'led-off', pin: 13 }]
      : [{ id: `${p}_b1`, kind: 'led-on', pin: 13 }, { id: `${p}_b2`, kind: 'wait', ms: 500 }, { id: `${p}_b3`, kind: 'led-off', pin: 13 }],
    allowedBlockKinds: withBuzzer ? ['led-on', 'led-off', 'buzzer-on', 'buzzer-off', 'wait'] : ['led-on', 'led-off', 'wait'],
    blockPins: withBuzzer ? [{ label: 'LED (13)', pin: 13 }, { label: 'Buzzer (8)', pin: 8 }] : [{ label: 'LED (13)', pin: 13 }],
  };
}

export function servoCircuit(n: number, withPot = false): CircuitTemplate {
  const p = `e${n}`;
  const parts: CircuitPart[] = [
    { id: `${p}_uno`, type: 'arduino-uno', x: 70, y: 155, label: 'UNO1' },
    { id: `${p}_srv`, type: 'servo', x: 420, y: 65, label: 'SRV1', props: { servoAngle: 90 } },
  ];
  const wires: CircuitWire[] = [
    { id: `${p}_w1`, fromPartId: `${p}_uno`, fromPin: '5V', toPartId: `${p}_srv`, toPin: 'VCC', color: '#dc2626' },
    { id: `${p}_w2`, fromPartId: `${p}_uno`, fromPin: 'D9', toPartId: `${p}_srv`, toPin: 'SIG', color: '#d97706' },
    { id: `${p}_w3`, fromPartId: `${p}_srv`, fromPin: 'GND', toPartId: `${p}_uno`, toPin: 'GND_TOP', color: '#1e293b' },
  ];
  const wireSteps: WireExplanation[] = [
    wireStep('w1', 'UNO1 · 5V', 'SRV1 · 5V', '#dc2626', 'Red', 'Supplies 5V power to the servo motor.', 'Gives 5V power to the robot arm.'),
    wireStep('w2', 'UNO1 · D9', 'SRV1 · SIG', '#d97706', 'Amber', 'Sends PWM angle pulses (0°–180°).', 'Tells the arm what angle to point!'),
    wireStep('w3', 'SRV1 · GND', 'UNO1 · GND', '#1e293b', 'Black', 'Returns servo current to GND.', 'Connects arm back to GND.'),
  ];
  const conns: WiringRequirement['connections'] = [
    { label: 'Servo 5V connects to 5V', juniorLabel: 'Servo 5V to 5V', fromType: 'servo', fromPin: 'VCC', toType: 'arduino-uno', toPin: '5V' },
    { label: 'Servo SIG connects to D9', juniorLabel: 'Servo SIG to D9', fromType: 'servo', fromPin: 'SIG', toType: 'arduino-uno', toPin: 'D9' },
    { label: 'Servo GND connects to GND', juniorLabel: 'Servo GND to GND', fromType: 'servo', fromPin: 'GND', toType: 'arduino-uno', toPin: 'GND1' },
  ];
  const components = [UNO_CARD, SERVO_CARD];
  const counts: Partial<Record<PartType, number>> = { 'arduino-uno': 1, servo: 1 };

  if (withPot) {
    parts.push({ id: `${p}_pot`, type: 'potentiometer', x: 435, y: 235, label: 'POT1', props: { potPercent: 50 } });
    wires.push(
      { id: `${p}_w4`, fromPartId: `${p}_uno`, fromPin: '5V', toPartId: `${p}_pot`, toPin: 'VCC', color: '#dc2626' },
      { id: `${p}_w5`, fromPartId: `${p}_pot`, fromPin: 'SIG', toPartId: `${p}_uno`, toPin: 'A0', color: '#7c3aed' },
      { id: `${p}_w6`, fromPartId: `${p}_pot`, fromPin: 'GND', toPartId: `${p}_uno`, toPin: 'GND1', color: '#1e293b' }
    );
    wireSteps.push(wireStep('w4', 'POT1 · VCC / SIG / GND', 'UNO1 · 5V / A0 / GND', '#7c3aed', 'Violet', 'Maps knob reading (0–1023) to servo angle (0–180°).', 'Turn the knob to steer the robot arm!'));
    conns.push(
      { label: 'Potentiometer SIG connects to A0', juniorLabel: 'Knob SIG to A0', fromType: 'potentiometer', fromPin: 'SIG', toType: 'arduino-uno', toPin: 'A0' }
    );
    components.push(POT_CARD);
    counts.potentiometer = 1;
  }

  return {
    components,
    wireSteps,
    wiringCheck: { requiredPartCounts: counts, connections: conns, mustPassElectricalChecks: true },
    starterParts: () => parts.map((x) => ({ ...x })),
    solutionCircuit: () => ({ parts: parts.map((x) => ({ ...x })), wires }),
    defaultBlocks: [{ id: `${p}_b1`, kind: 'led-on', pin: 13 }, { id: `${p}_b2`, kind: 'wait', ms: 500 }],
    allowedBlockKinds: ['led-on', 'led-off', 'wait'],
    blockPins: [{ label: 'Status LED (13)', pin: 13 }],
  };
}

export function lcdCircuit(n: number, withPot = false): CircuitTemplate {
  const p = `e${n}`;
  const parts: CircuitPart[] = [
    { id: `${p}_uno`, type: 'arduino-uno', x: 60, y: 120, label: 'UNO1' },
    { id: `${p}_lcd`, type: 'lcd16x2', x: 430, y: 165, label: 'LCD1' },
  ];
  const wires: CircuitWire[] = [
    { id: `${p}_w1`, fromPartId: `${p}_uno`, fromPin: 'GND1', toPartId: `${p}_lcd`, toPin: 'GND', color: '#1e293b' },
    { id: `${p}_w2`, fromPartId: `${p}_uno`, fromPin: '5V', toPartId: `${p}_lcd`, toPin: 'VCC', color: '#dc2626' },
    { id: `${p}_w3`, fromPartId: `${p}_uno`, fromPin: 'A4', toPartId: `${p}_lcd`, toPin: 'SDA', color: '#0284c7' },
    { id: `${p}_w4`, fromPartId: `${p}_uno`, fromPin: 'A5', toPartId: `${p}_lcd`, toPin: 'SCL', color: '#16a34a' },
  ];
  const wireSteps: WireExplanation[] = [
    wireStep('w1', 'UNO1 · GND', 'LCD1 · GND', '#1e293b', 'Black', 'Ground connection for the LCD backpack.', 'Connects screen to GND.'),
    wireStep('w2', 'UNO1 · 5V', 'LCD1 · 5V', '#dc2626', 'Red', 'Powers the LCD logic and backlight.', 'Turns on the screen power!'),
    wireStep('w3', 'UNO1 · A4', 'LCD1 · SDA', '#0284c7', 'Blue', 'I2C data line (SDA).', 'Carries letters to the screen.'),
    wireStep('w4', 'UNO1 · A5', 'LCD1 · SCL', '#16a34a', 'Green', 'I2C clock line (SCL).', 'Keeps the screen message timing in sync.'),
  ];
  const conns: WiringRequirement['connections'] = [
    { label: 'LCD GND connects to GND', juniorLabel: 'LCD GND to GND', fromType: 'lcd16x2', fromPin: 'GND', toType: 'arduino-uno', toPin: 'GND1' },
    { label: 'LCD 5V connects to 5V', juniorLabel: 'LCD 5V to 5V', fromType: 'lcd16x2', fromPin: 'VCC', toType: 'arduino-uno', toPin: '5V' },
    { label: 'LCD SDA connects to A4', juniorLabel: 'LCD SDA to A4', fromType: 'lcd16x2', fromPin: 'SDA', toType: 'arduino-uno', toPin: 'A4' },
    { label: 'LCD SCL connects to A5', juniorLabel: 'LCD SCL to A5', fromType: 'lcd16x2', fromPin: 'SCL', toType: 'arduino-uno', toPin: 'A5' },
  ];
  const components = [UNO_CARD, LCD_CARD];
  const counts: Partial<Record<PartType, number>> = { 'arduino-uno': 1, lcd16x2: 1 };

  if (withPot) {
    parts.push({ id: `${p}_pot`, type: 'potentiometer', x: 185, y: 355, label: 'POT1', props: { potPercent: 50 } });
    wires.push(
      { id: `${p}_w5`, fromPartId: `${p}_uno`, fromPin: '5V', toPartId: `${p}_pot`, toPin: 'VCC', color: '#dc2626' },
      { id: `${p}_w6`, fromPartId: `${p}_pot`, fromPin: 'SIG', toPartId: `${p}_uno`, toPin: 'A0', color: '#7c3aed' },
      { id: `${p}_w7`, fromPartId: `${p}_pot`, fromPin: 'GND', toPartId: `${p}_uno`, toPin: 'GND2', color: '#1e293b' }
    );
    wireSteps.push(wireStep('w5', 'POT1 · VCC / SIG / GND', 'UNO1 · 5V / A0 / GND', '#7c3aed', 'Violet', 'Displays live sensor value on line 2 of the LCD.', 'Shows the knob number right on the screen!'));
    conns.push({ label: 'Potentiometer SIG connects to A0', juniorLabel: 'Knob SIG to A0', fromType: 'potentiometer', fromPin: 'SIG', toType: 'arduino-uno', toPin: 'A0' });
    components.push(POT_CARD);
    counts.potentiometer = 1;
  }

  return {
    components,
    wireSteps,
    wiringCheck: { requiredPartCounts: counts, connections: conns, mustPassElectricalChecks: true },
    starterParts: () => parts.map((x) => ({ ...x })),
    solutionCircuit: () => ({ parts: parts.map((x) => ({ ...x })), wires }),
    defaultBlocks: [{ id: `${p}_b1`, kind: 'led-on', pin: 13 }, { id: `${p}_b2`, kind: 'wait', ms: 500 }],
    allowedBlockKinds: ['led-on', 'led-off', 'wait'],
    blockPins: [{ label: 'Status LED (13)', pin: 13 }],
  };
}

export function relayCircuit(n: number, withMotor = false): CircuitTemplate {
  const p = `e${n}`;
  const parts: CircuitPart[] = [
    { id: `${p}_uno`, type: 'arduino-uno', x: 50, y: 150, label: 'UNO1' },
    { id: `${p}_rly`, type: 'relay', x: 400, y: 175, label: 'RLY1' },
  ];
  const wires: CircuitWire[] = [
    { id: `${p}_w1`, fromPartId: `${p}_uno`, fromPin: '5V', toPartId: `${p}_rly`, toPin: 'VCC', color: '#dc2626' },
    { id: `${p}_w2`, fromPartId: `${p}_uno`, fromPin: 'GND1', toPartId: `${p}_rly`, toPin: 'GND', color: '#1e293b' },
    { id: `${p}_w3`, fromPartId: `${p}_uno`, fromPin: 'D7', toPartId: `${p}_rly`, toPin: 'IN', color: '#0284c7' },
  ];
  const wireSteps: WireExplanation[] = [
    wireStep('w1', 'UNO1 · 5V', 'RLY1 · VCC', '#dc2626', 'Red', 'Powers the 5V relay coil module.', 'Powers up the helper switch!'),
    wireStep('w2', 'UNO1 · GND', 'RLY1 · GND', '#1e293b', 'Black', 'Ground return for relay logic.', 'Connects switch to GND.'),
    wireStep('w3', 'UNO1 · D7', 'RLY1 · IN', '#0284c7', 'Blue', 'Switches the relay coil ON/OFF from D7.', 'Tells the switch to click ON or OFF!'),
  ];
  const conns: WiringRequirement['connections'] = [
    { label: 'Relay VCC connects to 5V', juniorLabel: 'Relay VCC to 5V', fromType: 'relay', fromPin: 'VCC', toType: 'arduino-uno', toPin: '5V' },
    { label: 'Relay GND connects to GND', juniorLabel: 'Relay GND to GND', fromType: 'relay', fromPin: 'GND', toType: 'arduino-uno', toPin: 'GND1' },
    { label: 'Relay IN connects to D7', juniorLabel: 'Relay IN to D7', fromType: 'relay', fromPin: 'IN', toType: 'arduino-uno', toPin: 'D7' },
  ];
  const components = [UNO_CARD, RELAY_CARD];
  const counts: Partial<Record<PartType, number>> = { 'arduino-uno': 1, relay: 1 };

  if (withMotor) {
    parts.push({ id: `${p}_m1`, type: 'dc-motor', x: 560, y: 170, label: 'M1' });
    wires.push(
      { id: `${p}_w4`, fromPartId: `${p}_rly`, fromPin: 'NO', toPartId: `${p}_m1`, toPin: 'POS', color: '#d97706' },
      { id: `${p}_w5`, fromPartId: `${p}_m1`, fromPin: 'NEG', toPartId: `${p}_uno`, toPin: 'GND2', color: '#1e293b' },
      { id: `${p}_w6`, fromPartId: `${p}_uno`, fromPin: '5V', toPartId: `${p}_rly`, toPin: 'COM', color: '#dc2626' }
    );
    wireSteps.push(wireStep('w4', 'RLY1 · COM/NO → M1 (+)', 'M1 (−) → GND', '#d97706', 'Amber', 'Low-voltage 5V path switched safely by the relay.', 'Runs the tiny 5V motor through the relay switch!'));
    conns.push(
      { label: 'Relay NO connects to DC Motor (+)', juniorLabel: 'Relay NO to Motor (+)', fromType: 'relay', fromPin: 'NO', toType: 'dc-motor', toPin: 'POS' }
    );
    components.push(MOTOR_CARD);
    counts['dc-motor'] = 1;
  } else {
    parts.push(
      { id: `${p}_r1`, type: 'resistor', x: 545, y: 100, label: 'R1', props: { resistanceOhms: 220 } },
      { id: `${p}_led`, type: 'led', x: 645, y: 215, label: 'LED1', props: { ledColor: 'green' } }
    );
    wires.push(
      { id: `${p}_w4`, fromPartId: `${p}_uno`, fromPin: '5V', toPartId: `${p}_rly`, toPin: 'COM', color: '#dc2626' },
      { id: `${p}_w5`, fromPartId: `${p}_rly`, fromPin: 'NO', toPartId: `${p}_r1`, toPin: '1', color: '#d97706' },
      { id: `${p}_w6`, fromPartId: `${p}_r1`, fromPin: '2', toPartId: `${p}_led`, toPin: 'A', color: '#d97706' },
      { id: `${p}_w7`, fromPartId: `${p}_led`, fromPin: 'K', toPartId: `${p}_uno`, toPin: 'GND2', color: '#1e293b' }
    );
    wireSteps.push(wireStep('w4', 'RLY1 · COM/NO → R1 → LED1', 'LED1 K (−) → GND', '#d97706', 'Amber', 'Safe 5V LED load powered when the relay closes.', 'Lights up the green lamp when the relay clicks ON!'));
    conns.push(
      { label: 'LED K (−) connects to GND', juniorLabel: 'Light (−) to GND', fromType: 'led', fromPin: 'K', toType: 'arduino-uno', toPin: 'GND1' }
    );
    components.push(makeResCard(), makeLedCard('5V Load LED'));
    counts.resistor = 1;
    counts.led = 1;
  }

  return {
    components,
    wireSteps,
    wiringCheck: { requiredPartCounts: counts, connections: conns, mustPassElectricalChecks: true },
    starterParts: () => parts.map((x) => ({ ...x })),
    solutionCircuit: () => ({ parts: parts.map((x) => ({ ...x })), wires }),
    defaultBlocks: [{ id: `${p}_b1`, kind: 'led-on', pin: 7 }, { id: `${p}_b2`, kind: 'wait', ms: 1000 }, { id: `${p}_b3`, kind: 'led-off', pin: 7 }, { id: `${p}_b4`, kind: 'wait', ms: 1000 }],
    allowedBlockKinds: ['led-on', 'led-off', 'wait'],
    blockPins: [{ label: 'Relay (Pin 7)', pin: 7 }],
  };
}

export function dualI2cCircuit(n: number): CircuitTemplate {
  const p = `e${n}`;
  const parts: CircuitPart[] = [
    { id: `${p}_uno`, type: 'arduino-uno', x: 55, y: 155, label: 'UNO1' },
    { id: `${p}_lcd`, type: 'lcd16x2', x: 425, y: 65, label: 'LCD1' },
    { id: `${p}_oled`, type: 'oled', x: 465, y: 235, label: 'OLED1' },
  ];
  const wires: CircuitWire[] = [
    { id: `${p}_w1`, fromPartId: `${p}_uno`, fromPin: '5V', toPartId: `${p}_lcd`, toPin: 'VCC', color: '#dc2626' },
    { id: `${p}_w2`, fromPartId: `${p}_uno`, fromPin: 'GND1', toPartId: `${p}_lcd`, toPin: 'GND', color: '#1e293b' },
    { id: `${p}_w3`, fromPartId: `${p}_uno`, fromPin: 'A4', toPartId: `${p}_lcd`, toPin: 'SDA', color: '#0284c7' },
    { id: `${p}_w4`, fromPartId: `${p}_uno`, fromPin: 'A5', toPartId: `${p}_lcd`, toPin: 'SCL', color: '#16a34a' },
    { id: `${p}_w5`, fromPartId: `${p}_uno`, fromPin: '5V', toPartId: `${p}_oled`, toPin: 'VCC', color: '#dc2626' },
    { id: `${p}_w6`, fromPartId: `${p}_uno`, fromPin: 'GND2', toPartId: `${p}_oled`, toPin: 'GND', color: '#1e293b' },
    { id: `${p}_w7`, fromPartId: `${p}_uno`, fromPin: 'A4', toPartId: `${p}_oled`, toPin: 'SDA', color: '#0284c7' },
    { id: `${p}_w8`, fromPartId: `${p}_uno`, fromPin: 'A5', toPartId: `${p}_oled`, toPin: 'SCL', color: '#16a34a' },
  ];
  return {
    components: [UNO_CARD, LCD_CARD, OLED_CARD],
    wireSteps: [
      wireStep('w1', 'UNO1 · 5V / GND', 'LCD1 & OLED1 VCC/GND', '#dc2626', 'Red/Black', 'Both I2C displays share 5V and GND.', 'Both screens share power and GND.'),
      wireStep('w2', 'UNO1 · A4 (SDA)', 'LCD1 & OLED1 SDA', '#0284c7', 'Blue', 'Shared I2C data line for multiple addresses (0x27 and 0x3C).', 'Both screens share the blue data wire!'),
      wireStep('w3', 'UNO1 · A5 (SCL)', 'LCD1 & OLED1 SCL', '#16a34a', 'Green', 'Shared I2C clock line.', 'Both screens share the green clock wire!'),
    ],
    wiringCheck: {
      requiredPartCounts: { 'arduino-uno': 1, lcd16x2: 1, oled: 1 },
      connections: [
        { label: 'LCD SDA connects to A4', juniorLabel: 'LCD SDA to A4', fromType: 'lcd16x2', fromPin: 'SDA', toType: 'arduino-uno', toPin: 'A4' },
        { label: 'LCD SCL connects to A5', juniorLabel: 'LCD SCL to A5', fromType: 'lcd16x2', fromPin: 'SCL', toType: 'arduino-uno', toPin: 'A5' },
        { label: 'OLED SDA connects to A4', juniorLabel: 'OLED SDA to A4', fromType: 'oled', fromPin: 'SDA', toType: 'arduino-uno', toPin: 'A4' },
        { label: 'OLED SCL connects to A5', juniorLabel: 'OLED SCL to A5', fromType: 'oled', fromPin: 'SCL', toType: 'arduino-uno', toPin: 'A5' },
      ],
      mustPassElectricalChecks: true,
    },
    starterParts: () => parts.map((x) => ({ ...x })),
    solutionCircuit: () => ({ parts: parts.map((x) => ({ ...x })), wires }),
    defaultBlocks: [{ id: `${p}_b1`, kind: 'led-on', pin: 13 }, { id: `${p}_b2`, kind: 'wait', ms: 500 }],
    allowedBlockKinds: ['led-on', 'led-off', 'wait'],
    blockPins: [{ label: 'Status LED (13)', pin: 13 }],
  };
}

export function spiCircuit(n: number): CircuitTemplate {
  const p = `e${n}`;
  const parts: CircuitPart[] = [
    { id: `${p}_uno`, type: 'arduino-uno', x: 70, y: 170, label: 'UNO1' },
    { id: `${p}_rfid`, type: 'rfid-rc522', x: 405, y: 50, label: 'RFID1' },
  ];
  const wires: CircuitWire[] = [
    { id: `${p}_w1`, fromPartId: `${p}_uno`, fromPin: '3V3', toPartId: `${p}_rfid`, toPin: 'VCC', color: '#d97706' },
    { id: `${p}_w2`, fromPartId: `${p}_uno`, fromPin: 'GND1', toPartId: `${p}_rfid`, toPin: 'GND', color: '#1e293b' },
    { id: `${p}_w3`, fromPartId: `${p}_uno`, fromPin: 'D10', toPartId: `${p}_rfid`, toPin: 'SDA', color: '#7c3aed' },
    { id: `${p}_w4`, fromPartId: `${p}_uno`, fromPin: 'D13', toPartId: `${p}_rfid`, toPin: 'SCK', color: '#16a34a' },
    { id: `${p}_w5`, fromPartId: `${p}_uno`, fromPin: 'D11', toPartId: `${p}_rfid`, toPin: 'MOSI', color: '#0284c7' },
  ];
  return {
    components: [UNO_CARD, RFID_CARD],
    wireSteps: [
      wireStep('w1', 'UNO1 · 3.3V', 'RFID1 · 3.3V', '#d97706', 'Amber', 'RC522 and SD modules use 3.3V logic power (never 5V on 3.3V-only chips!).', 'Use gentle 3.3V power for this card reader.'),
      wireStep('w2', 'UNO1 · GND', 'RFID1 · GND', '#1e293b', 'Black', 'Shared ground return.', 'Connects reader to GND.'),
      wireStep('w3', 'UNO1 · D10 / D13 / D11', 'RFID1 · SS / SCK / MOSI', '#0284c7', 'Blue', 'Hardware SPI Chip Select, Clock, and Data lines.', 'Connects the 3 fast SPI talking wires!'),
    ],
    wiringCheck: {
      requiredPartCounts: { 'arduino-uno': 1, 'rfid-rc522': 1 },
      connections: [
        { label: 'SPI module 3.3V connects to Arduino 3.3V', juniorLabel: 'Reader 3.3V to 3.3V', fromType: 'rfid-rc522', fromPin: 'VCC', toType: 'arduino-uno', toPin: '3V3' },
        { label: 'SPI module SS connects to D10', juniorLabel: 'Reader SS to D10', fromType: 'rfid-rc522', fromPin: 'SDA', toType: 'arduino-uno', toPin: 'D10' },
        { label: 'SPI module SCK connects to D13', juniorLabel: 'Reader SCK to D13', fromType: 'rfid-rc522', fromPin: 'SCK', toType: 'arduino-uno', toPin: 'D13' },
        { label: 'SPI module MOSI connects to D11', juniorLabel: 'Reader MOSI to D11', fromType: 'rfid-rc522', fromPin: 'MOSI', toType: 'arduino-uno', toPin: 'D11' },
      ],
      mustPassElectricalChecks: true,
    },
    starterParts: () => parts.map((x) => ({ ...x })),
    solutionCircuit: () => ({ parts: parts.map((x) => ({ ...x })), wires }),
    defaultBlocks: [{ id: `${p}_b1`, kind: 'led-on', pin: 13 }, { id: `${p}_b2`, kind: 'wait', ms: 500 }],
    allowedBlockKinds: ['led-on', 'led-off', 'wait'],
    blockPins: [{ label: 'SCK/LED (13)', pin: 13 }],
  };
}

export function microSdCircuit(n: number): CircuitTemplate {
  const p = `e${n}`;
  const parts: CircuitPart[] = [
    { id: `${p}_uno`, type: 'arduino-uno', x: 65, y: 170, label: 'UNO1' },
    { id: `${p}_sd`, type: 'microsd', x: 420, y: 75, label: 'SD1' },
  ];
  const wires: CircuitWire[] = [
    { id: `${p}_w1`, fromPartId: `${p}_uno`, fromPin: '5V', toPartId: `${p}_sd`, toPin: 'VCC', color: '#dc2626' },
    { id: `${p}_w2`, fromPartId: `${p}_uno`, fromPin: 'GND1', toPartId: `${p}_sd`, toPin: 'GND', color: '#1e293b' },
    { id: `${p}_w3`, fromPartId: `${p}_uno`, fromPin: 'D10', toPartId: `${p}_sd`, toPin: 'CS', color: '#7c3aed' },
    { id: `${p}_w4`, fromPartId: `${p}_uno`, fromPin: 'D13', toPartId: `${p}_sd`, toPin: 'SCK', color: '#16a34a' },
    { id: `${p}_w5`, fromPartId: `${p}_uno`, fromPin: 'D11', toPartId: `${p}_sd`, toPin: 'MOSI', color: '#0284c7' },
    { id: `${p}_w6`, fromPartId: `${p}_uno`, fromPin: 'D12', toPartId: `${p}_sd`, toPin: 'MISO', color: '#d97706' },
  ];
  return {
    components: [UNO_CARD, MICROSD_CARD],
    wireSteps: [
      wireStep('w1', 'UNO1 · 5V', 'SD1 · VCC', '#dc2626', 'Red', 'Powers the MicroSD adapter module (onboard regulator steps down to 3.3V for the card).', 'Gives power to the memory card holder.'),
      wireStep('w2', 'UNO1 · GND', 'SD1 · GND', '#1e293b', 'Black', 'Shared ground reference.', 'Connects the card holder to GND.'),
      wireStep('w3', 'UNO1 · D10', 'SD1 · CS', '#7c3aed', 'Purple', 'Chip Select wakes the MicroSD card during transfers.', 'Selects the memory card!'),
      wireStep('w4', 'UNO1 · D13', 'SD1 · SCK', '#16a34a', 'Green', 'Hardware SPI clock line.', 'Keeps the talking speed in rhythm.'),
      wireStep('w5', 'UNO1 · D11', 'SD1 · MOSI', '#0284c7', 'Blue', 'Sends data from Arduino to save onto the card.', 'Carries data OUT to the card.'),
      wireStep('w6', 'UNO1 · D12', 'SD1 · MISO', '#d97706', 'Amber', 'Reads data back from the card into Arduino.', 'Carries data BACK from the card.'),
    ],
    wiringCheck: {
      requiredPartCounts: { 'arduino-uno': 1, microsd: 1 },
      connections: [
        { label: 'SD1 VCC connects to 5V', juniorLabel: 'Card VCC to 5V', fromType: 'microsd', fromPin: 'VCC', toType: 'arduino-uno', toPin: '5V' },
        { label: 'SD1 GND connects to GND', juniorLabel: 'Card GND to GND', fromType: 'microsd', fromPin: 'GND', toType: 'arduino-uno', toPin: 'GND1' },
        { label: 'SD1 CS connects to D10', juniorLabel: 'Card CS to D10', fromType: 'microsd', fromPin: 'CS', toType: 'arduino-uno', toPin: 'D10' },
        { label: 'SD1 SCK connects to D13', juniorLabel: 'Card SCK to D13', fromType: 'microsd', fromPin: 'SCK', toType: 'arduino-uno', toPin: 'D13' },
        { label: 'SD1 MOSI connects to D11', juniorLabel: 'Card MOSI to D11', fromType: 'microsd', fromPin: 'MOSI', toType: 'arduino-uno', toPin: 'D11' },
        { label: 'SD1 MISO connects to D12', juniorLabel: 'Card MISO to D12', fromType: 'microsd', fromPin: 'MISO', toType: 'arduino-uno', toPin: 'D12' },
      ],
      mustPassElectricalChecks: true,
    },
    starterParts: () => parts.map((x) => ({ ...x })),
    solutionCircuit: () => ({ parts: parts.map((x) => ({ ...x })), wires }),
    defaultBlocks: [{ id: `${p}_b1`, kind: 'led-on', pin: 13 }, { id: `${p}_b2`, kind: 'wait', ms: 500 }],
    allowedBlockKinds: ['led-on', 'led-off', 'wait'],
    blockPins: [{ label: 'SD Clock (13)', pin: 13 }],
  };
}

export function csvLoggerCircuit(n: number): CircuitTemplate {
  const p = `e${n}`;
  const parts: CircuitPart[] = [
    { id: `${p}_uno`, type: 'arduino-uno', x: 55, y: 175, label: 'UNO1' },
    { id: `${p}_sd`, type: 'microsd', x: 420, y: 55, label: 'SD1' },
    { id: `${p}_dht`, type: 'dht22', x: 435, y: 220, label: 'DHT1', props: { tempC: 24, humidityPct: 55 } },
  ];
  const wires: CircuitWire[] = [
    { id: `${p}_w1`, fromPartId: `${p}_uno`, fromPin: '5V', toPartId: `${p}_sd`, toPin: 'VCC', color: '#dc2626' },
    { id: `${p}_w2`, fromPartId: `${p}_uno`, fromPin: 'GND1', toPartId: `${p}_sd`, toPin: 'GND', color: '#1e293b' },
    { id: `${p}_w3`, fromPartId: `${p}_uno`, fromPin: 'D10', toPartId: `${p}_sd`, toPin: 'CS', color: '#7c3aed' },
    { id: `${p}_w4`, fromPartId: `${p}_uno`, fromPin: 'D13', toPartId: `${p}_sd`, toPin: 'SCK', color: '#16a34a' },
    { id: `${p}_w5`, fromPartId: `${p}_uno`, fromPin: 'D11', toPartId: `${p}_sd`, toPin: 'MOSI', color: '#0284c7' },
    { id: `${p}_w6`, fromPartId: `${p}_uno`, fromPin: 'D12', toPartId: `${p}_sd`, toPin: 'MISO', color: '#d97706' },
    { id: `${p}_w7`, fromPartId: `${p}_uno`, fromPin: '5V', toPartId: `${p}_dht`, toPin: 'VCC', color: '#dc2626' },
    { id: `${p}_w8`, fromPartId: `${p}_uno`, fromPin: 'GND2', toPartId: `${p}_dht`, toPin: 'GND', color: '#1e293b' },
    { id: `${p}_w9`, fromPartId: `${p}_dht`, fromPin: 'DATA', toPartId: `${p}_uno`, toPin: 'D4', color: '#0ea5e9' },
  ];
  return {
    components: [UNO_CARD, MICROSD_CARD, DHT_CARD],
    wireSteps: [
      wireStep('w1', 'UNO1 · 5V / GND', 'SD1 · VCC / GND', '#dc2626', 'Red & Black', 'Powers the MicroSD module.', 'Powers the memory card holder.'),
      wireStep('w2', 'UNO1 · D10 / D13 / D11 / D12', 'SD1 · CS / SCK / MOSI / MISO', '#0284c7', 'Blue', 'Connects the 4 hardware SPI lines to write CSV rows to the card.', 'Connects the 4 fast talking wires to the memory card.'),
      wireStep('w3', 'UNO1 · 5V / GND', 'DHT1 · VCC / GND', '#dc2626', 'Red & Black', 'Powers the DHT22 temperature & humidity sensor.', 'Powers the mini weather sensor.'),
      wireStep('w4', 'DHT1 · DATA', 'UNO1 · D4', '#0ea5e9', 'Cyan', 'Sends live temperature & humidity measurements for each CSV row.', 'Sends weather numbers to pin D4!'),
    ],
    wiringCheck: {
      requiredPartCounts: { 'arduino-uno': 1, microsd: 1, dht22: 1 },
      connections: [
        { label: 'SD1 VCC connects to 5V', juniorLabel: 'Card VCC to 5V', fromType: 'microsd', fromPin: 'VCC', toType: 'arduino-uno', toPin: '5V' },
        { label: 'SD1 CS connects to D10', juniorLabel: 'Card CS to D10', fromType: 'microsd', fromPin: 'CS', toType: 'arduino-uno', toPin: 'D10' },
        { label: 'SD1 SCK connects to D13', juniorLabel: 'Card SCK to D13', fromType: 'microsd', fromPin: 'SCK', toType: 'arduino-uno', toPin: 'D13' },
        { label: 'SD1 MOSI connects to D11', juniorLabel: 'Card MOSI to D11', fromType: 'microsd', fromPin: 'MOSI', toType: 'arduino-uno', toPin: 'D11' },
        { label: 'SD1 MISO connects to D12', juniorLabel: 'Card MISO to D12', fromType: 'microsd', fromPin: 'MISO', toType: 'arduino-uno', toPin: 'D12' },
        { label: 'DHT1 VCC connects to 5V', juniorLabel: 'Sensor VCC to 5V', fromType: 'dht22', fromPin: 'VCC', toType: 'arduino-uno', toPin: '5V' },
        { label: 'DHT1 DATA connects to D4', juniorLabel: 'Sensor DATA to D4', fromType: 'dht22', fromPin: 'DATA', toType: 'arduino-uno', toPin: 'D4' },
        { label: 'DHT1 GND connects to GND', juniorLabel: 'Sensor GND to GND', fromType: 'dht22', fromPin: 'GND', toType: 'arduino-uno', toPin: 'GND1' },
      ],
      mustPassElectricalChecks: true,
    },
    starterParts: () => parts.map((x) => ({ ...x })),
    solutionCircuit: () => ({ parts: parts.map((x) => ({ ...x })), wires }),
    defaultBlocks: [{ id: `${p}_b1`, kind: 'led-on', pin: 13 }, { id: `${p}_b2`, kind: 'wait', ms: 800 }],
    allowedBlockKinds: ['led-on', 'led-off', 'wait'],
    blockPins: [{ label: 'Logger Clock (13)', pin: 13 }],
  };
}

export function spiLoopbackCircuit(n: number): CircuitTemplate {
  const p = `e${n}`;
  const parts: CircuitPart[] = [
    { id: `${p}_uno`, type: 'arduino-uno', x: 55, y: 175, label: 'UNO1' },
    { id: `${p}_rfid`, type: 'rfid-rc522', x: 405, y: 45, label: 'RFID1' },
    { id: `${p}_r1`, type: 'resistor', x: 350, y: 245, label: 'R1', props: { resistanceOhms: 220 } },
    { id: `${p}_led`, type: 'led', x: 510, y: 215, label: 'LED1', props: { ledColor: 'green' } },
  ];
  const wires: CircuitWire[] = [
    { id: `${p}_w1`, fromPartId: `${p}_uno`, fromPin: '3V3', toPartId: `${p}_rfid`, toPin: 'VCC', color: '#d97706' },
    { id: `${p}_w2`, fromPartId: `${p}_uno`, fromPin: 'GND1', toPartId: `${p}_rfid`, toPin: 'GND', color: '#1e293b' },
    { id: `${p}_w3`, fromPartId: `${p}_uno`, fromPin: 'D10', toPartId: `${p}_rfid`, toPin: 'SDA', color: '#7c3aed' },
    { id: `${p}_w4`, fromPartId: `${p}_uno`, fromPin: 'D13', toPartId: `${p}_rfid`, toPin: 'SCK', color: '#16a34a' },
    { id: `${p}_w5`, fromPartId: `${p}_uno`, fromPin: 'D11', toPartId: `${p}_rfid`, toPin: 'MOSI', color: '#0284c7' },
    { id: `${p}_w6`, fromPartId: `${p}_uno`, fromPin: 'D9', toPartId: `${p}_r1`, toPin: '1', color: '#dc2626' },
    { id: `${p}_w7`, fromPartId: `${p}_r1`, fromPin: '2', toPartId: `${p}_led`, toPin: 'A', color: '#ea580c' },
    { id: `${p}_w8`, fromPartId: `${p}_led`, fromPin: 'K', toPartId: `${p}_uno`, toPin: 'GND_TOP', color: '#1e293b' },
  ];
  return {
    components: [
      UNO_CARD,
      RFID_CARD,
      makeResCard('220 Ω', 'Limits current to the SPI loopback status LED.'),
      makeLedCard('TX/RX Match LED'),
    ],
    wireSteps: [
      wireStep('w1', 'UNO1 · 3.3V / GND', 'RFID1 · 3.3V / GND', '#d97706', 'Amber & Black', 'Powers the 3.3V SPI module (never use 5V on 3.3V-only RC522!).', 'Gives gentle 3.3V power to the SPI module.'),
      wireStep('w2', 'UNO1 · D10 / D13 / D11', 'RFID1 · SS / SCK / MOSI', '#0284c7', 'Blue', 'Connects Chip Select, Clock, and Master-Out SPI lines.', 'Connects the 3 fast SPI talking wires!'),
      wireStep('w3', 'UNO1 · D9 → R1 → LED1 A (+)', 'LED1 K (−) → GND', '#dc2626', 'Red & Black', 'Status LED blinks whenever TX matches RX during loopback checks.', 'Lights up green when each byte matches!'),
    ],
    wiringCheck: {
      requiredPartCounts: { 'arduino-uno': 1, 'rfid-rc522': 1, resistor: 1, led: 1 },
      connections: [
        { label: 'SPI module 3.3V connects to Arduino 3.3V', juniorLabel: 'Reader 3.3V to 3.3V', fromType: 'rfid-rc522', fromPin: 'VCC', toType: 'arduino-uno', toPin: '3V3' },
        { label: 'SPI module SS connects to D10', juniorLabel: 'Reader SS to D10', fromType: 'rfid-rc522', fromPin: 'SDA', toType: 'arduino-uno', toPin: 'D10' },
        { label: 'SPI module SCK connects to D13', juniorLabel: 'Reader SCK to D13', fromType: 'rfid-rc522', fromPin: 'SCK', toType: 'arduino-uno', toPin: 'D13' },
        { label: 'SPI module MOSI connects to D11', juniorLabel: 'Reader MOSI to D11', fromType: 'rfid-rc522', fromPin: 'MOSI', toType: 'arduino-uno', toPin: 'D11' },
        { label: 'D9 reaches LED1 A (+) via resistor', juniorLabel: 'Pin 9 to green light (+)', fromType: 'arduino-uno', fromPin: 'D9', toType: 'led', toPin: 'A', allowViaResistor: true },
        { label: 'LED1 K (−) returns to GND', juniorLabel: 'Green light (−) to GND', fromType: 'led', fromPin: 'K', toType: 'arduino-uno', toPin: 'GND1' },
      ],
      mustPassElectricalChecks: true,
    },
    starterParts: () => parts.map((x) => ({ ...x })),
    solutionCircuit: () => ({ parts: parts.map((x) => ({ ...x })), wires }),
    defaultBlocks: [{ id: `${p}_b1`, kind: 'led-on', pin: 9 }, { id: `${p}_b2`, kind: 'wait', ms: 400 }, { id: `${p}_b3`, kind: 'led-off', pin: 9 }, { id: `${p}_b4`, kind: 'wait', ms: 400 }],
    allowedBlockKinds: ['led-on', 'led-off', 'wait'],
    blockPins: [{ label: 'Match LED (9)', pin: 9 }],
  };
}

export function sevenSegCircuit(n: number): CircuitTemplate {
  const p = `e${n}`;
  const parts: CircuitPart[] = [
    { id: `${p}_uno`, type: 'arduino-uno', x: 60, y: 155, label: 'UNO1' },
    { id: `${p}_seg`, type: 'seven-seg', x: 435, y: 120, label: 'SEG1' },
  ];
  const wires: CircuitWire[] = [
    { id: `${p}_w1`, fromPartId: `${p}_uno`, fromPin: 'D2', toPartId: `${p}_seg`, toPin: 'A', color: '#dc2626' },
    { id: `${p}_w2`, fromPartId: `${p}_uno`, fromPin: 'D3', toPartId: `${p}_seg`, toPin: 'B', color: '#ea580c' },
    { id: `${p}_w3`, fromPartId: `${p}_uno`, fromPin: 'D4', toPartId: `${p}_seg`, toPin: 'C', color: '#d97706' },
    { id: `${p}_w4`, fromPartId: `${p}_uno`, fromPin: 'D5', toPartId: `${p}_seg`, toPin: 'D', color: '#16a34a' },
    { id: `${p}_w5`, fromPartId: `${p}_uno`, fromPin: 'D6', toPartId: `${p}_seg`, toPin: 'E', color: '#0284c7' },
    { id: `${p}_w6`, fromPartId: `${p}_uno`, fromPin: 'D7', toPartId: `${p}_seg`, toPin: 'F', color: '#7c3aed' },
    { id: `${p}_w7`, fromPartId: `${p}_uno`, fromPin: 'D8', toPartId: `${p}_seg`, toPin: 'G', color: '#db2777' },
    { id: `${p}_w8`, fromPartId: `${p}_seg`, fromPin: 'COM', toPartId: `${p}_uno`, toPin: 'GND_TOP', color: '#1e293b' },
  ];
  return {
    components: [UNO_CARD, SEVEN_SEG_CARD],
    wireSteps: [
      wireStep('w1', 'UNO1 · D2–D8', 'SEG1 · A–G', '#dc2626', 'Colors', 'Connects each bar segment (A through G) to pins D2–D8.', 'Connects all 7 glowing bars to pins D2 through D8!'),
      wireStep('w2', 'SEG1 · COM (GND)', 'UNO1 · GND', '#1e293b', 'Black', 'Shared ground return for all 7 LED segments.', 'Connects the number display back to GND.'),
    ],
    wiringCheck: {
      requiredPartCounts: { 'arduino-uno': 1, 'seven-seg': 1 },
      connections: [
        { label: 'Segment A connects to D2', juniorLabel: 'Bar A to D2', fromType: 'seven-seg', fromPin: 'A', toType: 'arduino-uno', toPin: 'D2' },
        { label: 'Segment B connects to D3', juniorLabel: 'Bar B to D3', fromType: 'seven-seg', fromPin: 'B', toType: 'arduino-uno', toPin: 'D3' },
        { label: 'Segment C connects to D4', juniorLabel: 'Bar C to D4', fromType: 'seven-seg', fromPin: 'C', toType: 'arduino-uno', toPin: 'D4' },
        { label: 'Segment D connects to D5', juniorLabel: 'Bar D to D5', fromType: 'seven-seg', fromPin: 'D', toType: 'arduino-uno', toPin: 'D5' },
        { label: 'Segment E connects to D6', juniorLabel: 'Bar E to D6', fromType: 'seven-seg', fromPin: 'E', toType: 'arduino-uno', toPin: 'D6' },
        { label: 'Segment F connects to D7', juniorLabel: 'Bar F to D7', fromType: 'seven-seg', fromPin: 'F', toType: 'arduino-uno', toPin: 'D7' },
        { label: 'Segment G connects to D8', juniorLabel: 'Bar G to D8', fromType: 'seven-seg', fromPin: 'G', toType: 'arduino-uno', toPin: 'D8' },
        { label: 'SEG1 COM connects to GND', juniorLabel: 'Display GND to GND', fromType: 'seven-seg', fromPin: 'COM', toType: 'arduino-uno', toPin: 'GND1' },
      ],
      mustPassElectricalChecks: true,
    },
    starterParts: () => parts.map((x) => ({ ...x })),
    solutionCircuit: () => ({ parts: parts.map((x) => ({ ...x })), wires }),
    defaultBlocks: [{ id: `${p}_b1`, kind: 'led-on', pin: 2 }, { id: `${p}_b2`, kind: 'wait', ms: 500 }, { id: `${p}_b3`, kind: 'led-off', pin: 2 }, { id: `${p}_b4`, kind: 'wait', ms: 500 }],
    allowedBlockKinds: ['led-on', 'led-off', 'wait'],
    blockPins: [{ label: 'Segment A (2)', pin: 2 }, { label: 'Segment B (3)', pin: 3 }, { label: 'Segment G (8)', pin: 8 }],
  };
}

export function keypadCircuit(n: number): CircuitTemplate {
  const p = `e${n}`;
  const parts: CircuitPart[] = [
    { id: `${p}_uno`, type: 'arduino-uno', x: 60, y: 155, label: 'UNO1' },
    { id: `${p}_kp`, type: 'keypad4x4', x: 425, y: 95, label: 'KP1' },
  ];
  const wires: CircuitWire[] = [
    { id: `${p}_w1`, fromPartId: `${p}_uno`, fromPin: 'D2', toPartId: `${p}_kp`, toPin: 'R1', color: '#dc2626' },
    { id: `${p}_w2`, fromPartId: `${p}_uno`, fromPin: 'D3', toPartId: `${p}_kp`, toPin: 'R2', color: '#ea580c' },
    { id: `${p}_w3`, fromPartId: `${p}_uno`, fromPin: 'D4', toPartId: `${p}_kp`, toPin: 'R3', color: '#d97706' },
    { id: `${p}_w4`, fromPartId: `${p}_uno`, fromPin: 'D5', toPartId: `${p}_kp`, toPin: 'R4', color: '#16a34a' },
    { id: `${p}_w5`, fromPartId: `${p}_uno`, fromPin: 'D6', toPartId: `${p}_kp`, toPin: 'C1', color: '#0284c7' },
    { id: `${p}_w6`, fromPartId: `${p}_uno`, fromPin: 'D7', toPartId: `${p}_kp`, toPin: 'C2', color: '#4f46e5' },
    { id: `${p}_w7`, fromPartId: `${p}_uno`, fromPin: 'D8', toPartId: `${p}_kp`, toPin: 'C3', color: '#7c3aed' },
    { id: `${p}_w8`, fromPartId: `${p}_uno`, fromPin: 'D9', toPartId: `${p}_kp`, toPin: 'C4', color: '#db2777' },
  ];
  return {
    components: [UNO_CARD, KEYPAD_CARD],
    wireSteps: [
      wireStep('w1', 'UNO1 · D2–D5', 'KP1 · R1–R4', '#dc2626', 'Warm colors', 'Connects the 4 horizontal keypad rows to D2–D5.', 'Connects the 4 rows to pins D2–D5.'),
      wireStep('w2', 'UNO1 · D6–D9', 'KP1 · C1–C4', '#0284c7', 'Cool colors', 'Connects the 4 vertical keypad columns to D6–D9.', 'Connects the 4 columns to pins D6–D9.'),
    ],
    wiringCheck: {
      requiredPartCounts: { 'arduino-uno': 1, keypad4x4: 1 },
      connections: [
        { label: 'Keypad R1 connects to D2', juniorLabel: 'Row 1 to D2', fromType: 'keypad4x4', fromPin: 'R1', toType: 'arduino-uno', toPin: 'D2' },
        { label: 'Keypad R2 connects to D3', juniorLabel: 'Row 2 to D3', fromType: 'keypad4x4', fromPin: 'R2', toType: 'arduino-uno', toPin: 'D3' },
        { label: 'Keypad R3 connects to D4', juniorLabel: 'Row 3 to D4', fromType: 'keypad4x4', fromPin: 'R3', toType: 'arduino-uno', toPin: 'D4' },
        { label: 'Keypad R4 connects to D5', juniorLabel: 'Row 4 to D5', fromType: 'keypad4x4', fromPin: 'R4', toType: 'arduino-uno', toPin: 'D5' },
        { label: 'Keypad C1 connects to D6', juniorLabel: 'Col 1 to D6', fromType: 'keypad4x4', fromPin: 'C1', toType: 'arduino-uno', toPin: 'D6' },
        { label: 'Keypad C2 connects to D7', juniorLabel: 'Col 2 to D7', fromType: 'keypad4x4', fromPin: 'C2', toType: 'arduino-uno', toPin: 'D7' },
        { label: 'Keypad C3 connects to D8', juniorLabel: 'Col 3 to D8', fromType: 'keypad4x4', fromPin: 'C3', toType: 'arduino-uno', toPin: 'D8' },
        { label: 'Keypad C4 connects to D9', juniorLabel: 'Col 4 to D9', fromType: 'keypad4x4', fromPin: 'C4', toType: 'arduino-uno', toPin: 'D9' },
      ],
      mustPassElectricalChecks: true,
    },
    starterParts: () => parts.map((x) => ({ ...x })),
    solutionCircuit: () => ({ parts: parts.map((x) => ({ ...x })), wires }),
    defaultBlocks: [{ id: `${p}_b1`, kind: 'led-on', pin: 13 }, { id: `${p}_b2`, kind: 'wait', ms: 400 }],
    allowedBlockKinds: ['led-on', 'led-off', 'wait'],
    blockPins: [{ label: 'Status LED (13)', pin: 13 }],
  };
}

export function keypadLockCircuit(n: number): CircuitTemplate {
  const p = `e${n}`;
  const parts: CircuitPart[] = [
    { id: `${p}_uno`, type: 'arduino-uno', x: 50, y: 170, label: 'UNO1' },
    { id: `${p}_kp`, type: 'keypad4x4', x: 390, y: 40, label: 'KP1' },
    { id: `${p}_r1`, type: 'resistor', x: 360, y: 235, label: 'R1', props: { resistanceOhms: 220 } },
    { id: `${p}_led`, type: 'led', x: 520, y: 205, label: 'LED1', props: { ledColor: 'green' } },
    { id: `${p}_bz`, type: 'buzzer', x: 585, y: 80, label: 'BZ1' },
  ];
  const wires: CircuitWire[] = [
    { id: `${p}_w1`, fromPartId: `${p}_uno`, fromPin: 'D2', toPartId: `${p}_kp`, toPin: 'R1', color: '#dc2626' },
    { id: `${p}_w2`, fromPartId: `${p}_uno`, fromPin: 'D3', toPartId: `${p}_kp`, toPin: 'R2', color: '#ea580c' },
    { id: `${p}_w3`, fromPartId: `${p}_uno`, fromPin: 'D4', toPartId: `${p}_kp`, toPin: 'R3', color: '#d97706' },
    { id: `${p}_w4`, fromPartId: `${p}_uno`, fromPin: 'D5', toPartId: `${p}_kp`, toPin: 'R4', color: '#16a34a' },
    { id: `${p}_w5`, fromPartId: `${p}_uno`, fromPin: 'D6', toPartId: `${p}_kp`, toPin: 'C1', color: '#0284c7' },
    { id: `${p}_w6`, fromPartId: `${p}_uno`, fromPin: 'D7', toPartId: `${p}_kp`, toPin: 'C2', color: '#4f46e5' },
    { id: `${p}_w7`, fromPartId: `${p}_uno`, fromPin: 'D8', toPartId: `${p}_kp`, toPin: 'C3', color: '#7c3aed' },
    { id: `${p}_w8`, fromPartId: `${p}_uno`, fromPin: 'D9', toPartId: `${p}_kp`, toPin: 'C4', color: '#db2777' },
    { id: `${p}_w9`, fromPartId: `${p}_uno`, fromPin: 'D13', toPartId: `${p}_r1`, toPin: '1', color: '#16a34a' },
    { id: `${p}_w10`, fromPartId: `${p}_r1`, fromPin: '2', toPartId: `${p}_led`, toPin: 'A', color: '#22c55e' },
    { id: `${p}_w11`, fromPartId: `${p}_led`, fromPin: 'K', toPartId: `${p}_uno`, toPin: 'GND_TOP', color: '#1e293b' },
    { id: `${p}_w12`, fromPartId: `${p}_uno`, fromPin: 'D10', toPartId: `${p}_bz`, toPin: 'POS', color: '#0ea5e9' },
    { id: `${p}_w13`, fromPartId: `${p}_bz`, fromPin: 'NEG', toPartId: `${p}_uno`, toPin: 'GND1', color: '#1e293b' },
  ];
  return {
    components: [
      UNO_CARD,
      KEYPAD_CARD,
      makeResCard('220 Ω', 'Protects the green UNLOCKED indicator LED.'),
      makeLedCard('Unlock LED'),
      BUZZER_CARD,
    ],
    wireSteps: [
      wireStep('w1', 'UNO1 · D2–D9', 'KP1 · R1–R4 & C1–C4', '#0284c7', 'Colors', 'Wires the 4×4 keypad rows (D2–D5) and columns (D6–D9).', 'Connects all 8 keypad wires!'),
      wireStep('w2', 'UNO1 · D13 → R1 → LED1 A (+)', 'LED1 K (−) → GND', '#16a34a', 'Green & Black', 'Lights green when the right PIN is entered.', 'Connects the green UNLOCKED light.'),
      wireStep('w3', 'UNO1 · D10 → BZ1 (+)', 'BZ1 (−) → GND', '#0ea5e9', 'Cyan & Black', 'Beeps for keypad feedback and alarm alerts.', 'Connects the beep speaker!'),
    ],
    wiringCheck: {
      requiredPartCounts: { 'arduino-uno': 1, keypad4x4: 1, resistor: 1, led: 1, buzzer: 1 },
      connections: [
        { label: 'Keypad R1 connects to D2', juniorLabel: 'Row 1 to D2', fromType: 'keypad4x4', fromPin: 'R1', toType: 'arduino-uno', toPin: 'D2' },
        { label: 'Keypad C1 connects to D6', juniorLabel: 'Col 1 to D6', fromType: 'keypad4x4', fromPin: 'C1', toType: 'arduino-uno', toPin: 'D6' },
        { label: 'D13 reaches LED1 A (+) via resistor', juniorLabel: 'D13 to green light (+)', fromType: 'arduino-uno', fromPin: 'D13', toType: 'led', toPin: 'A', allowViaResistor: true },
        { label: 'LED1 K (−) returns to GND', juniorLabel: 'Green light (−) to GND', fromType: 'led', fromPin: 'K', toType: 'arduino-uno', toPin: 'GND1' },
        { label: 'D10 connects to BZ1 (+)', juniorLabel: 'D10 to buzzer (+)', fromType: 'arduino-uno', fromPin: 'D10', toType: 'buzzer', toPin: 'POS' },
        { label: 'BZ1 (−) returns to GND', juniorLabel: 'Buzzer (−) to GND', fromType: 'buzzer', fromPin: 'NEG', toType: 'arduino-uno', toPin: 'GND1' },
      ],
      mustPassElectricalChecks: true,
    },
    starterParts: () => parts.map((x) => ({ ...x })),
    solutionCircuit: () => ({ parts: parts.map((x) => ({ ...x })), wires }),
    defaultBlocks: [{ id: `${p}_b1`, kind: 'led-on', pin: 13 }, { id: `${p}_b2`, kind: 'tone', pin: 10, freq: 880, ms: 200 }],
    allowedBlockKinds: ['led-on', 'led-off', 'tone', 'wait'],
    blockPins: [{ label: 'Unlock LED (13)', pin: 13 }, { label: 'Buzzer (10)', pin: 10 }],
  };
}

export function shiftRegisterCircuit(n: number): CircuitTemplate {
  const p = `e${n}`;
  const parts: CircuitPart[] = [
    { id: `${p}_uno`, type: 'arduino-uno', x: 60, y: 155, label: 'UNO1' },
    { id: `${p}_sr`, type: 'shift-74hc595', x: 420, y: 120, label: 'SR1' },
  ];
  const wires: CircuitWire[] = [
    { id: `${p}_w1`, fromPartId: `${p}_uno`, fromPin: '5V', toPartId: `${p}_sr`, toPin: 'VCC', color: '#dc2626' },
    { id: `${p}_w2`, fromPartId: `${p}_uno`, fromPin: 'GND1', toPartId: `${p}_sr`, toPin: 'GND', color: '#1e293b' },
    { id: `${p}_w3`, fromPartId: `${p}_uno`, fromPin: 'D11', toPartId: `${p}_sr`, toPin: 'DS', color: '#0284c7' },
    { id: `${p}_w4`, fromPartId: `${p}_uno`, fromPin: 'D8', toPartId: `${p}_sr`, toPin: 'STCP', color: '#7c3aed' },
    { id: `${p}_w5`, fromPartId: `${p}_uno`, fromPin: 'D12', toPartId: `${p}_sr`, toPin: 'SHCP', color: '#16a34a' },
  ];
  return {
    components: [UNO_CARD, SHIFT_REG_CARD],
    wireSteps: [
      wireStep('w1', 'UNO1 · 5V / GND', 'SR1 · VCC / GND', '#dc2626', 'Red & Black', 'Powers the 74HC595 shift register IC.', 'Gives power to the pin-stretcher chip.'),
      wireStep('w2', 'UNO1 · D11', 'SR1 · DS', '#0284c7', 'Blue', 'Serial Data wire feeding 8 bits one by one.', 'Sends bits in a single-file line!'),
      wireStep('w3', 'UNO1 · D8', 'SR1 · STCP', '#7c3aed', 'Purple', 'Latch updates all 8 outputs (Q0–Q7) at once.', 'Flashes all 8 outputs together.'),
      wireStep('w4', 'UNO1 · D12', 'SR1 · SHCP', '#16a34a', 'Green', 'Shift Clock pulses once for every bit shifted.', 'Beats the clock for each bit.'),
    ],
    wiringCheck: {
      requiredPartCounts: { 'arduino-uno': 1, 'shift-74hc595': 1 },
      connections: [
        { label: 'SR1 VCC connects to 5V', juniorLabel: 'Chip VCC to 5V', fromType: 'shift-74hc595', fromPin: 'VCC', toType: 'arduino-uno', toPin: '5V' },
        { label: 'SR1 GND connects to GND', juniorLabel: 'Chip GND to GND', fromType: 'shift-74hc595', fromPin: 'GND', toType: 'arduino-uno', toPin: 'GND1' },
        { label: 'SR1 DS (Data) connects to D11', juniorLabel: 'Data to D11', fromType: 'shift-74hc595', fromPin: 'DS', toType: 'arduino-uno', toPin: 'D11' },
        { label: 'SR1 STCP (Latch) connects to D8', juniorLabel: 'Latch to D8', fromType: 'shift-74hc595', fromPin: 'STCP', toType: 'arduino-uno', toPin: 'D8' },
        { label: 'SR1 SHCP (Clock) connects to D12', juniorLabel: 'Clock to D12', fromType: 'shift-74hc595', fromPin: 'SHCP', toType: 'arduino-uno', toPin: 'D12' },
      ],
      mustPassElectricalChecks: true,
    },
    starterParts: () => parts.map((x) => ({ ...x })),
    solutionCircuit: () => ({ parts: parts.map((x) => ({ ...x })), wires }),
    defaultBlocks: [{ id: `${p}_b1`, kind: 'led-on', pin: 11 }, { id: `${p}_b2`, kind: 'wait', ms: 300 }],
    allowedBlockKinds: ['led-on', 'led-off', 'wait'],
    blockPins: [{ label: 'Data (11)', pin: 11 }],
  };
}

export function shiftCounterCircuit(n: number): CircuitTemplate {
  const p = `e${n}`;
  const parts: CircuitPart[] = [
    { id: `${p}_uno`, type: 'arduino-uno', x: 55, y: 170, label: 'UNO1' },
    { id: `${p}_sr`, type: 'shift-74hc595', x: 380, y: 55, label: 'SR1' },
    { id: `${p}_seg`, type: 'seven-seg', x: 560, y: 140, label: 'SEG1' },
  ];
  const wires: CircuitWire[] = [
    { id: `${p}_w1`, fromPartId: `${p}_uno`, fromPin: '5V', toPartId: `${p}_sr`, toPin: 'VCC', color: '#dc2626' },
    { id: `${p}_w2`, fromPartId: `${p}_uno`, fromPin: 'GND1', toPartId: `${p}_sr`, toPin: 'GND', color: '#1e293b' },
    { id: `${p}_w3`, fromPartId: `${p}_uno`, fromPin: 'D11', toPartId: `${p}_sr`, toPin: 'DS', color: '#0284c7' },
    { id: `${p}_w4`, fromPartId: `${p}_uno`, fromPin: 'D8', toPartId: `${p}_sr`, toPin: 'STCP', color: '#7c3aed' },
    { id: `${p}_w5`, fromPartId: `${p}_uno`, fromPin: 'D12', toPartId: `${p}_sr`, toPin: 'SHCP', color: '#16a34a' },
    { id: `${p}_w6`, fromPartId: `${p}_seg`, fromPin: 'COM', toPartId: `${p}_uno`, toPin: 'GND2', color: '#1e293b' },
  ];
  return {
    components: [UNO_CARD, SHIFT_REG_CARD, SEVEN_SEG_CARD],
    wireSteps: [
      wireStep('w1', 'UNO1 · 5V / GND', 'SR1 · VCC / GND', '#dc2626', 'Red & Black', 'Powers the 74HC595 shift register.', 'Powers the pin-stretcher chip.'),
      wireStep('w2', 'UNO1 · D11 / D8 / D12', 'SR1 · DS / STCP / SHCP', '#0284c7', 'Blue', 'Shifts the 8-bit binary counter value (0–255) out serially.', 'Sends binary numbers through 3 wires!'),
      wireStep('w3', 'SEG1 · COM', 'UNO1 · GND', '#1e293b', 'Black', 'Grounds the display showing the live shifted byte pattern.', 'Connects the glowing display to GND.'),
    ],
    wiringCheck: {
      requiredPartCounts: { 'arduino-uno': 1, 'shift-74hc595': 1, 'seven-seg': 1 },
      connections: [
        { label: 'SR1 VCC connects to 5V', juniorLabel: 'Chip VCC to 5V', fromType: 'shift-74hc595', fromPin: 'VCC', toType: 'arduino-uno', toPin: '5V' },
        { label: 'SR1 DS connects to D11', juniorLabel: 'Data to D11', fromType: 'shift-74hc595', fromPin: 'DS', toType: 'arduino-uno', toPin: 'D11' },
        { label: 'SR1 STCP connects to D8', juniorLabel: 'Latch to D8', fromType: 'shift-74hc595', fromPin: 'STCP', toType: 'arduino-uno', toPin: 'D8' },
        { label: 'SR1 SHCP connects to D12', juniorLabel: 'Clock to D12', fromType: 'shift-74hc595', fromPin: 'SHCP', toType: 'arduino-uno', toPin: 'D12' },
        { label: 'SEG1 COM connects to GND', juniorLabel: 'Display GND to GND', fromType: 'seven-seg', fromPin: 'COM', toType: 'arduino-uno', toPin: 'GND1' },
      ],
      mustPassElectricalChecks: true,
    },
    starterParts: () => parts.map((x) => ({ ...x })),
    solutionCircuit: () => ({ parts: parts.map((x) => ({ ...x })), wires }),
    defaultBlocks: [{ id: `${p}_b1`, kind: 'led-on', pin: 11 }, { id: `${p}_b2`, kind: 'wait', ms: 300 }],
    allowedBlockKinds: ['led-on', 'led-off', 'wait'],
    blockPins: [{ label: 'Data (11)', pin: 11 }],
  };
}

export function l298nCircuit(n: number): CircuitTemplate {
  const p = `e${n}`;
  const parts: CircuitPart[] = [
    { id: `${p}_uno`, type: 'arduino-uno', x: 55, y: 170, label: 'UNO1' },
    { id: `${p}_drv`, type: 'l298n', x: 390, y: 135, label: 'DRV1' },
    { id: `${p}_mot`, type: 'dc-motor', x: 575, y: 80, label: 'M1' },
  ];
  const wires: CircuitWire[] = [
    { id: `${p}_w1`, fromPartId: `${p}_uno`, fromPin: '5V', toPartId: `${p}_drv`, toPin: 'VCC', color: '#dc2626' },
    { id: `${p}_w2`, fromPartId: `${p}_uno`, fromPin: 'GND1', toPartId: `${p}_drv`, toPin: 'GND', color: '#1e293b' },
    { id: `${p}_w3`, fromPartId: `${p}_uno`, fromPin: 'D9', toPartId: `${p}_drv`, toPin: 'ENA', color: '#d97706' },
    { id: `${p}_w4`, fromPartId: `${p}_uno`, fromPin: 'D7', toPartId: `${p}_drv`, toPin: 'IN1', color: '#0284c7' },
    { id: `${p}_w5`, fromPartId: `${p}_uno`, fromPin: 'D8', toPartId: `${p}_drv`, toPin: 'IN2', color: '#7c3aed' },
    { id: `${p}_w6`, fromPartId: `${p}_drv`, fromPin: 'OUT1', toPartId: `${p}_mot`, toPin: 'POS', color: '#16a34a' },
    { id: `${p}_w7`, fromPartId: `${p}_drv`, fromPin: 'OUT2', toPartId: `${p}_mot`, toPin: 'NEG', color: '#0f172a' },
  ];
  return {
    components: [UNO_CARD, L298N_CARD, MOTOR_CARD],
    wireSteps: [
      wireStep('w1', 'UNO1 · 5V / GND', 'DRV1 · VCC / GND', '#dc2626', 'Red & Black', 'Powers the L298N driver logic and shares ground.', 'Powers the motor helper board.'),
      wireStep('w2', 'UNO1 · D9', 'DRV1 · ENA', '#d97706', 'Amber', 'Enable/PWM pin controls motor speed.', 'Turns the motor power on and sets speed.'),
      wireStep('w3', 'UNO1 · D7 / D8', 'DRV1 · IN1 / IN2', '#0284c7', 'Blue & Purple', 'Direction control pins for Forward, Reverse, and Stop.', 'Picks forward, backward, or stop!'),
      wireStep('w4', 'DRV1 · OUT1 / OUT2', 'M1 · + / −', '#16a34a', 'Green & Black', 'Connects the H-bridge outputs to the DC motor.', 'Connects the driver to the spinning motor.'),
    ],
    wiringCheck: {
      requiredPartCounts: { 'arduino-uno': 1, l298n: 1, 'dc-motor': 1 },
      connections: [
        { label: 'DRV1 VCC connects to 5V', juniorLabel: 'Driver VCC to 5V', fromType: 'l298n', fromPin: 'VCC', toType: 'arduino-uno', toPin: '5V' },
        { label: 'DRV1 GND connects to GND', juniorLabel: 'Driver GND to GND', fromType: 'l298n', fromPin: 'GND', toType: 'arduino-uno', toPin: 'GND1' },
        { label: 'DRV1 ENA connects to D9', juniorLabel: 'ENA to D9', fromType: 'l298n', fromPin: 'ENA', toType: 'arduino-uno', toPin: 'D9' },
        { label: 'DRV1 IN1 connects to D7', juniorLabel: 'IN1 to D7', fromType: 'l298n', fromPin: 'IN1', toType: 'arduino-uno', toPin: 'D7' },
        { label: 'DRV1 IN2 connects to D8', juniorLabel: 'IN2 to D8', fromType: 'l298n', fromPin: 'IN2', toType: 'arduino-uno', toPin: 'D8' },
        { label: 'DRV1 OUT1 connects to M1 (+)', juniorLabel: 'OUT1 to motor (+)', fromType: 'l298n', fromPin: 'OUT1', toType: 'dc-motor', toPin: 'POS' },
        { label: 'DRV1 OUT2 connects to M1 (−)', juniorLabel: 'OUT2 to motor (−)', fromType: 'l298n', fromPin: 'OUT2', toType: 'dc-motor', toPin: 'NEG' },
      ],
      mustPassElectricalChecks: true,
    },
    starterParts: () => parts.map((x) => ({ ...x })),
    solutionCircuit: () => ({ parts: parts.map((x) => ({ ...x })), wires }),
    defaultBlocks: [{ id: `${p}_b1`, kind: 'led-on', pin: 7 }, { id: `${p}_b2`, kind: 'wait', ms: 1000 }],
    allowedBlockKinds: ['led-on', 'led-off', 'wait'],
    blockPins: [{ label: 'Forward IN1 (7)', pin: 7 }, { label: 'Reverse IN2 (8)', pin: 8 }],
  };
}

export function dcMotorPwmCircuit(n: number): CircuitTemplate {
  const p = `e${n}`;
  const parts: CircuitPart[] = [
    { id: `${p}_uno`, type: 'arduino-uno', x: 55, y: 170, label: 'UNO1' },
    { id: `${p}_pot`, type: 'potentiometer', x: 390, y: 205, label: 'POT1', props: { potPercent: 60 } },
    { id: `${p}_mot`, type: 'dc-motor', x: 430, y: 60, label: 'M1' },
  ];
  const wires: CircuitWire[] = [
    { id: `${p}_w1`, fromPartId: `${p}_uno`, fromPin: '5V', toPartId: `${p}_pot`, toPin: 'VCC', color: '#dc2626' },
    { id: `${p}_w2`, fromPartId: `${p}_pot`, fromPin: 'SIG', toPartId: `${p}_uno`, toPin: 'A0', color: '#0284c7' },
    { id: `${p}_w3`, fromPartId: `${p}_pot`, fromPin: 'GND', toPartId: `${p}_uno`, toPin: 'GND1', color: '#1e293b' },
    { id: `${p}_w4`, fromPartId: `${p}_uno`, fromPin: 'D9', toPartId: `${p}_mot`, toPin: 'POS', color: '#d97706' },
    { id: `${p}_w5`, fromPartId: `${p}_mot`, fromPin: 'NEG', toPartId: `${p}_uno`, toPin: 'GND_TOP', color: '#1e293b' },
  ];
  return {
    components: [UNO_CARD, POT_CARD, MOTOR_CARD],
    wireSteps: [
      wireStep('w1', 'UNO1 · 5V / GND', 'POT1 · VCC / GND', '#dc2626', 'Red & Black', 'Powers the potentiometer speed dial.', 'Gives power to the turning knob.'),
      wireStep('w2', 'POT1 · SIG', 'UNO1 · A0', '#0284c7', 'Blue', 'Sends analog voltage (0–1023) to set speed.', 'Tells Arduino how fast to spin!'),
      wireStep('w3', 'UNO1 · D9 → M1 (+)', 'M1 (−) → GND', '#d97706', 'Amber & Black', 'Drives the motor with PWM speed pulses from D9 (use a driver/MOSFET in real life).', 'Spins the motor fast or slow!'),
    ],
    wiringCheck: {
      requiredPartCounts: { 'arduino-uno': 1, potentiometer: 1, 'dc-motor': 1 },
      connections: [
        { label: 'POT1 VCC connects to 5V', juniorLabel: 'Knob VCC to 5V', fromType: 'potentiometer', fromPin: 'VCC', toType: 'arduino-uno', toPin: '5V' },
        { label: 'POT1 SIG connects to A0', juniorLabel: 'Knob SIG to A0', fromType: 'potentiometer', fromPin: 'SIG', toType: 'arduino-uno', toPin: 'A0' },
        { label: 'POT1 GND connects to GND', juniorLabel: 'Knob GND to GND', fromType: 'potentiometer', fromPin: 'GND', toType: 'arduino-uno', toPin: 'GND1' },
        { label: 'D9 connects to M1 (+)', juniorLabel: 'D9 to motor (+)', fromType: 'arduino-uno', fromPin: 'D9', toType: 'dc-motor', toPin: 'POS' },
        { label: 'M1 (−) connects to GND', juniorLabel: 'Motor (−) to GND', fromType: 'dc-motor', fromPin: 'NEG', toType: 'arduino-uno', toPin: 'GND1' },
      ],
      mustPassElectricalChecks: true,
    },
    starterParts: () => parts.map((x) => ({ ...x })),
    solutionCircuit: () => ({ parts: parts.map((x) => ({ ...x })), wires }),
    defaultBlocks: [{ id: `${p}_b1`, kind: 'led-on', pin: 9 }, { id: `${p}_b2`, kind: 'wait', ms: 600 }],
    allowedBlockKinds: ['led-on', 'led-off', 'wait'],
    blockPins: [{ label: 'Motor PWM (9)', pin: 9 }],
  };
}

export function stepperCircuit(n: number): CircuitTemplate {
  const p = `e${n}`;
  const parts: CircuitPart[] = [
    { id: `${p}_uno`, type: 'arduino-uno', x: 55, y: 160, label: 'UNO1' },
    { id: `${p}_stp`, type: 'stepper-28byj', x: 420, y: 115, label: 'STP1' },
  ];
  const wires: CircuitWire[] = [
    { id: `${p}_w1`, fromPartId: `${p}_uno`, fromPin: '5V', toPartId: `${p}_stp`, toPin: 'VCC', color: '#dc2626' },
    { id: `${p}_w2`, fromPartId: `${p}_uno`, fromPin: 'GND1', toPartId: `${p}_stp`, toPin: 'GND', color: '#1e293b' },
    { id: `${p}_w3`, fromPartId: `${p}_uno`, fromPin: 'D8', toPartId: `${p}_stp`, toPin: 'IN1', color: '#0284c7' },
    { id: `${p}_w4`, fromPartId: `${p}_uno`, fromPin: 'D9', toPartId: `${p}_stp`, toPin: 'IN2', color: '#16a34a' },
    { id: `${p}_w5`, fromPartId: `${p}_uno`, fromPin: 'D10', toPartId: `${p}_stp`, toPin: 'IN3', color: '#d97706' },
    { id: `${p}_w6`, fromPartId: `${p}_uno`, fromPin: 'D11', toPartId: `${p}_stp`, toPin: 'IN4', color: '#7c3aed' },
  ];
  return {
    components: [UNO_CARD, STEPPER_CARD],
    wireSteps: [
      wireStep('w1', 'UNO1 · 5V / GND', 'STP1 · 5V / GND', '#dc2626', 'Red & Black', 'Powers the ULN2003 driver board and stepper motor.', 'Gives power to the step motor.'),
      wireStep('w2', 'UNO1 · D8–D11', 'STP1 · IN1–IN4', '#0284c7', 'Colors', 'Connects the 4 coil phase signals in order.', 'Connects the 4 stepping wires!'),
    ],
    wiringCheck: {
      requiredPartCounts: { 'arduino-uno': 1, 'stepper-28byj': 1 },
      connections: [
        { label: 'STP1 5V connects to 5V', juniorLabel: 'Motor 5V to 5V', fromType: 'stepper-28byj', fromPin: 'VCC', toType: 'arduino-uno', toPin: '5V' },
        { label: 'STP1 GND connects to GND', juniorLabel: 'Motor GND to GND', fromType: 'stepper-28byj', fromPin: 'GND', toType: 'arduino-uno', toPin: 'GND1' },
        { label: 'STP1 IN1 connects to D8', juniorLabel: 'IN1 to D8', fromType: 'stepper-28byj', fromPin: 'IN1', toType: 'arduino-uno', toPin: 'D8' },
        { label: 'STP1 IN2 connects to D9', juniorLabel: 'IN2 to D9', fromType: 'stepper-28byj', fromPin: 'IN2', toType: 'arduino-uno', toPin: 'D9' },
        { label: 'STP1 IN3 connects to D10', juniorLabel: 'IN3 to D10', fromType: 'stepper-28byj', fromPin: 'IN3', toType: 'arduino-uno', toPin: 'D10' },
        { label: 'STP1 IN4 connects to D11', juniorLabel: 'IN4 to D11', fromType: 'stepper-28byj', fromPin: 'IN4', toType: 'arduino-uno', toPin: 'D11' },
      ],
      mustPassElectricalChecks: true,
    },
    starterParts: () => parts.map((x) => ({ ...x })),
    solutionCircuit: () => ({ parts: parts.map((x) => ({ ...x })), wires }),
    defaultBlocks: [{ id: `${p}_b1`, kind: 'led-on', pin: 8 }, { id: `${p}_b2`, kind: 'wait', ms: 300 }],
    allowedBlockKinds: ['led-on', 'led-off', 'wait'],
    blockPins: [{ label: 'Coil 1 (8)', pin: 8 }],
  };
}

export function stepperPotCircuit(n: number): CircuitTemplate {
  const p = `e${n}`;
  const parts: CircuitPart[] = [
    { id: `${p}_uno`, type: 'arduino-uno', x: 50, y: 170, label: 'UNO1' },
    { id: `${p}_stp`, type: 'stepper-28byj', x: 420, y: 55, label: 'STP1' },
    { id: `${p}_pot`, type: 'potentiometer', x: 420, y: 225, label: 'POT1', props: { potPercent: 50 } },
  ];
  const wires: CircuitWire[] = [
    { id: `${p}_w1`, fromPartId: `${p}_uno`, fromPin: '5V', toPartId: `${p}_stp`, toPin: 'VCC', color: '#dc2626' },
    { id: `${p}_w2`, fromPartId: `${p}_uno`, fromPin: 'GND1', toPartId: `${p}_stp`, toPin: 'GND', color: '#1e293b' },
    { id: `${p}_w3`, fromPartId: `${p}_uno`, fromPin: 'D8', toPartId: `${p}_stp`, toPin: 'IN1', color: '#0284c7' },
    { id: `${p}_w4`, fromPartId: `${p}_uno`, fromPin: 'D9', toPartId: `${p}_stp`, toPin: 'IN2', color: '#16a34a' },
    { id: `${p}_w5`, fromPartId: `${p}_uno`, fromPin: 'D10', toPartId: `${p}_stp`, toPin: 'IN3', color: '#d97706' },
    { id: `${p}_w6`, fromPartId: `${p}_uno`, fromPin: 'D11', toPartId: `${p}_stp`, toPin: 'IN4', color: '#7c3aed' },
    { id: `${p}_w7`, fromPartId: `${p}_uno`, fromPin: '5V', toPartId: `${p}_pot`, toPin: 'VCC', color: '#dc2626' },
    { id: `${p}_w8`, fromPartId: `${p}_pot`, fromPin: 'SIG', toPartId: `${p}_uno`, toPin: 'A0', color: '#0ea5e9' },
    { id: `${p}_w9`, fromPartId: `${p}_pot`, fromPin: 'GND', toPartId: `${p}_uno`, toPin: 'GND2', color: '#1e293b' },
  ];
  return {
    components: [UNO_CARD, STEPPER_CARD, POT_CARD],
    wireSteps: [
      wireStep('w1', 'UNO1 · 5V / GND', 'STP1 · 5V / GND', '#dc2626', 'Red & Black', 'Powers the ULN2003 driver and stepper motor.', 'Powers the exact-step motor.'),
      wireStep('w2', 'UNO1 · D8–D11', 'STP1 · IN1–IN4', '#0284c7', 'Colors', 'Connects the 4 stepping coils.', 'Connects the 4 coil wires!'),
      wireStep('w3', 'POT1 · VCC / SIG / GND', 'UNO1 · 5V / A0 / GND', '#0ea5e9', 'Cyan', 'Turns the dial to pick the exact target step position.', 'Dial sets where the motor points!'),
    ],
    wiringCheck: {
      requiredPartCounts: { 'arduino-uno': 1, 'stepper-28byj': 1, potentiometer: 1 },
      connections: [
        { label: 'STP1 5V connects to 5V', juniorLabel: 'Motor 5V to 5V', fromType: 'stepper-28byj', fromPin: 'VCC', toType: 'arduino-uno', toPin: '5V' },
        { label: 'STP1 IN1 connects to D8', juniorLabel: 'IN1 to D8', fromType: 'stepper-28byj', fromPin: 'IN1', toType: 'arduino-uno', toPin: 'D8' },
        { label: 'STP1 IN4 connects to D11', juniorLabel: 'IN4 to D11', fromType: 'stepper-28byj', fromPin: 'IN4', toType: 'arduino-uno', toPin: 'D11' },
        { label: 'POT1 SIG connects to A0', juniorLabel: 'Knob SIG to A0', fromType: 'potentiometer', fromPin: 'SIG', toType: 'arduino-uno', toPin: 'A0' },
        { label: 'POT1 GND connects to GND', juniorLabel: 'Knob GND to GND', fromType: 'potentiometer', fromPin: 'GND', toType: 'arduino-uno', toPin: 'GND1' },
      ],
      mustPassElectricalChecks: true,
    },
    starterParts: () => parts.map((x) => ({ ...x })),
    solutionCircuit: () => ({ parts: parts.map((x) => ({ ...x })), wires }),
    defaultBlocks: [{ id: `${p}_b1`, kind: 'led-on', pin: 8 }, { id: `${p}_b2`, kind: 'wait', ms: 300 }],
    allowedBlockKinds: ['led-on', 'led-off', 'wait'],
    blockPins: [{ label: 'Coil 1 (8)', pin: 8 }],
  };
}

export function rtcLcdCircuit(n: number): CircuitTemplate {
  const p = `e${n}`;
  const parts: CircuitPart[] = [
    { id: `${p}_uno`, type: 'arduino-uno', x: 55, y: 170, label: 'UNO1' },
    { id: `${p}_lcd`, type: 'lcd16x2', x: 425, y: 55, label: 'LCD1' },
    { id: `${p}_rtc`, type: 'ds3231', x: 435, y: 225, label: 'RTC1' },
  ];
  const wires: CircuitWire[] = [
    { id: `${p}_w1`, fromPartId: `${p}_uno`, fromPin: '5V', toPartId: `${p}_lcd`, toPin: 'VCC', color: '#dc2626' },
    { id: `${p}_w2`, fromPartId: `${p}_uno`, fromPin: 'GND1', toPartId: `${p}_lcd`, toPin: 'GND', color: '#1e293b' },
    { id: `${p}_w3`, fromPartId: `${p}_uno`, fromPin: 'A4', toPartId: `${p}_lcd`, toPin: 'SDA', color: '#0284c7' },
    { id: `${p}_w4`, fromPartId: `${p}_uno`, fromPin: 'A5', toPartId: `${p}_lcd`, toPin: 'SCL', color: '#16a34a' },
    { id: `${p}_w5`, fromPartId: `${p}_uno`, fromPin: '5V', toPartId: `${p}_rtc`, toPin: 'VCC', color: '#dc2626' },
    { id: `${p}_w6`, fromPartId: `${p}_uno`, fromPin: 'GND2', toPartId: `${p}_rtc`, toPin: 'GND', color: '#1e293b' },
    { id: `${p}_w7`, fromPartId: `${p}_uno`, fromPin: 'A4', toPartId: `${p}_rtc`, toPin: 'SDA', color: '#0284c7' },
    { id: `${p}_w8`, fromPartId: `${p}_uno`, fromPin: 'A5', toPartId: `${p}_rtc`, toPin: 'SCL', color: '#16a34a' },
  ];
  return {
    components: [UNO_CARD, LCD_CARD, RTC_CARD],
    wireSteps: [
      wireStep('w1', 'UNO1 · 5V / GND', 'LCD1 & RTC1 · 5V / GND', '#dc2626', 'Red & Black', 'Powers both the 16×2 LCD and the DS3231 RTC clock.', 'Powers both the screen and the clock!'),
      wireStep('w2', 'UNO1 · A4 (SDA)', 'LCD1 & RTC1 · SDA', '#0284c7', 'Blue', 'Shared I2C data wire (LCD at 0x27, RTC at 0x68).', 'Both modules share the blue data wire!'),
      wireStep('w3', 'UNO1 · A5 (SCL)', 'LCD1 & RTC1 · SCL', '#16a34a', 'Green', 'Shared I2C clock wire keeping both devices in sync.', 'Both modules share the green clock wire!'),
    ],
    wiringCheck: {
      requiredPartCounts: { 'arduino-uno': 1, lcd16x2: 1, ds3231: 1 },
      connections: [
        { label: 'LCD1 VCC connects to 5V', juniorLabel: 'Screen VCC to 5V', fromType: 'lcd16x2', fromPin: 'VCC', toType: 'arduino-uno', toPin: '5V' },
        { label: 'LCD1 SDA connects to A4', juniorLabel: 'Screen SDA to A4', fromType: 'lcd16x2', fromPin: 'SDA', toType: 'arduino-uno', toPin: 'A4' },
        { label: 'LCD1 SCL connects to A5', juniorLabel: 'Screen SCL to A5', fromType: 'lcd16x2', fromPin: 'SCL', toType: 'arduino-uno', toPin: 'A5' },
        { label: 'RTC1 VCC connects to 5V', juniorLabel: 'Clock VCC to 5V', fromType: 'ds3231', fromPin: 'VCC', toType: 'arduino-uno', toPin: '5V' },
        { label: 'RTC1 SDA connects to A4', juniorLabel: 'Clock SDA to A4', fromType: 'ds3231', fromPin: 'SDA', toType: 'arduino-uno', toPin: 'A4' },
        { label: 'RTC1 SCL connects to A5', juniorLabel: 'Clock SCL to A5', fromType: 'ds3231', fromPin: 'SCL', toType: 'arduino-uno', toPin: 'A5' },
      ],
      mustPassElectricalChecks: true,
    },
    starterParts: () => parts.map((x) => ({ ...x })),
    solutionCircuit: () => ({ parts: parts.map((x) => ({ ...x })), wires }),
    defaultBlocks: [{ id: `${p}_b1`, kind: 'led-on', pin: 13 }, { id: `${p}_b2`, kind: 'wait', ms: 1000 }],
    allowedBlockKinds: ['led-on', 'led-off', 'wait'],
    blockPins: [{ label: 'Status (13)', pin: 13 }],
  };
}

export function ledButtonCircuit(n: number, ledPin: `D${number}` = 'D13', btnPin: `D${number}` = 'D2', color: LedColor = 'green'): CircuitTemplate {
  const p = `e${n}`;
  const ledNum = Number(ledPin.slice(1));
  const btnNum = Number(btnPin.slice(1));
  const parts: CircuitPart[] = [
    { id: `${p}_uno`, type: 'arduino-uno', x: 60, y: 185, label: 'UNO1' },
    { id: `${p}_r1`, type: 'resistor', x: 245, y: 72, label: 'R1', props: { resistanceOhms: 220 } },
    { id: `${p}_led`, type: 'led', x: 425, y: 50, label: 'LED1', props: { ledColor: color } },
    { id: `${p}_btn`, type: 'button', x: 425, y: 205, label: 'BTN1' },
  ];
  const wires: CircuitWire[] = [
    { id: `${p}_w1`, fromPartId: `${p}_uno`, fromPin: ledPin, toPartId: `${p}_r1`, toPin: '1', color: '#dc2626' },
    { id: `${p}_w2`, fromPartId: `${p}_r1`, fromPin: '2', toPartId: `${p}_led`, toPin: 'A', color: '#d97706' },
    { id: `${p}_w3`, fromPartId: `${p}_led`, fromPin: 'K', toPartId: `${p}_uno`, toPin: 'GND_TOP', color: '#1e293b' },
    { id: `${p}_w4`, fromPartId: `${p}_uno`, fromPin: btnPin, toPartId: `${p}_btn`, toPin: '1A', color: '#0284c7' },
    { id: `${p}_w5`, fromPartId: `${p}_btn`, fromPin: '2B', toPartId: `${p}_uno`, toPin: 'GND1', color: '#1e293b' },
  ];
  return {
    components: [UNO_CARD, makeResCard(), makeLedCard('Status LED'), BUTTON_CARD],
    wireSteps: [
      wireStep('w1', `UNO1 · ${ledPin}`, 'R1 → LED1 A (+) → GND', '#dc2626', 'Red', `Connects output LED on pin ${ledNum}.`, `Connects light to pin ${ledNum}.`),
      wireStep('w2', `UNO1 · ${btnPin}`, 'BTN1 · 1a', '#0284c7', 'Blue', `Sends button trigger to interrupt/input pin ${btnNum}.`, `Listens to the button on pin ${btnNum}!`),
      wireStep('w3', 'BTN1 · 2b', 'UNO1 · GND', '#1e293b', 'Black', 'Pulls input LOW when pressed.', 'Connects button back to GND.'),
    ],
    wiringCheck: {
      requiredPartCounts: { 'arduino-uno': 1, resistor: 1, led: 1, button: 1 },
      connections: [
        { label: `Pin ${ledPin} reaches LED A (+) via resistor`, juniorLabel: `Pin ${ledNum} to light (+)`, fromType: 'arduino-uno', fromPin: ledPin, toType: 'led', toPin: 'A', allowViaResistor: true },
        { label: 'LED K (−) returns to GND', juniorLabel: 'Light (−) to GND', fromType: 'led', fromPin: 'K', toType: 'arduino-uno', toPin: 'GND1' },
        { label: `Pin ${btnPin} connects to button side 1`, juniorLabel: `Pin ${btnNum} to button`, fromType: 'arduino-uno', fromPin: btnPin, toType: 'button', toPin: '1A' },
        { label: 'Button side 2 connects to GND', juniorLabel: 'Button side 2 to GND', fromType: 'button', fromPin: '2B', toType: 'arduino-uno', toPin: 'GND1' },
      ],
      mustPassElectricalChecks: true,
    },
    starterParts: () => parts.map((x) => ({ ...x })),
    solutionCircuit: () => ({ parts: parts.map((x) => ({ ...x })), wires }),
    defaultBlocks: [{ id: `${p}_b1`, kind: 'if-button', pin: ledNum }],
    allowedBlockKinds: ['if-button', 'led-on', 'led-off', 'wait'],
    blockPins: [{ label: `LED (Pin ${ledNum})`, pin: ledNum }],
  };
}

export function multiLedCircuit(n: number, count: 3 | 4 = 4): CircuitTemplate {
  const p = `e${n}`;
  const pins: (`D${number}`)[] = ['D8', 'D9', 'D10', 'D11'].slice(0, count) as (`D${number}`)[];
  const colors: LedColor[] = ['red', 'yellow', 'green', 'blue'];
  const hexes = ['#dc2626', '#d97706', '#16a34a', '#0284c7'];
  const parts: CircuitPart[] = [{ id: `${p}_uno`, type: 'arduino-uno', x: 60, y: 210, label: 'UNO1' }];
  const wires: CircuitWire[] = [];
  const conns: WiringRequirement['connections'] = [];
  const wireSteps: WireExplanation[] = [];

  pins.forEach((pin, idx) => {
    const rId = `${p}_r${idx + 1}`;
    const lId = `${p}_l${idx + 1}`;
    parts.push(
      { id: rId, type: 'resistor', x: 230, y: 40 + idx * 42, label: `R${idx + 1}`, props: { resistanceOhms: 220 } },
      { id: lId, type: 'led', x: 400 + idx * 66, y: 36, label: `LED${idx + 1}`, props: { ledColor: colors[idx] } }
    );
    wires.push(
      { id: `${p}_wa${idx}`, fromPartId: `${p}_uno`, fromPin: pin, toPartId: rId, toPin: '1', color: hexes[idx] },
      { id: `${p}_wb${idx}`, fromPartId: rId, fromPin: '2', toPartId: lId, toPin: 'A', color: hexes[idx] },
      { id: `${p}_wc${idx}`, fromPartId: lId, fromPin: 'K', toPartId: `${p}_uno`, toPin: 'GND_TOP', color: '#1e293b' }
    );
    conns.push({
      label: `Pin ${pin} reaches an LED A (+) via resistor`,
      juniorLabel: `Pin ${pin.slice(1)} connects to a light (+)`,
      fromType: 'arduino-uno',
      fromPin: pin,
      toType: 'led',
      toPin: 'A',
      allowViaResistor: true,
    });
    wireSteps.push(wireStep(`w${idx + 1}`, `UNO1 · ${pin}`, `R${idx + 1} → LED${idx + 1} A (+)`, hexes[idx], colors[idx], `Drives channel ${idx + 1} safely via resistor.`, `Lights up lamp ${idx + 1}!`));
  });
  conns.push({ label: 'LED K (−) returns to GND', juniorLabel: 'Lights (−) return to GND', fromType: 'led', fromPin: 'K', toType: 'arduino-uno', toPin: 'GND1' });
  wireSteps.push(wireStep('wg', 'All LED K (−)', 'UNO1 · GND', '#1e293b', 'Black', 'Shared ground return for all indicator LEDs.', 'Connects all minus (−) legs to GND.'));

  return {
    components: [UNO_CARD, makeResCard(`${count}× 220 Ω`), makeLedCard(`${count}× Indicator LEDs`, 'Represent multi-bit output channels (segments, phases, or binary bits).')],
    wireSteps,
    wiringCheck: { requiredPartCounts: { 'arduino-uno': 1, resistor: count, led: count }, connections: conns, mustPassElectricalChecks: true },
    starterParts: () => parts.map((x) => ({ ...x })),
    solutionCircuit: () => ({ parts: parts.map((x) => ({ ...x })), wires }),
    defaultBlocks: [
      { id: `${p}_b1`, kind: 'led-on', pin: 8 }, { id: `${p}_b2`, kind: 'wait', ms: 300 },
      { id: `${p}_b3`, kind: 'led-off', pin: 8 }, { id: `${p}_b4`, kind: 'led-on', pin: 9 },
      { id: `${p}_b5`, kind: 'wait', ms: 300 }, { id: `${p}_b6`, kind: 'led-off', pin: 9 },
    ],
    allowedBlockKinds: ['led-on', 'led-off', 'wait'],
    blockPins: pins.map((pin) => ({ label: `LED (${pin})`, pin: Number(pin.slice(1)) })),
  };
}

export interface CompactLessonSpec {
  number: number;
  level: 2 | 3 | 4;
  title: string;
  juniorTitle: string;
  summary: string;
  aim: string;
  juniorAim: string;
  whatYouLearn: string[];
  circuit: CircuitTemplate;
  code: string;
  codeLines: { line: string; explain: string; juniorExplain?: string }[];
  runExpectation: string;
  runWhy: string;
  simulatorStatus?: 'supported' | 'partial' | 'needs-part';
  simulatorNote?: string;
  tasks: [Omit<LearningTask, 'id' | 'points'>, Omit<LearningTask, 'id' | 'points'>, Omit<LearningTask, 'id' | 'points'>];
  quiz: [Omit<QuizQuestion, 'id'>, Omit<QuizQuestion, 'id'>, Omit<QuizQuestion, 'id'>];
}

export function buildLesson(s: CompactLessonSpec): FullExperimentLesson {
  return {
    id: `exp-${s.number}`,
    number: s.number,
    level: s.level,
    title: s.title,
    juniorTitle: s.juniorTitle,
    summary: s.summary,
    points: 10,
    aim: s.aim,
    juniorAim: s.juniorAim,
    fullInstructions: [
      `Review every component's purpose and pin names in Step 2.`,
      `Study the pin-labeled reference diagram in Step 3 wire by wire.`,
      `In Step 4 (Build It), wire the parts yourself using Show Wiring Hint if needed, then pass Check My Wiring.`,
      `Inspect the Arduino sketch in Step 5 line by line, then run/preview it in Step 6.`,
      `Complete all 3 hands-on tasks in Step 7 and answer 3/3 quiz questions in Step 8 to unlock Experiment ${s.number + 1}.`,
    ],
    juniorFullInstructions: [
      `Look at the pictures of each part in Step 2.`,
      `Copy the pin-labeled diagram in Step 4 (use Show Wiring Hint if stuck!).`,
      `Read the block guide in Step 5 before trying blocks.`,
      `Tap Run in Step 6, finish all 3 tasks in Step 7, and answer the quiz to unlock the next experiment!`,
    ],
    whatYouLearn: s.whatYouLearn,
    juniorWhatYouLearn: s.whatYouLearn,
    adultHelperNote:
      'Let the learner use Show Wiring Hint to spot one wire at a time instead of wiring for them. Encourage predicting before clicking Run!',
    components: s.circuit.components,
    wireSteps: s.circuit.wireSteps,
    wiringCheck: s.circuit.wiringCheck,
    starterParts: s.circuit.starterParts,
    solutionCircuit: s.circuit.solutionCircuit,
    code: s.code,
    codeLines: s.codeLines.map((cl) => ({
      line: cl.line,
      explain: cl.explain,
      juniorExplain: cl.juniorExplain ?? cl.explain,
    })),
    defaultBlocks: s.circuit.defaultBlocks,
    allowedBlockKinds: s.circuit.allowedBlockKinds,
    blockPins: s.circuit.blockPins,
    runExpectation: s.runExpectation,
    juniorRunExpectation: s.runExpectation,
    runWhy: s.runWhy,
    juniorRunWhy: s.runWhy,
    simulatorStatus: s.simulatorStatus ?? 'supported',
    simulatorNote: s.simulatorNote,
    tasks: s.tasks.map((t, i) => ({ ...t, id: `t${i + 1}`, points: 5 })),
    quiz: s.quiz.map((q, i) => ({ ...q, id: `q${i + 1}` })),
  };
}
