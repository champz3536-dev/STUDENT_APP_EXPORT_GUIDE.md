import type { CircuitPart, CircuitWire } from '../types/project';
import type { FullExperimentLesson, LearningTask, QuizQuestion } from '../types/learning';
import {
  BUTTON_CARD,
  BUZZER_CARD,
  DHT_CARD,
  HCSR04_CARD,
  LCD_CARD,
  LDR_CARD,
  MOTOR_CARD,
  RELAY_CARD,
  SERVO_CARD,
  UNO_CARD,
  dhtCircuit,
  ldrCircuit,
  makeLedCard,
  makeResCard,
  multiLedCircuit,
  relayCircuit,
  ultrasonicCircuit,
  wireStep,
  type CircuitTemplate,
} from './curriculumBuilders';

interface CapstoneSpec {
  id: string;
  level: 1 | 2 | 3 | 4;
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
  tasks: [
    Omit<LearningTask, 'id' | 'points'>,
    Omit<LearningTask, 'id' | 'points'>,
    Omit<LearningTask, 'id' | 'points'>,
  ];
  quiz: [
    Omit<QuizQuestion, 'id'>,
    Omit<QuizQuestion, 'id'>,
    Omit<QuizQuestion, 'id'>,
  ];
}

function buildCapstoneLesson(s: CapstoneSpec): FullExperimentLesson {
  return {
    id: s.id,
    number: s.level,
    level: s.level,
    title: s.title,
    juniorTitle: s.juniorTitle,
    summary: s.summary,
    points: 50,
    aim: s.aim,
    juniorAim: s.juniorAim,
    fullInstructions: [
      `Review all components and pin roles needed for your Level ${s.level} capstone project in Step 2.`,
      `Study the pin-labeled reference wiring diagram in Step 3.`,
      `In Step 4 (Build It), wire the complete circuit yourself and pass Check My Wiring.`,
      `In Step 5 (Code), write or copy the Arduino sketch and pass Check Code.`,
      `Run the live simulation in Step 6 for at least 1.5 seconds to verify real behavior.`,
      `Finish all 3 project tasks in Step 7, then pass the 3/3 final check in Step 8 to unlock the Mark Project Complete (+50 pts) button.`,
    ],
    juniorFullInstructions: [
      `Look at every part you need for your Level ${s.level} project in Step 2.`,
      `Follow the diagram in Step 3 and connect your wires in Step 4 until Check My Wiring turns green!`,
      `Read the block instructions in Step 5, then arrange your blocks.`,
      `Press Run in Step 6 to watch your project come alive!`,
      `Finish all 3 tasks in Step 7 and answer 3/3 in Step 8 to unlock your Complete Project button!`,
    ],
    whatYouLearn: s.whatYouLearn,
    juniorWhatYouLearn: s.whatYouLearn,
    adultHelperNote:
      'Let the learner complete each step independently—this capstone combines skills from the entire level!',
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
    simulatorStatus: 'supported',
    tasks: s.tasks.map((t, i) => ({ ...t, id: `t${i + 1}`, points: 0 })),
    quiz: s.quiz.map((q, i) => ({ ...q, id: `q${i + 1}` })),
  };
}

function doorbellProjectCircuit(): CircuitTemplate {
  const parts: CircuitPart[] = [
    { id: 'cp_db_uno', type: 'arduino-uno', x: 55, y: 195, label: 'UNO1' },
    { id: 'cp_db_r1', type: 'resistor', x: 230, y: 65, label: 'R1', props: { resistanceOhms: 220 } },
    { id: 'cp_db_led1', type: 'led', x: 390, y: 45, label: 'LED1', props: { ledColor: 'yellow' } },
    { id: 'cp_db_bz1', type: 'buzzer', x: 475, y: 55, label: 'BZ1' },
    { id: 'cp_db_btn1', type: 'button', x: 420, y: 215, label: 'BTN1' },
  ];
  const wires: CircuitWire[] = [
    { id: 'cp_db_w1', fromPartId: 'cp_db_uno', fromPin: 'D13', toPartId: 'cp_db_r1', toPin: '1', color: '#dc2626' },
    { id: 'cp_db_w2', fromPartId: 'cp_db_r1', fromPin: '2', toPartId: 'cp_db_led1', toPin: 'A', color: '#d97706' },
    { id: 'cp_db_w3', fromPartId: 'cp_db_led1', fromPin: 'K', toPartId: 'cp_db_uno', toPin: 'GND_TOP', color: '#1e293b' },
    { id: 'cp_db_w4', fromPartId: 'cp_db_uno', fromPin: 'D8', toPartId: 'cp_db_bz1', toPin: 'POS', color: '#7c3aed' },
    { id: 'cp_db_w5', fromPartId: 'cp_db_bz1', fromPin: 'NEG', toPartId: 'cp_db_uno', toPin: 'GND_TOP', color: '#1e293b' },
    { id: 'cp_db_w6', fromPartId: 'cp_db_uno', fromPin: 'D2', toPartId: 'cp_db_btn1', toPin: '1A', color: '#0284c7' },
    { id: 'cp_db_w7', fromPartId: 'cp_db_btn1', fromPin: '2B', toPartId: 'cp_db_uno', toPin: 'GND1', color: '#1e293b' },
  ];
  return {
    components: [UNO_CARD, BUTTON_CARD, BUZZER_CARD, makeResCard(), makeLedCard('Indicator LED')],
    wireSteps: [
      wireStep('w1', 'UNO1 · D13', 'R1 · 1 → LED1 A (+)', '#dc2626', 'Red', 'Lights the indicator LED safely while the bell rings.', 'Sends safe power to the doorbell light.'),
      wireStep('w2', 'LED1 · K (−)', 'UNO1 · GND', '#1e293b', 'Black', 'Returns LED current to ground.', 'Connects the light back to GND.'),
      wireStep('w3', 'UNO1 · D8', 'BZ1 · POS (+)', '#7c3aed', 'Violet', 'Drives the piezo chime tone.', 'Sends the chime sound to the buzzer.'),
      wireStep('w4', 'BZ1 · NEG (−)', 'UNO1 · GND', '#1e293b', 'Black', 'Returns buzzer current to ground.', 'Connects the buzzer back to GND.'),
      wireStep('w5', 'UNO1 · D2', 'BTN1 · 1a', '#0284c7', 'Blue', 'Reads doorbell presses using INPUT_PULLUP.', 'Listens for visitors pressing the button!'),
      wireStep('w6', 'BTN1 · 2b', 'UNO1 · GND', '#1e293b', 'Black', 'Pulls pin D2 LOW when pressed.', 'Connects the button back to GND.'),
    ],
    wiringCheck: {
      requiredPartCounts: { 'arduino-uno': 1, button: 1, buzzer: 1, resistor: 1, led: 1 },
      connections: [
        { label: 'Pin D13 reaches LED A (+) through a resistor', juniorLabel: 'Pin 13 to light (+) via resistor', fromType: 'arduino-uno', fromPin: 'D13', toType: 'led', toPin: 'A', allowViaResistor: true },
        { label: 'LED K (−) returns to Arduino GND', juniorLabel: 'Light (−) to GND', fromType: 'led', fromPin: 'K', toType: 'arduino-uno', toPin: 'GND1' },
        { label: 'Pin D8 connects to buzzer POS (+)', juniorLabel: 'Pin 8 to buzzer (+)', fromType: 'arduino-uno', fromPin: 'D8', toType: 'buzzer', toPin: 'POS' },
        { label: 'Buzzer NEG (−) connects to GND', juniorLabel: 'Buzzer (−) to GND', fromType: 'buzzer', fromPin: 'NEG', toType: 'arduino-uno', toPin: 'GND1' },
        { label: 'Pin D2 connects to button side 1', juniorLabel: 'Pin 2 to button side 1', fromType: 'arduino-uno', fromPin: 'D2', toType: 'button', toPin: '1A' },
        { label: 'Button side 2 connects to GND', juniorLabel: 'Button side 2 to GND', fromType: 'button', fromPin: '2B', toType: 'arduino-uno', toPin: 'GND1' },
      ],
      mustPassElectricalChecks: true,
    },
    starterParts: () => parts.map((x) => ({ ...x })),
    solutionCircuit: () => ({ parts: parts.map((x) => ({ ...x })), wires }),
    defaultBlocks: [
      { id: 'cp_db_b1', kind: 'if-button', pin: 13 },
      { id: 'cp_db_b2', kind: 'tone', pin: 8, freq: 880 },
      { id: 'cp_db_b3', kind: 'wait', ms: 300 },
      { id: 'cp_db_b4', kind: 'no-tone', pin: 8 },
    ],
    allowedBlockKinds: ['if-button', 'led-on', 'led-off', 'tone', 'no-tone', 'buzzer-on', 'buzzer-off', 'wait'],
    blockPins: [{ label: 'LED (Pin 13)', pin: 13 }, { label: 'Buzzer (Pin 8)', pin: 8 }],
  };
}

function parkingProjectCircuit(): CircuitTemplate {
  const parts: CircuitPart[] = [
    { id: 'cp_pk_uno', type: 'arduino-uno', x: 55, y: 175, label: 'UNO1' },
    { id: 'cp_pk_us', type: 'hcsr04', x: 250, y: 35, label: 'US1', props: { distanceCm: 45 } },
    { id: 'cp_pk_bz', type: 'buzzer', x: 465, y: 65, label: 'BZ1' },
    { id: 'cp_pk_lcd', type: 'lcd16x2', x: 430, y: 220, label: 'LCD1' },
  ];
  const wires: CircuitWire[] = [
    { id: 'cp_pk_w1', fromPartId: 'cp_pk_uno', fromPin: '5V', toPartId: 'cp_pk_us', toPin: 'VCC', color: '#dc2626' },
    { id: 'cp_pk_w2', fromPartId: 'cp_pk_uno', fromPin: 'D9', toPartId: 'cp_pk_us', toPin: 'TRIG', color: '#0284c7' },
    { id: 'cp_pk_w3', fromPartId: 'cp_pk_us', fromPin: 'ECHO', toPartId: 'cp_pk_uno', toPin: 'D10', color: '#16a34a' },
    { id: 'cp_pk_w4', fromPartId: 'cp_pk_us', fromPin: 'GND', toPartId: 'cp_pk_uno', toPin: 'GND_TOP', color: '#1e293b' },
    { id: 'cp_pk_w5', fromPartId: 'cp_pk_uno', fromPin: 'D8', toPartId: 'cp_pk_bz', toPin: 'POS', color: '#7c3aed' },
    { id: 'cp_pk_w6', fromPartId: 'cp_pk_bz', fromPin: 'NEG', toPartId: 'cp_pk_uno', toPin: 'GND_TOP', color: '#1e293b' },
    { id: 'cp_pk_w7', fromPartId: 'cp_pk_uno', fromPin: '5V', toPartId: 'cp_pk_lcd', toPin: 'VCC', color: '#dc2626' },
    { id: 'cp_pk_w8', fromPartId: 'cp_pk_uno', fromPin: 'GND1', toPartId: 'cp_pk_lcd', toPin: 'GND', color: '#1e293b' },
    { id: 'cp_pk_w9', fromPartId: 'cp_pk_uno', fromPin: 'A4', toPartId: 'cp_pk_lcd', toPin: 'SDA', color: '#0284c7' },
    { id: 'cp_pk_w10', fromPartId: 'cp_pk_uno', fromPin: 'A5', toPartId: 'cp_pk_lcd', toPin: 'SCL', color: '#16a34a' },
  ];
  return {
    components: [UNO_CARD, HCSR04_CARD, BUZZER_CARD, LCD_CARD],
    wireSteps: [
      wireStep('w1', 'UNO1 · 5V / D9 / D10 / GND', 'US1 · VCC / TRIG / ECHO / GND', '#0284c7', 'Blue', 'Connects HC-SR04 ultrasonic distance sensor.', 'Connects the bat distance sensor.'),
      wireStep('w2', 'UNO1 · D8 / GND', 'BZ1 · POS (+) / NEG (−)', '#7c3aed', 'Violet', 'Warning buzzer pitch rises as cars move closer.', 'Connects the parking beep speaker.'),
      wireStep('w3', 'UNO1 · 5V / GND / A4 / A5', 'LCD1 · VCC / GND / SDA / SCL', '#16a34a', 'Green', 'Displays live distance in cm on the I2C LCD.', 'Shows the distance right on the screen!'),
    ],
    wiringCheck: {
      requiredPartCounts: { 'arduino-uno': 1, hcsr04: 1, buzzer: 1, lcd16x2: 1 },
      connections: [
        { label: 'HC-SR04 VCC connects to 5V', juniorLabel: 'Sensor VCC to 5V', fromType: 'hcsr04', fromPin: 'VCC', toType: 'arduino-uno', toPin: '5V' },
        { label: 'HC-SR04 TRIG connects to D9', juniorLabel: 'Sensor TRIG to D9', fromType: 'hcsr04', fromPin: 'TRIG', toType: 'arduino-uno', toPin: 'D9' },
        { label: 'HC-SR04 ECHO connects to D10', juniorLabel: 'Sensor ECHO to D10', fromType: 'hcsr04', fromPin: 'ECHO', toType: 'arduino-uno', toPin: 'D10' },
        { label: 'Pin D8 connects to buzzer POS (+)', juniorLabel: 'Pin 8 to buzzer (+)', fromType: 'arduino-uno', fromPin: 'D8', toType: 'buzzer', toPin: 'POS' },
        { label: 'Buzzer NEG (−) connects to GND', juniorLabel: 'Buzzer (−) to GND', fromType: 'buzzer', fromPin: 'NEG', toType: 'arduino-uno', toPin: 'GND1' },
        { label: 'LCD SDA connects to A4', juniorLabel: 'LCD SDA to A4', fromType: 'lcd16x2', fromPin: 'SDA', toType: 'arduino-uno', toPin: 'A4' },
        { label: 'LCD SCL connects to A5', juniorLabel: 'LCD SCL to A5', fromType: 'lcd16x2', fromPin: 'SCL', toType: 'arduino-uno', toPin: 'A5' },
      ],
      mustPassElectricalChecks: true,
    },
    starterParts: () => parts.map((x) => ({ ...x })),
    solutionCircuit: () => ({ parts: parts.map((x) => ({ ...x })), wires }),
    defaultBlocks: [{ id: 'cp_pk_b1', kind: 'tone', pin: 8, freq: 880 }, { id: 'cp_pk_b2', kind: 'wait', ms: 300 }, { id: 'cp_pk_b3', kind: 'no-tone', pin: 8 }],
    allowedBlockKinds: ['tone', 'no-tone', 'wait'],
    blockPins: [{ label: 'Buzzer (8)', pin: 8 }],
  };
}

function blindStickProjectCircuit(): CircuitTemplate {
  const parts: CircuitPart[] = [
    { id: 'cp_bs_uno', type: 'arduino-uno', x: 50, y: 185, label: 'UNO1' },
    { id: 'cp_bs_us', type: 'hcsr04', x: 240, y: 30, label: 'US1', props: { distanceCm: 40 } },
    { id: 'cp_bs_bz', type: 'buzzer', x: 455, y: 30, label: 'BZ1' },
    { id: 'cp_bs_srv', type: 'servo', x: 470, y: 145, label: 'SRV1', props: { servoAngle: 90 } },
    { id: 'cp_bs_lcd', type: 'lcd16x2', x: 425, y: 270, label: 'LCD1' },
  ];
  const wires: CircuitWire[] = [
    { id: 'cp_bs_w1', fromPartId: 'cp_bs_uno', fromPin: '5V', toPartId: 'cp_bs_us', toPin: 'VCC', color: '#dc2626' },
    { id: 'cp_bs_w2', fromPartId: 'cp_bs_uno', fromPin: 'D9', toPartId: 'cp_bs_us', toPin: 'TRIG', color: '#0284c7' },
    { id: 'cp_bs_w3', fromPartId: 'cp_bs_us', fromPin: 'ECHO', toPartId: 'cp_bs_uno', toPin: 'D10', color: '#16a34a' },
    { id: 'cp_bs_w4', fromPartId: 'cp_bs_us', fromPin: 'GND', toPartId: 'cp_bs_uno', toPin: 'GND_TOP', color: '#1e293b' },
    { id: 'cp_bs_w5', fromPartId: 'cp_bs_uno', fromPin: 'D8', toPartId: 'cp_bs_bz', toPin: 'POS', color: '#7c3aed' },
    { id: 'cp_bs_w6', fromPartId: 'cp_bs_bz', fromPin: 'NEG', toPartId: 'cp_bs_uno', toPin: 'GND_TOP', color: '#1e293b' },
    { id: 'cp_bs_w7', fromPartId: 'cp_bs_uno', fromPin: '5V', toPartId: 'cp_bs_srv', toPin: 'VCC', color: '#dc2626' },
    { id: 'cp_bs_w8', fromPartId: 'cp_bs_uno', fromPin: 'D6', toPartId: 'cp_bs_srv', toPin: 'SIG', color: '#d97706' },
    { id: 'cp_bs_w9', fromPartId: 'cp_bs_srv', fromPin: 'GND', toPartId: 'cp_bs_uno', toPin: 'GND2', color: '#1e293b' },
    { id: 'cp_bs_w10', fromPartId: 'cp_bs_uno', fromPin: '5V', toPartId: 'cp_bs_lcd', toPin: 'VCC', color: '#dc2626' },
    { id: 'cp_bs_w11', fromPartId: 'cp_bs_uno', fromPin: 'GND1', toPartId: 'cp_bs_lcd', toPin: 'GND', color: '#1e293b' },
    { id: 'cp_bs_w12', fromPartId: 'cp_bs_uno', fromPin: 'A4', toPartId: 'cp_bs_lcd', toPin: 'SDA', color: '#0284c7' },
    { id: 'cp_bs_w13', fromPartId: 'cp_bs_uno', fromPin: 'A5', toPartId: 'cp_bs_lcd', toPin: 'SCL', color: '#16a34a' },
  ];
  return {
    components: [UNO_CARD, HCSR04_CARD, BUZZER_CARD, SERVO_CARD, LCD_CARD],
    wireSteps: [
      wireStep('w1', 'UNO1 · 5V / D9 / D10 / GND', 'US1 · VCC / TRIG / ECHO / GND', '#0284c7', 'Blue', 'Scans for obstacles in front of the smart stick.', 'Measures how far obstacles are!'),
      wireStep('w2', 'UNO1 · D8 / GND', 'BZ1 · POS (+) / NEG (−)', '#7c3aed', 'Violet', 'Tiered proximity warning tones.', 'Plays warning beeps for nearby walls.'),
      wireStep('w3', 'UNO1 · 5V / D6 / GND', 'SRV1 · VCC / SIG / GND', '#d97706', 'Amber', 'Tactile feedback indicator servo angle.', 'Moves the feedback arm when close!'),
      wireStep('w4', 'UNO1 · 5V / GND / A4 / A5', 'LCD1 · VCC / GND / SDA / SCL', '#16a34a', 'Green', 'Displays live distance tier status.', 'Shows SAFE, CAUTION, or STOP on screen.'),
    ],
    wiringCheck: {
      requiredPartCounts: { 'arduino-uno': 1, hcsr04: 1, buzzer: 1, servo: 1, lcd16x2: 1 },
      connections: [
        { label: 'HC-SR04 TRIG connects to D9', juniorLabel: 'Sensor TRIG to D9', fromType: 'hcsr04', fromPin: 'TRIG', toType: 'arduino-uno', toPin: 'D9' },
        { label: 'HC-SR04 ECHO connects to D10', juniorLabel: 'Sensor ECHO to D10', fromType: 'hcsr04', fromPin: 'ECHO', toType: 'arduino-uno', toPin: 'D10' },
        { label: 'Pin D8 connects to buzzer POS (+)', juniorLabel: 'Pin 8 to buzzer (+)', fromType: 'arduino-uno', fromPin: 'D8', toType: 'buzzer', toPin: 'POS' },
        { label: 'Servo SIG connects to D6', juniorLabel: 'Servo SIG to D6', fromType: 'servo', fromPin: 'SIG', toType: 'arduino-uno', toPin: 'D6' },
        { label: 'LCD SDA connects to A4', juniorLabel: 'LCD SDA to A4', fromType: 'lcd16x2', fromPin: 'SDA', toType: 'arduino-uno', toPin: 'A4' },
        { label: 'LCD SCL connects to A5', juniorLabel: 'LCD SCL to A5', fromType: 'lcd16x2', fromPin: 'SCL', toType: 'arduino-uno', toPin: 'A5' },
      ],
      mustPassElectricalChecks: true,
    },
    starterParts: () => parts.map((x) => ({ ...x })),
    solutionCircuit: () => ({ parts: parts.map((x) => ({ ...x })), wires }),
    defaultBlocks: [{ id: 'cp_bs_b1', kind: 'tone', pin: 8, freq: 880 }, { id: 'cp_bs_b2', kind: 'wait', ms: 300 }, { id: 'cp_bs_b3', kind: 'no-tone', pin: 8 }],
    allowedBlockKinds: ['tone', 'no-tone', 'wait'],
    blockPins: [{ label: 'Buzzer (8)', pin: 8 }],
  };
}

function homeAutomationCircuit(): CircuitTemplate {
  const base = relayCircuit(400, true);
  const parts: CircuitPart[] = [
    ...base.starterParts(),
    { id: 'cp_hm_btn', type: 'button', x: 250, y: 345, label: 'BTN1' },
    { id: 'cp_hm_r1', type: 'resistor', x: 350, y: 40, label: 'R1', props: { resistanceOhms: 220 } },
    { id: 'cp_hm_led', type: 'led', x: 480, y: 25, label: 'LED1', props: { ledColor: 'green' } },
  ];
  const baseSol = base.solutionCircuit();
  const wires: CircuitWire[] = [
    ...baseSol.wires,
    { id: 'cp_hm_w1', fromPartId: 'e400_uno', fromPin: 'D2', toPartId: 'cp_hm_btn', toPin: '1A', color: '#0284c7' },
    { id: 'cp_hm_w2', fromPartId: 'cp_hm_btn', fromPin: '2B', toPartId: 'e400_uno', toPin: 'GND1', color: '#1e293b' },
    { id: 'cp_hm_w3', fromPartId: 'e400_uno', fromPin: 'D13', toPartId: 'cp_hm_r1', toPin: '1', color: '#16a34a' },
    { id: 'cp_hm_w4', fromPartId: 'cp_hm_r1', fromPin: '2', toPartId: 'cp_hm_led', toPin: 'A', color: '#16a34a' },
    { id: 'cp_hm_w5', fromPartId: 'cp_hm_led', fromPin: 'K', toPartId: 'e400_uno', toPin: 'GND_TOP', color: '#1e293b' },
  ];
  return {
    components: [UNO_CARD, RELAY_CARD, MOTOR_CARD, BUTTON_CARD, makeResCard(), makeLedCard('Room Lamp LED')],
    wireSteps: [
      ...base.wireSteps,
      wireStep('w5', 'UNO1 · D2 / GND', 'BTN1 · 1a / 2b', '#0284c7', 'Blue', 'Wall switch button toggling the smart room devices.', 'Adds a wall switch button!'),
      wireStep('w6', 'UNO1 · D13', 'R1 → LED1 A (+) → GND', '#16a34a', 'Green', 'Low-voltage room indicator LED.', 'Connects the safe room light!'),
    ],
    wiringCheck: {
      requiredPartCounts: { 'arduino-uno': 1, relay: 1, 'dc-motor': 1, button: 1, resistor: 1, led: 1 },
      connections: [
        ...base.wiringCheck.connections,
        { label: 'Pin D2 connects to button side 1', juniorLabel: 'Pin 2 to button', fromType: 'arduino-uno', fromPin: 'D2', toType: 'button', toPin: '1A' },
        { label: 'Pin D13 reaches LED A (+) via resistor', juniorLabel: 'Pin 13 to light (+)', fromType: 'arduino-uno', fromPin: 'D13', toType: 'led', toPin: 'A', allowViaResistor: true },
        { label: 'LED K (−) returns to GND', juniorLabel: 'Light (−) to GND', fromType: 'led', fromPin: 'K', toType: 'arduino-uno', toPin: 'GND1' },
      ],
      mustPassElectricalChecks: true,
    },
    starterParts: () => parts.map((x) => ({ ...x })),
    solutionCircuit: () => ({ parts: parts.map((x) => ({ ...x })), wires }),
    defaultBlocks: [{ id: 'cp_hm_b1', kind: 'if-button', pin: 13 }, { id: 'cp_hm_b2', kind: 'led-on', pin: 7 }, { id: 'cp_hm_b3', kind: 'wait', ms: 500 }],
    allowedBlockKinds: ['if-button', 'led-on', 'led-off', 'wait'],
    blockPins: [{ label: 'Relay (D7)', pin: 7 }, { label: 'Room LED (D13)', pin: 13 }],
  };
}

export const CAPSTONE_LESSONS: FullExperimentLesson[] = [
  // ── LEVEL 1 CAPSTONE PROJECTS ──
  buildCapstoneLesson({
    id: 'proj-l1-traffic',
    level: 1,
    title: 'Traffic Signal',
    juniorTitle: 'Build a Complete Traffic Signal!',
    summary: 'Combine 3 LEDs with resistors and timed Serial status logs into a working intersection signal.',
    aim: 'Build a full 3-color traffic signal on D8 (Red), D9 (Yellow), and D10 (Green) with individual 220 Ω resistors and clear Serial Monitor logs for each phase.',
    juniorAim: 'Wire Red, Yellow, and Green lights and program them like a real road signal!',
    whatYouLearn: ['Multi-pin digital output coordination', 'Current limiting per LED', 'Clear Serial state logging'],
    circuit: multiLedCircuit(101, 3),
    code: `// Level 1 Capstone: Traffic Signal
const int RED = 8;
const int YELLOW = 9;
const int GREEN = 10;

void setup() {
  pinMode(RED, OUTPUT);
  pinMode(YELLOW, OUTPUT);
  pinMode(GREEN, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  digitalWrite(RED, LOW); digitalWrite(YELLOW, LOW); digitalWrite(GREEN, HIGH);
  Serial.println("SIGNAL: GREEN - GO");
  delay(2000);

  digitalWrite(GREEN, LOW); digitalWrite(YELLOW, HIGH);
  Serial.println("SIGNAL: YELLOW - SLOW");
  delay(1000);

  digitalWrite(YELLOW, LOW); digitalWrite(RED, HIGH);
  Serial.println("SIGNAL: RED - STOP");
  delay(2000);
}`,
    codeLines: [
      { line: 'const int RED = 8; YELLOW = 9; GREEN = 10;', explain: 'Assigns one digital pin to each traffic lamp.' },
      { line: 'Serial.println("SIGNAL: GREEN - GO");', explain: 'Reports the active signal phase to the Serial Monitor.' },
      { line: 'delay(2000); / delay(1000);', explain: 'Controls how long each signal stays illuminated.' },
    ],
    runExpectation: 'LEDs cycle Green (2s) → Yellow (1s) → Red (2s) while Serial Monitor prints each SIGNAL phase.',
    runWhy: 'Turning the previous pin LOW before lighting the next keeps only one traffic phase active at a time.',
    tasks: [
      { title: 'Check resistor protection', changePrompt: 'Verify all 3 LEDs each have their own 220 Ω resistor in Step 4.', juniorChangePrompt: 'Count your helper resistors — there should be 3!', predictQuestion: 'Why give each LED its own resistor?', predictOptions: ['So every lamp keeps safe, even brightness', 'To save wires', 'To change voltage to 12V'], correctPredictionIndex: 0, explanation: 'Dedicated resistors guarantee equal, safe current for each color LED.' },
      { title: 'Shorten yellow warning', changePrompt: 'Try changing the Yellow delay from 1000 to 500 ms.', juniorChangePrompt: 'Think about making the Yellow wait shorter!', predictQuestion: 'How does the signal cycle change?', predictOptions: ['Yellow flashes briefly before Red', 'Red stays off forever', 'Green disappears'], correctPredictionIndex: 0, explanation: 'Only the Yellow phase duration changes.' },
      { title: 'Log verification', changePrompt: 'Read the Serial Monitor during Step 6.', juniorChangePrompt: 'Watch the message screen say GO, SLOW, and STOP!', predictQuestion: 'What helps you debug a traffic signal quickly?', predictOptions: ['Printing each phase name with Serial.println()', 'Removing GND', 'Removing resistors'], correctPredictionIndex: 0, explanation: 'Serial logs confirm the exact sequence and timing of your code.' },
    ],
    quiz: [
      { question: 'Which color follows Green in a standard traffic signal?', juniorQuestion: 'Which light comes right after Green?', options: ['Yellow', 'Red immediately', 'Blue'], correctIndex: 0, why: 'Yellow gives drivers time to slow down safely.' },
      { question: 'How many 220 Ω resistors should protect 3 LEDs in this project?', juniorQuestion: 'How many helper resistors do 3 lights need?', options: ['3 (one per LED)', '0', '10'], correctIndex: 0, why: 'One resistor per LED guarantees consistent brightness and protection.' },
      { question: 'Why call digitalWrite(GREEN, LOW) before turning Yellow HIGH?', juniorQuestion: 'Why turn Green OFF before turning Yellow ON?', options: ['So Green and Yellow do not stay ON together', 'To save RAM', 'Because Uno cannot power 2 LEDs'], correctIndex: 0, why: 'Digital pins retain their last state until changed.' },
    ],
  }),

  buildCapstoneLesson({
    id: 'proj-l1-doorbell',
    level: 1,
    title: 'Doorbell',
    juniorTitle: 'Build a Smart Doorbell!',
    summary: 'Combine a push button input (D2), piezo buzzer (D8), and indicator LED (D13) into one working doorbell.',
    aim: 'Wire a push button on D2 (INPUT_PULLUP), buzzer on D8, and indicator LED on D13 so holding the button chimes and lights the LED.',
    juniorAim: 'Press the red button to ring the buzzer AND light the yellow doorbell lamp!',
    whatYouLearn: ['Reading INPUT_PULLUP button inputs', 'Driving sound + visual outputs together', 'Cleanly stopping buzzer tones with noTone()'],
    circuit: doorbellProjectCircuit(),
    code: `// Level 1 Capstone: Doorbell
const int BTN = 2;
const int BZ = 8;
const int LED = 13;

void setup() {
  pinMode(BTN, INPUT_PULLUP);
  pinMode(BZ, OUTPUT);
  pinMode(LED, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  if (digitalRead(BTN) == LOW) {
    digitalWrite(LED, HIGH);
    tone(BZ, 880);
    Serial.println("DING DONG!");
  } else {
    digitalWrite(LED, LOW);
    noTone(BZ);
  }
  delay(50);
}`,
    codeLines: [
      { line: 'pinMode(BTN, INPUT_PULLUP);', explain: 'Keeps D2 HIGH until pressing connects it to GND (LOW).' },
      { line: 'tone(BZ, 880);', explain: 'Sounds a clear 880 Hz doorbell chime.' },
      { line: 'noTone(BZ);', explain: 'Silences the buzzer immediately when released.' },
    ],
    runExpectation: 'Press and hold BTN1 during Step 6 to chime at 880 Hz, light LED1, and print "DING DONG!". Release to stop immediately.',
    runWhy: 'INPUT_PULLUP pulls D2 LOW only while pressed, triggering both the chime and LED inside the if block.',
    tasks: [
      { title: 'Test pressing and releasing', changePrompt: 'Click and hold BTN1 during Step 6, then let go.', juniorChangePrompt: 'Push BTN1, listen, and let go!', predictQuestion: 'What stops the sound when you release BTN1?', predictOptions: ['noTone(BZ) in the else branch', 'Removing power', 'Waiting 10 seconds'], correctPredictionIndex: 0, explanation: 'The else branch turns the LED LOW and calls noTone(BZ).' },
      { title: 'Raise the chime pitch', changePrompt: 'Imagine changing tone(BZ, 880) to tone(BZ, 1200).', juniorChangePrompt: 'What happens with a bigger number in tone()?', predictQuestion: 'How does the chime sound at 1200 Hz?', predictOptions: ['Higher-pitched ring', 'Lower bass sound', 'Silent'], correctPredictionIndex: 0, explanation: 'Higher frequency (Hz) creates a higher musical pitch.' },
      { title: 'Why D2 to GND?', changePrompt: 'Inspect BTN1 wires in Step 4.', juniorChangePrompt: 'Notice the button connects D2 and GND.', predictQuestion: 'Why use INPUT_PULLUP with a button to GND?', predictOptions: ['No external pull-up resistor is needed', 'It makes the buzzer louder', 'It turns D2 into analog'], correctPredictionIndex: 0, explanation: 'ATmega328P provides a built-in pull-up resistor.' },
    ],
    quiz: [
      { question: 'What does digitalRead(BTN) return when pressed with INPUT_PULLUP?', juniorQuestion: 'What does pin 2 read when you press the button?', options: ['LOW', 'HIGH', '512'], correctIndex: 0, why: 'Pressing connects pin D2 straight to GND (0V / LOW).' },
      { question: 'Which command stops a playing buzzer tone?', juniorQuestion: 'Which command turns the buzzer sound OFF?', options: ['noTone(BZ)', 'delay(0)', 'Serial.end()'], correctIndex: 0, why: 'noTone() halts the square-wave output on that pin.' },
      { question: 'Which pin powers the doorbell indicator LED safely?', juniorQuestion: 'Which pin turns on the doorbell light?', options: ['D13 through a 220 Ω resistor', 'D13 with no resistor', '5V direct'], correctIndex: 0, why: 'The resistor protects the LED from excess current.' },
    ],
  }),

  // ── LEVEL 2 CAPSTONE PROJECTS ──
  buildCapstoneLesson({
    id: 'proj-l2-nightlamp',
    level: 2,
    title: 'Night Lamp',
    juniorTitle: 'Auto Night Lamp!',
    summary: 'Drag and wire an LDR light sensor (A0) with a 10 kΩ divider and PWM LED (D9) that auto-dims with room light.',
    aim: 'Build an automatic night lamp: read ambient light via the LDR on A0 and drive an auto-dimming LED on PWM pin D9.',
    juniorAim: 'Make a lamp that turns bright in the dark and dims in sunny daylight!',
    whatYouLearn: ['Reading analog voltage dividers (LDR + 10 kΩ)', 'Inverse mapping light → PWM brightness', 'Live sensor testing with the Light slider'],
    circuit: ldrCircuit(201, true),
    code: `// Level 2 Capstone: Auto Night Lamp
const int LDR_PIN = A0;
const int LAMP_PIN = 9;

void setup() {
  pinMode(LAMP_PIN, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int lightVal = analogRead(LDR_PIN);
  int brightness = map(lightVal, 0, 1023, 255, 0);
  analogWrite(LAMP_PIN, brightness);
  Serial.print("Light: ");
  Serial.print(lightVal);
  Serial.print(" | Lamp PWM: ");
  Serial.println(brightness);
  delay(250);
}`,
    codeLines: [
      { line: 'int lightVal = analogRead(LDR_PIN);', explain: 'Reads 0 (dark) to 1023 (bright) from the LDR divider.' },
      { line: 'int brightness = map(lightVal, 0, 1023, 255, 0);', explain: 'Inverts light level so darker rooms produce brighter LED output.' },
      { line: 'analogWrite(LAMP_PIN, brightness);', explain: 'Smoothly dims the night lamp on PWM pin D9.' },
    ],
    runExpectation: 'Drag the live Light slider on LDR1 during Step 6: lowering light boosts Lamp PWM toward 255; raising light dims LED1 toward 0.',
    runWhy: 'map(lightVal, 0, 1023, 255, 0) smoothly reverses the sensor scale to control PWM duty cycle.',
    tasks: [
      { title: 'Test night mode', changePrompt: 'In Step 6, slide LDR1 light all the way down toward dark.', juniorChangePrompt: 'Slide the light sensor toward dark!', predictQuestion: 'What happens to Lamp PWM as the room gets darker?', predictOptions: ['Increases toward 255 (brighter)', 'Drops to 0 (off)', 'Stays frozen'], correctPredictionIndex: 0, explanation: 'Inverse mapping brightens the lamp in the dark.' },
      { title: 'Why pin D9?', changePrompt: 'Check which pins on Arduino Uno support PWM (~).', juniorChangePrompt: 'Look for the little ~ wave mark beside pin 9!', predictQuestion: 'Why wire the lamp LED to D9 instead of D8?', predictOptions: ['D9 supports hardware PWM (analogWrite)', 'D8 has no GND', 'D9 is 12V'], correctPredictionIndex: 0, explanation: 'Uno PWM pins are 3, 5, 6, 9, 10, and 11.' },
      { title: 'Voltage divider role', changePrompt: 'Review the 10 kΩ resistor wired from A0 to GND.', juniorChangePrompt: 'Check the 10 kΩ helper resistor under the light sensor.', predictQuestion: 'Why does the LDR need a 10 kΩ pull-down resistor?', predictOptions: ['Converts changing resistance into a readable voltage', 'Boosts LED volume', 'Makes A0 digital'], correctPredictionIndex: 0, explanation: 'Arduino ADC measures voltage, not resistance directly.' },
    ],
    quiz: [
      { question: 'What range of integers does analogRead(A0) return on Arduino Uno?', juniorQuestion: 'What numbers can pin A0 read?', options: ['0 to 1023', '0 to 255', '0 to 1'], correctIndex: 0, why: 'The Uno has a 10-bit ADC (2¹⁰ = 1024 levels).' },
      { question: 'What does map(0, 0, 1023, 255, 0) return in darkness?', juniorQuestion: 'When light is 0 (dark), how bright is the lamp?', options: ['255 (full brightness)', '0 (off)', '1023'], correctIndex: 0, why: 'The inverted output range maps input 0 to PWM 255.' },
      { question: 'Which Arduino pins support true analogWrite() PWM output?', juniorQuestion: 'Which pin can dim a lamp smoothly?', options: ['D9 (and 3, 5, 6, 10, 11)', 'D13 only', 'A0–A5'], correctIndex: 0, why: 'Only timer-backed PWM pins generate hardware PWM signals.' },
    ],
  }),

  buildCapstoneLesson({
    id: 'proj-l2-tempalarm',
    level: 2,
    title: 'Temperature Alarm',
    juniorTitle: 'Overheat Temp Alarm!',
    summary: 'Monitor temperature with a DHT22 sensor (D4) and trigger a buzzer (D8) + red LED (D13) above threshold.',
    aim: 'Build a live temperature alarm: drag in a DHT22 (D4), red LED (D13 + 220 Ω), and buzzer (D8), then alert whenever temperature exceeds 30 °C.',
    juniorAim: 'Sound an alarm beep and turn on the red warning light if the room gets too hot!',
    whatYouLearn: ['Reading DHT22 temperature with DHT.h', 'Threshold alarms with if / else', 'Coordinating visual and audio warnings'],
    circuit: dhtCircuit(202, true),
    code: `// Level 2 Capstone: Temperature Alarm
#include <DHT.h>
#define DHTPIN 4
#define DHTTYPE DHT22

DHT dht(DHTPIN, DHTTYPE);
const int LED_PIN = 13;
const int BZ_PIN = 8;

void setup() {
  pinMode(LED_PIN, OUTPUT);
  pinMode(BZ_PIN, OUTPUT);
  dht.begin();
  Serial.begin(9600);
}

void loop() {
  float temp = dht.readTemperature();
  Serial.print("Temp: ");
  Serial.print(temp);
  Serial.println(" C");
  if (temp >= 30.0) {
    digitalWrite(LED_PIN, HIGH);
    tone(BZ_PIN, 1000);
    Serial.println("ALARM: TOO HOT!");
  } else {
    digitalWrite(LED_PIN, LOW);
    noTone(BZ_PIN);
  }
  delay(800);
}`,
    codeLines: [
      { line: 'float temp = dht.readTemperature();', explain: 'Reads live °C from the DHT22 data pin.' },
      { line: 'if (temp >= 30.0)', explain: 'Triggers the alarm whenever temperature hits or exceeds 30 °C.' },
      { line: 'tone(BZ_PIN, 1000); / noTone(BZ_PIN);', explain: 'Rings during overheat and silences when safe.' },
    ],
    runExpectation: 'Raise the DHT22 Temp slider above 30 °C in Step 6: LED1 lights red, buzzer chimes at 1000 Hz, and Serial prints "ALARM: TOO HOT!".',
    runWhy: 'Each loop compares live sensor °C against the 30.0 °C threshold to toggle the warning outputs.',
    tasks: [
      { title: 'Trigger overheat alert', changePrompt: 'Slide DHT1 temperature above 30 °C in Step 6.', juniorChangePrompt: 'Turn the weather sensor warmer than 30°C!', predictQuestion: 'What happens when temp crosses 30 °C?', predictOptions: ['Red LED turns ON and buzzer sounds', 'Both stay OFF', 'DHT22 resets'], correctPredictionIndex: 0, explanation: 'Both alert outputs activate inside the if branch.' },
      { title: 'Cool back down', changePrompt: 'Lower DHT1 back to 24 °C.', juniorChangePrompt: 'Cool the room back down to 24°C!', predictQuestion: 'Why does the buzzer stop automatically?', predictOptions: ['else branch runs noTone(BZ_PIN)', 'Buzzer broke', 'Serial stopped it'], correctPredictionIndex: 0, explanation: 'Condition becomes false so else silences the alarm.' },
      { title: 'Threshold tuning', changePrompt: 'Imagine changing 30.0 to 35.0 °C.', juniorChangePrompt: 'What if we changed the alarm limit to 35°C?', predictQuestion: 'How does the alarm behave at 32 °C?', predictOptions: ['Stays quiet because 32 < 35', 'Rings loudly', 'Turns yellow'], correctPredictionIndex: 0, explanation: 'Higher thresholds reduce false alarms in warm climates.' },
    ],
    quiz: [
      { question: 'Which library reads a DHT22 sensor in Arduino sketches?', juniorQuestion: 'Which library reads the temperature sensor?', options: ['#include <DHT.h>', '#include <Servo.h>', '#include <SPI.h>'], correctIndex: 0, why: 'DHT.h handles the custom single-wire timing protocol.' },
      { question: 'Which digital pin connects to DHT22 DATA here?', juniorQuestion: 'Which pin listens to the DHT22 sensor?', options: ['D4', 'A0', 'GND'], correctIndex: 0, why: 'DHT22 sends digital temperature/humidity frames on D4.' },
      { question: 'What happens in this sketch when temp is 25 °C?', juniorQuestion: 'Does the alarm ring when temp is 25°C?', options: ['LED OFF and buzzer silent', 'LED ON and buzzer ringing', 'Program crashes'], correctIndex: 0, why: '25 °C is below the 30.0 °C threshold, so else runs.' },
    ],
  }),

  // ── LEVEL 3 CAPSTONE PROJECTS ──
  buildCapstoneLesson({
    id: 'proj-l3-parking',
    level: 3,
    title: 'Parking Sensor',
    juniorTitle: 'Car Parking Sensor!',
    summary: 'Combine HC-SR04 (D9/D10), buzzer pitch alerts (D8), and a 16×2 I2C LCD (A4/A5) for live parking distance.',
    aim: 'Build a real parking assistant showing live cm distance on an I2C LCD and increasing buzzer urgency as obstacles get closer.',
    juniorAim: 'Show car distance on a screen and beep faster as the wall gets close!',
    whatYouLearn: ['Combining ultrasonic sensing with I2C LCD output', 'Mapping distance into alert tiers', 'Coordinating multiple modules on one Uno'],
    circuit: parkingProjectCircuit(),
    code: `// Level 3 Capstone: Parking Sensor
#include <Wire.h>
#include <LiquidCrystal_I2C.h>

LiquidCrystal_I2C lcd(0x27, 16, 2);
const int TRIG = 9;
const int ECHO = 10;
const int BZ = 8;

void setup() {
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  pinMode(BZ, OUTPUT);
  lcd.init();
  lcd.backlight();
  Serial.begin(9600);
}

void loop() {
  digitalWrite(TRIG, LOW); delayMicroseconds(2);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  long cm = pulseIn(ECHO, HIGH, 30000) / 58;

  lcd.setCursor(0, 0);
  lcd.print("Dist: "); lcd.print(cm); lcd.print(" cm    ");
  lcd.setCursor(0, 1);
  if (cm > 0 && cm < 25) {
    lcd.print("STOP! TOO CLOSE ");
    tone(BZ, 1200);
  } else if (cm < 60) {
    lcd.print("CAUTION         ");
    tone(BZ, 660);
  } else {
    lcd.print("CLEAR           ");
    noTone(BZ);
  }
  delay(250);
}`,
    codeLines: [
      { line: 'LiquidCrystal_I2C lcd(0x27, 16, 2);', explain: 'Initializes the 16×2 LCD at I2C address 0x27.' },
      { line: 'long cm = pulseIn(ECHO, HIGH, 30000) / 58;', explain: 'Converts echo round-trip duration into cm.' },
      { line: 'if (cm < 25) tone(BZ, 1200);', explain: 'Escalates pitch and prints STOP when under 25 cm.' },
    ],
    runExpectation: 'Move the US1 distance slider in Step 6: LCD1 shows live cm and switches between CLEAR, CAUTION, and STOP! with matching buzzer tones.',
    runWhy: 'Combining ultrasonic echo timing, tiered conditionals, and I2C display updates mirrors real bumper sensors.',
    tasks: [
      { title: 'Test close warning', changePrompt: 'Slide US1 below 25 cm during Step 6.', juniorChangePrompt: 'Move the distance bar under 25 cm!', predictQuestion: 'What does LCD line 2 show?', predictOptions: ['STOP! TOO CLOSE', 'CLEAR', 'Nothing'], correctPredictionIndex: 0, explanation: 'cm < 25 triggers the highest-urgency branch.' },
      { title: 'Why extra spaces after "cm    "?', changePrompt: 'Notice the trailing spaces inside lcd.print(" cm    ").', juniorChangePrompt: 'Why print blank spaces after cm?', predictQuestion: 'Why pad short text on a 16×2 LCD?', predictOptions: ['Erases leftover digits when numbers shrink (100 → 9)', 'Changes backlight color', 'Speeds up I2C'], correctPredictionIndex: 0, explanation: 'Old characters remain on screen until overwritten.' },
      { title: 'Check I2C wiring', changePrompt: 'Verify LCD1 SDA → A4 and SCL → A5.', juniorChangePrompt: 'Check the two screen wires to A4 and A5!', predictQuestion: 'How many signal wires does an I2C LCD need besides power?', predictOptions: ['2 (SDA and SCL)', '8', '16'], correctPredictionIndex: 0, explanation: 'I2C saves digital pins by using just A4 and A5.' },
    ],
    quiz: [
      { question: 'Which Uno pins carry I2C SDA and SCL for the LCD?', juniorQuestion: 'Which pins talk to the I2C screen?', options: ['A4 (SDA) and A5 (SCL)', 'D0 and D1', 'D8 and D9'], correctIndex: 0, why: 'ATmega328P hardware I2C lives on A4 and A5.' },
      { question: 'Why divide pulseIn() microseconds by 58?', juniorQuestion: 'Why divide echo time by 58?', options: ['To convert round-trip echo time into cm', 'To convert cm to voltage', 'To set baud rate'], correctIndex: 0, why: 'Sound takes ~29 µs/cm each way (~58 µs round trip).' },
      { question: 'What happens at distance 80 cm in this sketch?', juniorQuestion: 'Does it beep when the wall is 80 cm away?', options: ['LCD shows CLEAR and buzzer stays silent', 'STOP! alarm plays', 'LCD turns off'], correctIndex: 0, why: '80 cm is above both 25 cm and 60 cm warning thresholds.' },
    ],
  }),

  buildCapstoneLesson({
    id: 'proj-l3-dustbin',
    level: 3,
    title: 'Smart Dustbin',
    juniorTitle: 'Touchless Smart Dustbin!',
    summary: 'Open a servo-powered lid (D6) automatically whenever HC-SR04 (D9/D10) detects a hand nearby.',
    aim: 'Build a hands-free smart dustbin: open servo SRV1 to 120° when an object is within 30 cm, and close back to 0° when clear.',
    juniorAim: 'Wave near the bat sensor to automatically open your dustbin lid!',
    whatYouLearn: ['Pairing Servo.h with HC-SR04 distance readings', 'Clean open/close threshold states', 'Preventing unnecessary servo jitter'],
    circuit: ultrasonicCircuit(302, { servo: true }),
    code: `// Level 3 Capstone: Smart Dustbin
#include <Servo.h>
Servo lid;
const int TRIG = 9;
const int ECHO = 10;

void setup() {
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  lid.attach(6);
  lid.write(0);
  Serial.begin(9600);
}

void loop() {
  digitalWrite(TRIG, LOW); delayMicroseconds(2);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  long cm = pulseIn(ECHO, HIGH, 30000) / 58;
  Serial.print("Hand dist: "); Serial.println(cm);
  if (cm > 0 && cm < 30) {
    lid.write(120);
    Serial.println("LID: OPEN");
    delay(1000);
  } else {
    lid.write(0);
    Serial.println("LID: CLOSED");
  }
  delay(200);
}`,
    codeLines: [
      { line: 'lid.attach(6); lid.write(0);', explain: 'Attaches the servo signal to D6 and starts closed at 0°.' },
      { line: 'if (cm > 0 && cm < 30) lid.write(120);', explain: 'Swings the dustbin lid open when a hand is nearby.' },
      { line: 'else lid.write(0);', explain: 'Closes the lid smoothly once the area is clear.' },
    ],
    runExpectation: 'Lower US1 distance below 30 cm in Step 6 to swing SRV1 to 120° ("LID: OPEN"); raise it above 30 cm to close back to 0°.',
    runWhy: 'Combining ultrasonic input with servo actuation automates mechanical movement without touching the lid.',
    tasks: [
      { title: 'Open the lid', changePrompt: 'Slide US1 below 30 cm in Step 6.', juniorChangePrompt: 'Bring your hand closer than 30 cm!', predictQuestion: 'What angle does SRV1 move to?', predictOptions: ['120° (open)', '0° (closed)', '360°'], correctPredictionIndex: 0, explanation: 'lid.write(120) rotates the horn open.' },
      { title: 'Why check cm > 0?', changePrompt: 'Notice the condition (cm > 0 && cm < 30).', juniorChangePrompt: 'Why check that cm is bigger than 0?', predictQuestion: 'What does cm == 0 mean on pulseIn() timeout?', predictOptions: ['No echo returned — do not false-open', 'Object is glued to sensor', 'Servo disconnected'], correctPredictionIndex: 0, explanation: 'Timeout returns 0 µs, which would otherwise look < 30 cm.' },
      { title: 'Hold-open pause', changePrompt: 'Notice delay(1000) after LID: OPEN.', juniorChangePrompt: 'Why wait 1 second after opening?', predictQuestion: 'Why keep a brief delay while open?', predictOptions: ['Gives time to drop trash before closing', 'Heats up the servo', 'Saves battery'], correctPredictionIndex: 0, explanation: 'Prevents the lid from snapping shut on your hand.' },
    ],
    quiz: [
      { question: 'Which Arduino library controls hobby servo motors?', juniorQuestion: 'Which library moves the robot arm servo?', options: ['Servo.h', 'DHT.h', 'Wire.h'], correctIndex: 0, why: 'Servo.h generates accurate 50 Hz servo control pulses.' },
      { question: 'Which pin sends angle commands to SRV1 in this project?', juniorQuestion: 'Which pin connects to Servo SIG?', options: ['D6', 'A4', '3.3V'], correctIndex: 0, why: 'lid.attach(6) binds servo pulses to digital pin D6.' },
      { question: 'What happens when US1 measures 60 cm?', juniorQuestion: 'Does the lid open when a person is 60 cm away?', options: ['Lid stays closed at 0°', 'Lid opens to 120°', 'Board resets'], correctIndex: 0, why: '60 cm is outside the 30 cm trigger zone.' },
    ],
  }),

  // ── LEVEL 4 CAPSTONE PROJECTS ──
  buildCapstoneLesson({
    id: 'proj-l4-blindstick',
    level: 4,
    title: 'Smart Blind Stick',
    juniorTitle: 'Smart Obstacle Stick!',
    summary: 'Integrate HC-SR04 (D9/D10), buzzer (D8), tactile feedback servo (D6), and I2C LCD (A4/A5).',
    aim: 'Build a multi-sensor assistive smart stick giving tiered audio, servo tactile angle, and LCD proximity feedback.',
    juniorAim: 'Combine distance sensing, sound beeps, a moving indicator arm, and a message screen!',
    whatYouLearn: ['Multi-actuator system integration', 'Tiered hazard feedback logic', 'Sharing power and I2C cleanly'],
    circuit: blindStickProjectCircuit(),
    code: `// Level 4 Capstone: Smart Blind Stick
#include <Wire.h>
#include <LiquidCrystal_I2C.h>
#include <Servo.h>

LiquidCrystal_I2C lcd(0x27, 16, 2);
Servo cue;
const int TRIG = 9;
const int ECHO = 10;
const int BZ = 8;

void setup() {
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  pinMode(BZ, OUTPUT);
  cue.attach(6);
  lcd.init(); lcd.backlight();
  Serial.begin(9600);
}

void loop() {
  digitalWrite(TRIG, LOW); delayMicroseconds(2);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  long cm = pulseIn(ECHO, HIGH, 30000) / 58;

  lcd.setCursor(0, 0);
  lcd.print("Range: "); lcd.print(cm); lcd.print(" cm   ");
  lcd.setCursor(0, 1);
  if (cm > 0 && cm < 25) {
    lcd.print("DANGER: STOP    ");
    tone(BZ, 1400); cue.write(160);
  } else if (cm < 60) {
    lcd.print("WARN: OBSTACLE  ");
    tone(BZ, 700); cue.write(90);
  } else {
    lcd.print("PATH CLEAR      ");
    noTone(BZ); cue.write(20);
  }
  delay(250);
}`,
    codeLines: [
      { line: 'cue.write(160) / 90 / 20', explain: 'Signals hazard tier with physical haptic servo angle.' },
      { line: 'tone(BZ, 1400) / 700 / noTone(BZ)', explain: 'Pairs higher pitch urgency with closer obstacles.' },
      { line: 'lcd.print("DANGER: STOP")', explain: 'Prints instant status for testing and sighted helpers.' },
    ],
    runExpectation: 'Adjust US1 distance across <25 cm, 25–59 cm, and ≥60 cm to see buzzer pitch, servo angle, and LCD tier update together.',
    runWhy: 'Combining multiple feedback channels ensures reliable obstacle awareness in real assistive hardware.',
    tasks: [
      { title: 'Test all 3 tiers', changePrompt: 'Slide US1 to 15 cm, 45 cm, and 90 cm in Step 6.', juniorChangePrompt: 'Try close, medium, and far distances!', predictQuestion: 'Which servo position signals DANGER?', predictOptions: ['160°', '20°', '0°'], correctPredictionIndex: 0, explanation: 'cm < 25 drives cue.write(160) with a 1400 Hz tone.' },
      { title: 'Redundant feedback', changePrompt: 'Observe both audio and LCD updates.', juniorChangePrompt: 'Watch how sound, arm, and screen work together!', predictQuestion: 'Why use both buzzer and tactile servo cues?', predictOptions: ['Works even in noisy environments', 'Uses less code', 'Makes LCD brighter'], correctPredictionIndex: 0, explanation: 'Multi-modal alerts remain noticeable in loud streets.' },
      { title: 'Power planning', changePrompt: 'Think about real-world battery power for Uno + servo + LCD.', juniorChangePrompt: 'What powers this stick when walking outside?', predictQuestion: 'What is safest when powering motors/servos on real sticks?', predictOptions: ['Dedicated regulated power bank with shared GND', 'Tiny coin cell', 'USB cable plugged to wall'], correctPredictionIndex: 0, explanation: 'Servos draw peak current bursts that can reset weak supplies.' },
    ],
    quiz: [
      { question: 'How many feedback outputs respond to HC-SR04 here?', juniorQuestion: 'How many gadgets react to distance?', options: ['3 (Buzzer, Servo, and LCD)', '1 (LED only)', '0'], correctIndex: 0, why: 'Audio, haptic servo angle, and LCD text update together.' },
      { question: 'What happens at 45 cm?', juniorQuestion: 'What warning plays at 45 cm?', options: ['700 Hz warning tone & servo at 90°', 'Silent & servo at 20°', '1400 Hz danger alarm'], correctIndex: 0, why: '45 cm falls inside the middle WARN branch (25–59 cm).' },
      { question: 'Why share GND across Arduino, sensor, servo, and LCD?', juniorQuestion: 'Why connect every minus (−) pin to GND?', options: ['Gives all modules a common 0V reference', 'Doubles voltage', 'Replaces SDA'], correctIndex: 0, why: 'Signals cannot be read accurately without a shared ground.' },
    ],
  }),

  buildCapstoneLesson({
    id: 'proj-l4-home',
    level: 4,
    title: 'Home Automation (Low Voltage)',
    juniorTitle: 'Mini Smart Home!',
    summary: 'Switch a safe 5V relay + DC motor fan and room LED using a wall push button (D2).',
    aim: 'Build a safe low-voltage (5V) smart home controller toggling a relay-switched DC motor fan (D7) and green room LED (D13) via push button D2.',
    juniorAim: 'Press the wall switch button to turn on a mini smart room light and fan!',
    whatYouLearn: ['Low-voltage relay switching safety', 'Isolating control signals from loads', 'Latching/toggling smart room state'],
    circuit: homeAutomationCircuit(),
    code: `// Level 4 Capstone: Low-Voltage Home Automation (5V ONLY)
const int BTN_PIN = 2;
const int RELAY_PIN = 7;
const int LED_PIN = 13;

void setup() {
  pinMode(BTN_PIN, INPUT_PULLUP);
  pinMode(RELAY_PIN, OUTPUT);
  pinMode(LED_PIN, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  if (digitalRead(BTN_PIN) == LOW) {
    digitalWrite(RELAY_PIN, HIGH);
    digitalWrite(LED_PIN, HIGH);
    Serial.println("HOME: FAN + LIGHT ON");
  } else {
    digitalWrite(RELAY_PIN, LOW);
    digitalWrite(LED_PIN, LOW);
    Serial.println("HOME: STANDBY");
  }
  delay(200);
}`,
    codeLines: [
      { line: 'digitalWrite(RELAY_PIN, HIGH);', explain: 'Energizes the 5V relay coil on D7 to close COM → NO.' },
      { line: 'digitalWrite(LED_PIN, HIGH);', explain: 'Lights the safe room indicator LED on D13.' },
      { line: 'if (digitalRead(BTN_PIN) == LOW)', explain: 'Reads the wall switch button using INPUT_PULLUP.' },
    ],
    runExpectation: 'Press or latch BTN1 in Step 6: relay clicks ON, 5V DC motor M1 spins, green LED1 glows, and Serial logs "HOME: FAN + LIGHT ON".',
    runWhy: 'A relay isolates the Arduino output pin from higher-current motor loads while staying safely at 5V.',
    tasks: [
      { title: 'Test wall switch latch', changePrompt: 'Press or Toggle Latch BTN1 in Step 6.', juniorChangePrompt: 'Click Toggle Latch on BTN1 to keep the room ON!', predictQuestion: 'Which relay pins close to power M1?', predictOptions: ['COM and NO', 'VCC and GND', 'A4 and A5'], correctPredictionIndex: 0, explanation: 'Normally Open (NO) closes to Common (COM) when energized.' },
      { title: 'Low-voltage safety rule', changePrompt: 'Always keep classroom relays at 5V / 12V DC.', juniorChangePrompt: 'Never touch real wall outlets — stay safe with 5V!', predictQuestion: 'Why keep student relay projects strictly at 5V DC?', predictOptions: ['Prevents lethal mains electric shock hazard', 'Motors cannot run on AC', 'LEDs turn purple'], correctPredictionIndex: 0, explanation: 'Mains AC (110V–240V) is dangerous and strictly for certified hardware.' },
      { title: 'Why not motor straight to D7?', changePrompt: 'Check the relay wiring between Arduino and M1.', juniorChangePrompt: 'Why put a relay helper switch before the fan motor?', predictQuestion: 'What protects pin D7 from motor current spikes?', predictOptions: ['The relay module switches load power separately', 'A bigger delay()', 'Serial.begin()'], correctPredictionIndex: 0, explanation: 'Uno digital pins safely supply ~20 mA, far less than a DC motor.' },
    ],
    quiz: [
      { question: 'What does NO stand for on a relay module?', juniorQuestion: 'What does the NO switch contact mean?', options: ['Normally Open (closes when activated)', 'Negative Output', 'No Operation'], correctIndex: 0, why: 'COM and NO stay disconnected until the relay coil turns ON.' },
      { question: 'Why is this smart home project limited to 5V loads?', juniorQuestion: 'Why do we only use safe 5V power here?', options: ['Safety — never wire breadboards to mains AC', 'Uno cannot run relays', '5V makes LEDs invisible'], correctIndex: 0, why: 'Low-voltage DC keeps learning circuits completely shock-safe.' },
      { question: 'What happens when BTN1 is pressed in this sketch?', juniorQuestion: 'What turns ON when you push the wall switch?', options: ['Relay, DC fan motor, and green LED', 'Only Serial Monitor', 'Nothing'], correctIndex: 0, why: 'D2 going LOW sets both RELAY_PIN and LED_PIN HIGH.' },
    ],
  }),
];
