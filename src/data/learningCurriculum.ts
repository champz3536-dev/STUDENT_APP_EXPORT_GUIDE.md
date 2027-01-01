import type {
  FullExperimentLesson,
  LevelProjectItem,
  PlannedCurriculumItem,
  SimulatorGapItem,
} from '../types/learning';
import { BEGINNER_EXPERIMENTS_6_TO_15 } from './beginnerExperiments6To15';
import { LEVEL_2_EXPERIMENTS } from './level2Experiments';
import { LEVEL_3_EXPERIMENTS } from './level3Experiments';
import { LEVEL_4_EXPERIMENTS } from './level4Experiments';

export const LEARNING_LEVELS: {
  level: 1 | 2 | 3 | 4;
  title: string;
  range: string;
  description: string;
}[] = [
  {
    level: 1,
    title: 'Beginner',
    range: 'Experiments 1–15',
    description: 'LEDs, blinking, traffic lights, buttons, RGB LEDs, buzzers, and light patterns.',
  },
  {
    level: 2,
    title: 'Basic',
    range: 'Experiments 16–30',
    description: 'Serial monitor, potentiometer, PWM dimming, light & temperature sensors, tones, and seven-segment display.',
  },
  {
    level: 3,
    title: 'Intermediate',
    range: 'Experiments 31–45',
    description: 'Ultrasonic, PIR, IR, servo, 16×2 LCD, keypad, and shift register.',
  },
  {
    level: 4,
    title: 'Advanced',
    range: 'Experiments 46–60',
    description: 'DC motor with driver, stepper, low-voltage relay, RTC, SD card, I2C, SPI, and interrupts.',
  },
];

export const FULL_EXPERIMENTS_1_TO_5: FullExperimentLesson[] = [
  {
    id: 'exp-1',
    number: 1,
    level: 1,
    title: 'Turn On an LED',
    juniorTitle: 'Make Your First Light Glow!',
    summary: 'Power a red LED safely from Arduino pin 13 using a 220 Ω resistor.',
    points: 10,
    aim: 'Connect a single red LED to Arduino Uno pin D13 with a 220 Ω current-limiting resistor and turn it ON continuously.',
    juniorAim: 'Connect a red light to your Arduino and make it shine brightly!',
    fullInstructions: [
      'Read what the Arduino Uno, 220 Ω resistor, and red LED are used for in Step 2.',
      'Study the wire-by-wire diagram in Step 3: D13 → Resistor → LED Anode (+), LED Cathode (−) → GND.',
      'In Step 4 (Build It), draw the three wires yourself and click Check My Wiring until it confirms your circuit connection is correct.',
      'Read the code line by line in Step 5 to understand pinMode() and digitalWrite().',
      'In Step 6 (Run It), press Run to see LED1 glow and Serial Monitor print "LED is ON".',
      'Complete all 3 hands-on tasks in Step 7, then answer every question correctly in Step 8 to unlock Experiment 2.',
    ],
    juniorFullInstructions: [
      'Look at the Arduino, Resistor, and Red Light pictures in Step 2.',
      'Follow the picture diagram in Step 4 and tap Check My Wiring until it turns green!',
      'Read the block instructions in Step 5 before using the Turn LED ON block.',
      'Tap Run in Step 6 to watch your red light glow!',
      'Finish all 3 tasks in Step 7, then pass the quiz in Step 8 to unlock Experiment 2.',
    ],
    whatYouLearn: [
      'What anode (+) and cathode (−) mean on an LED',
      'Why every LED needs a series resistor to protect it from too much current',
      'How pinMode() and digitalWrite(pin, HIGH) turn an output pin ON',
    ],
    juniorWhatYouLearn: [
      'Which leg of the light is plus (+) and which is minus (−)',
      'How a resistor protects the light like a water valve',
      'How to tell the Arduino to turn the light ON',
    ],
    adultHelperNote:
      'Help young learners spot the longer leg (+) vs shorter flat-side leg (−) on a real LED, and remind them never to plug an LED directly into 5V without a resistor.',
    components: [
      {
        partType: 'arduino-uno',
        name: 'Arduino Uno',
        juniorName: 'Arduino Brain Board',
        purpose: 'Runs your instructions and sends 5V power out through numbered pins.',
        juniorPurpose: 'The little computer brain that tells your light when to turn on.',
        pins: [
          { name: '13 (D13)', role: 'Digital output pin that sends 5V (HIGH) or 0V (LOW).' },
          { name: 'GND', role: 'Ground (0V) — where electricity returns to complete the loop.' },
        ],
      },
      {
        partType: 'resistor',
        name: 'Resistor (220 Ω)',
        juniorName: 'Helper Resistor (220 Ω)',
        purpose: 'Limits current flowing through the LED so it stays safe and cool.',
        juniorPurpose: 'Slows down the electricity so the light does not get hurt.',
        pins: [
          { name: 'Pin 1', role: 'Either leg can connect to D13 (no plus or minus).' },
          { name: 'Pin 2', role: 'Connects to the LED anode (+).' },
        ],
      },
      {
        partType: 'led',
        name: 'Red LED (5 mm)',
        juniorName: 'Red Light (LED)',
        purpose: 'Emits light when current flows from anode (+) to cathode (−).',
        juniorPurpose: 'A tiny lamp that glows when electricity goes through it the right way.',
        pins: [
          { name: 'A (+)', role: 'Anode — longer leg, receives positive voltage through resistor.' },
          { name: 'K (−)', role: 'Cathode — shorter leg, connects back to GND.' },
        ],
      },
    ],
    wireSteps: [
      {
        id: 'w1',
        from: 'UNO1 · Pin 13',
        to: 'R1 · Pin 1',
        color: '#dc2626',
        colorName: 'Red',
        why: 'Carries the 5V signal from digital pin 13 into the resistor.',
        juniorWhy: 'Sends power from pin 13 into the helper resistor.',
      },
      {
        id: 'w2',
        from: 'R1 · Pin 2',
        to: 'LED1 · A (+)',
        color: '#d97706',
        colorName: 'Amber',
        why: 'Feeds safe, current-limited power into the LED positive leg.',
        juniorWhy: 'Gives gentle power to the plus (+) side of the light.',
      },
      {
        id: 'w3',
        from: 'LED1 · K (−)',
        to: 'UNO1 · GND',
        color: '#1e293b',
        colorName: 'Black',
        why: 'Returns electricity to ground to finish the closed circuit.',
        juniorWhy: 'Takes electricity back home to GND so the light can glow!',
      },
    ],
    wiringCheck: {
      requiredPartCounts: { 'arduino-uno': 1, resistor: 1, led: 1 },
      connections: [
        {
          label: 'Pin D13 reaches LED A (+) through a resistor',
          juniorLabel: 'Pin 13 connects to the light (+) through the resistor',
          fromType: 'arduino-uno',
          fromPin: 'D13',
          toType: 'led',
          toPin: 'A',
          allowViaResistor: true,
        },
        {
          label: 'LED K (−) returns to Arduino GND',
          juniorLabel: 'Light (−) connects back to GND',
          fromType: 'led',
          fromPin: 'K',
          toType: 'arduino-uno',
          toPin: 'GND1',
        },
      ],
      mustPassElectricalChecks: true,
    },
    starterParts: () => [
      { id: 'exp1_uno', type: 'arduino-uno', x: 70, y: 180, label: 'UNO1' },
      { id: 'exp1_r1', type: 'resistor', x: 240, y: 80, label: 'R1', props: { resistanceOhms: 220 } },
      { id: 'exp1_led1', type: 'led', x: 420, y: 60, label: 'LED1', props: { ledColor: 'red' } },
    ],
    solutionCircuit: () => ({
      parts: [
        { id: 'exp1_uno', type: 'arduino-uno', x: 70, y: 180, label: 'UNO1' },
        { id: 'exp1_r1', type: 'resistor', x: 240, y: 80, label: 'R1', props: { resistanceOhms: 220 } },
        { id: 'exp1_led1', type: 'led', x: 420, y: 60, label: 'LED1', props: { ledColor: 'red' } },
      ],
      wires: [
        { id: 'exp1_w1', fromPartId: 'exp1_uno', fromPin: 'D13', toPartId: 'exp1_r1', toPin: '1', color: '#dc2626' },
        { id: 'exp1_w2', fromPartId: 'exp1_r1', fromPin: '2', toPartId: 'exp1_led1', toPin: 'A', color: '#d97706' },
        { id: 'exp1_w3', fromPartId: 'exp1_led1', fromPin: 'K', toPartId: 'exp1_uno', toPin: 'GND_TOP', color: '#1e293b' },
      ],
    }),
    code: `// Experiment 1: Turn On an LED
const int LED_PIN = 13;

void setup() {
  pinMode(LED_PIN, OUTPUT);
  digitalWrite(LED_PIN, HIGH);
  Serial.begin(9600);
  Serial.println("LED is ON");
}

void loop() {
  delay(500);
}`,
    codeLines: [
      {
        line: 'const int LED_PIN = 13;',
        explain: 'Names pin 13 so your code is easier to read and update.',
        juniorExplain: 'Gives a friendly name to pin 13.',
      },
      {
        line: 'pinMode(LED_PIN, OUTPUT);',
        explain: 'Configures pin 13 as an output so it can send power out.',
        juniorExplain: 'Tells pin 13 to push power out to the light.',
      },
      {
        line: 'digitalWrite(LED_PIN, HIGH);',
        explain: 'Sets pin 13 to HIGH (5V), turning the LED ON.',
        juniorExplain: 'Flips the switch ON so the light glows!',
      },
      {
        line: 'Serial.begin(9600);',
        explain: 'Starts the Serial Monitor link at 9600 bits per second.',
        juniorExplain: 'Turns on the message screen.',
      },
      {
        line: 'Serial.println("LED is ON");',
        explain: 'Prints a message so you can confirm setup() ran.',
        juniorExplain: 'Writes "LED is ON" on the screen.',
      },
      {
        line: 'void loop() { delay(500); }',
        explain: 'Keeps the Arduino idling; the LED stays ON because pin 13 stays HIGH.',
        juniorExplain: 'Just rests here while the light stays shining.',
      },
    ],
    defaultBlocks: [{ id: 'e1b1', kind: 'led-on', pin: 13 }],
    allowedBlockKinds: ['led-on', 'led-off', 'wait'],
    blockPins: [{ label: 'LED (Pin 13)', pin: 13 }],
    runExpectation: 'The red LED (LED1) and the small onboard "L" LED next to pin 13 both light up steadily, and the Serial Monitor prints "LED is ON".',
    juniorRunExpectation: 'Your red light turns ON and stays glowing! The message screen says "LED is ON".',
    runWhy: 'digitalWrite(13, HIGH) raises pin 13 to 5V. Current flows out through R1 (which keeps it safe), lights LED1, and returns to GND.',
    juniorRunWhy: 'Electricity leaves pin 13, slows down safely in the resistor, makes the red light glow, and goes back home to GND.',
    tasks: [
      {
        id: 't1',
        title: 'Turn it off with LOW',
        changePrompt: 'Change digitalWrite(LED_PIN, HIGH) to digitalWrite(LED_PIN, LOW), then press Run.',
        juniorChangePrompt: 'Change the block from Turn LED ON to Turn LED OFF and press Run.',
        predictQuestion: 'What will happen to LED1?',
        predictOptions: ['It stays bright red', 'It turns off completely', 'It blinks fast'],
        correctPredictionIndex: 1,
        explanation: 'LOW sets pin 13 to 0V, so no voltage pushes current through the LED.',
        points: 5,
      },
      {
        id: 't2',
        title: 'Try a different resistor',
        changePrompt: 'Select R1 on the canvas and change its value from 220 Ω to 1 kΩ.',
        juniorChangePrompt: 'Click the resistor and try changing 220 Ω to 1 kΩ.',
        predictQuestion: 'On a real Arduino board, how does a bigger resistor (1 kΩ) affect the LED?',
        predictOptions: ['The LED gets dimmer because less current flows', 'The LED gets brighter', 'The LED burns out'],
        correctPredictionIndex: 0,
        explanation: 'Higher resistance limits current more (Ohm’s Law: I = V / R), making a real LED slightly dimmer.',
        points: 5,
      },
      {
        id: 't3',
        title: 'Change the LED color',
        changePrompt: 'Select LED1 and change its color to Green, then Run again.',
        juniorChangePrompt: 'Click your light and change its color to Green!',
        predictQuestion: 'Do you need to change the Arduino code when swapping LED colors?',
        predictOptions: ['Yes, rewrite pinMode()', 'No, pin 13 powers any color LED the same way', 'Yes, change Serial.begin()'],
        correctPredictionIndex: 1,
        explanation: 'The Arduino just supplies 5V on pin 13—it does not care what color LED is connected.',
        points: 5,
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Why do we place a 220 Ω resistor in series with an LED?',
        juniorQuestion: 'Why do we add a resistor next to the light?',
        options: ['To limit current so the LED does not burn out', 'To make the LED blink', 'To store electricity'],
        correctIndex: 0,
        why: 'LEDs draw too much current if connected directly to 5V; the resistor keeps current safe.',
      },
      {
        id: 'q2',
        question: 'Which LED leg connects toward pin 13 (positive side)?',
        juniorQuestion: 'Which leg of the LED faces pin 13 (+)?',
        options: ['Cathode K (−)', 'Anode A (+)', 'Either leg works'],
        correctIndex: 1,
        why: 'LEDs are polarized—current enters at the longer anode (+) leg and exits the shorter cathode (−) leg.',
      },
      {
        id: 'q3',
        question: 'What voltage does digitalWrite(13, HIGH) output on an Arduino Uno?',
        juniorQuestion: 'What does HIGH mean on pin 13?',
        options: ['0 V (OFF)', '5 V (ON)', '12 V'],
        correctIndex: 1,
        why: 'On an Arduino Uno (5V logic), HIGH is 5 volts and LOW is 0 volts.',
      },
    ],
  },
  {
    id: 'exp-2',
    number: 2,
    level: 1,
    title: 'Blink an LED',
    juniorTitle: 'Make Your Light Blink!',
    summary: 'Switch an LED ON and OFF repeatedly using loop() and delay().',
    points: 10,
    aim: 'Make an LED on pin D13 blink ON for half a second and OFF for half a second continuously.',
    juniorAim: 'Make your red light wink ON and OFF again and again!',
    fullInstructions: [
      'Review each component purpose in Step 2 (Uno, 220 Ω resistor, green LED).',
      'Wire D13 → R1 → LED1 A (+) and LED1 K (−) → GND in Step 4, then pass Check My Wiring.',
      'In Step 5, examine how loop() repeats digitalWrite() and delay(500) forever.',
      'Run the simulation in Step 6, observe the steady 0.5s blink and Serial output, then complete all 3 tasks and pass the quiz.',
    ],
    juniorFullInstructions: [
      'Check the parts in Step 2 so you know what each one does.',
      'Wire the green light and resistor in Step 4 and tap Check My Wiring.',
      'Read the block guide in Step 5, then arrange ON, Wait, OFF, Wait blocks.',
      'Tap Run in Step 6 to watch your light blink!',
      'Finish all 3 tasks, then pass the quiz to unlock Experiment 3.',
    ],
    whatYouLearn: [
      'How void loop() repeats forever after void setup() finishes',
      'How delay(milliseconds) pauses execution (1000 ms = 1 second)',
      'How changing delay timing changes blink speed',
    ],
    juniorWhatYouLearn: [
      'How "Repeat forever" keeps going without stopping',
      'What a delay wait block does (1000 ms is 1 second)',
      'How to make a light blink fast or slow',
    ],
    adultHelperNote:
      'Count out loud together: "One-Mississippi" is about 1000 ms, and half a second is 500 ms. Try a fast heartbeat blink after the standard blink works.',
    components: [
      {
        partType: 'arduino-uno',
        name: 'Arduino Uno',
        juniorName: 'Arduino Brain Board',
        purpose: 'Runs setup() once and repeats loop() forever.',
        juniorPurpose: 'Flips the light ON and OFF over and over.',
        pins: [
          { name: '13 (D13)', role: 'Outputs HIGH (5V) then LOW (0V).' },
          { name: 'GND', role: 'Common return path (0V).' },
        ],
      },
      {
        partType: 'resistor',
        name: 'Resistor (220 Ω)',
        juniorName: 'Helper Resistor (220 Ω)',
        purpose: 'Keeps LED current safe during every ON pulse.',
        juniorPurpose: 'Protects the light every time it blinks.',
        pins: [
          { name: 'Pin 1', role: 'Connects to D13.' },
          { name: 'Pin 2', role: 'Connects to LED A (+).' },
        ],
      },
      {
        partType: 'led',
        name: 'LED (any color)',
        juniorName: 'Blinking Light (LED)',
        purpose: 'Flashes ON when D13 is HIGH and turns OFF when LOW.',
        juniorPurpose: 'Shines ON and turns OFF like a firefly!',
        pins: [
          { name: 'A (+)', role: 'Positive leg from resistor.' },
          { name: 'K (−)', role: 'Negative leg to GND.' },
        ],
      },
    ],
    wireSteps: [
      {
        id: 'w1',
        from: 'UNO1 · Pin 13',
        to: 'R1 · Pin 1',
        color: '#dc2626',
        colorName: 'Red',
        why: 'Sends timed ON/OFF pulses to the resistor.',
        juniorWhy: 'Sends blink pulses to the resistor.',
      },
      {
        id: 'w2',
        from: 'R1 · Pin 2',
        to: 'LED1 · A (+)',
        color: '#d97706',
        colorName: 'Amber',
        why: 'Carries safe current to the LED anode.',
        juniorWhy: 'Feeds safe power to the light (+).',
      },
      {
        id: 'w3',
        from: 'LED1 · K (−)',
        to: 'UNO1 · GND',
        color: '#1e293b',
        colorName: 'Black',
        why: 'Completes the circuit back to ground.',
        juniorWhy: 'Connects the light (−) back to GND.',
      },
    ],
    wiringCheck: {
      requiredPartCounts: { 'arduino-uno': 1, resistor: 1, led: 1 },
      connections: [
        {
          label: 'Pin D13 reaches LED A (+) through a resistor',
          juniorLabel: 'Pin 13 connects to the light (+) through the resistor',
          fromType: 'arduino-uno',
          fromPin: 'D13',
          toType: 'led',
          toPin: 'A',
          allowViaResistor: true,
        },
        {
          label: 'LED K (−) returns to Arduino GND',
          juniorLabel: 'Light (−) connects back to GND',
          fromType: 'led',
          fromPin: 'K',
          toType: 'arduino-uno',
          toPin: 'GND1',
        },
      ],
      mustPassElectricalChecks: true,
    },
    starterParts: () => [
      { id: 'exp2_uno', type: 'arduino-uno', x: 70, y: 180, label: 'UNO1' },
      { id: 'exp2_r1', type: 'resistor', x: 240, y: 80, label: 'R1', props: { resistanceOhms: 220 } },
      { id: 'exp2_led1', type: 'led', x: 420, y: 60, label: 'LED1', props: { ledColor: 'green' } },
    ],
    solutionCircuit: () => ({
      parts: [
        { id: 'exp2_uno', type: 'arduino-uno', x: 70, y: 180, label: 'UNO1' },
        { id: 'exp2_r1', type: 'resistor', x: 240, y: 80, label: 'R1', props: { resistanceOhms: 220 } },
        { id: 'exp2_led1', type: 'led', x: 420, y: 60, label: 'LED1', props: { ledColor: 'green' } },
      ],
      wires: [
        { id: 'exp2_w1', fromPartId: 'exp2_uno', fromPin: 'D13', toPartId: 'exp2_r1', toPin: '1', color: '#dc2626' },
        { id: 'exp2_w2', fromPartId: 'exp2_r1', fromPin: '2', toPartId: 'exp2_led1', toPin: 'A', color: '#d97706' },
        { id: 'exp2_w3', fromPartId: 'exp2_led1', fromPin: 'K', toPartId: 'exp2_uno', toPin: 'GND_TOP', color: '#1e293b' },
      ],
    }),
    code: `// Experiment 2: Blink an LED
const int LED_PIN = 13;

void setup() {
  pinMode(LED_PIN, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  digitalWrite(LED_PIN, HIGH);
  Serial.println("ON");
  delay(500);
  digitalWrite(LED_PIN, LOW);
  Serial.println("OFF");
  delay(500);
}`,
    codeLines: [
      {
        line: 'const int LED_PIN = 13;',
        explain: 'Stores pin number 13 in a constant.',
        juniorExplain: 'Names our light pin 13.',
      },
      {
        line: 'pinMode(LED_PIN, OUTPUT);',
        explain: 'Runs once inside setup() to make pin 13 an output.',
        juniorExplain: 'Prepares pin 13 to send power.',
      },
      {
        line: 'digitalWrite(LED_PIN, HIGH); delay(500);',
        explain: 'Turns the LED ON and holds it ON for 500 ms (0.5 s).',
        juniorExplain: 'Turns the light ON and counts half a second.',
      },
      {
        line: 'digitalWrite(LED_PIN, LOW); delay(500);',
        explain: 'Turns the LED OFF and holds it OFF for 500 ms, then loop() repeats.',
        juniorExplain: 'Turns the light OFF, waits, and repeats forever!',
      },
    ],
    defaultBlocks: [
      { id: 'e2b1', kind: 'led-on', pin: 13 },
      { id: 'e2b2', kind: 'wait', ms: 500 },
      { id: 'e2b3', kind: 'led-off', pin: 13 },
      { id: 'e2b4', kind: 'wait', ms: 500 },
    ],
    allowedBlockKinds: ['led-on', 'led-off', 'wait'],
    blockPins: [{ label: 'LED (Pin 13)', pin: 13 }],
    runExpectation: 'LED1 blinks ON for 0.5 s and OFF for 0.5 s continuously. The Serial Monitor prints "ON" and "OFF" in sync.',
    juniorRunExpectation: 'Your light blinks ON and OFF every half second, and the screen says ON, OFF, ON, OFF!',
    runWhy: 'Each pass of loop() switches pin 13 HIGH, pauses 500 ms, switches LOW, pauses 500 ms, then immediately starts over.',
    juniorRunWhy: 'The Arduino repeats the four steps over and over forever without getting tired.',
    tasks: [
      {
        id: 't1',
        title: 'Double-speed blink',
        changePrompt: 'Change both delay(500) lines to delay(200) and press Run.',
        juniorChangePrompt: 'Change both Wait blocks to 200 ms and press Run!',
        predictQuestion: 'How does the LED change?',
        predictOptions: ['It blinks much faster', 'It stays OFF', 'It blinks much slower'],
        correctPredictionIndex: 0,
        explanation: 'Waiting only 200 ms means each full blink takes 0.4 s instead of 1.0 s.',
        points: 5,
      },
      {
        id: 't2',
        title: 'Long ON, short OFF',
        changePrompt: 'Set the first delay to 1500 ms and the second delay to 200 ms.',
        juniorChangePrompt: 'Make the first Wait 1.5 seconds and the second Wait 200 ms.',
        predictQuestion: 'What pattern will you see?',
        predictOptions: ['Short quick flashes', 'Mostly ON with brief blinks off', 'Equal ON and OFF'],
        correctPredictionIndex: 1,
        explanation: 'The first delay controls how long the LED stays ON (1.5 s); the second controls OFF time (0.2 s).',
        points: 5,
      },
      {
        id: 't3',
        title: 'Remove the second delay',
        changePrompt: 'Think about deleting the delay(500) after LOW.',
        juniorChangePrompt: 'What if we took out the Wait block after Turn LED OFF?',
        predictQuestion: 'Why does the LED look almost always ON without the second delay?',
        predictOptions: ['loop() turns it back HIGH within microseconds', 'LOW stops working', 'Serial Monitor pauses it'],
        correctPredictionIndex: 0,
        explanation: 'Without a wait after LOW, the Arduino loops right back to HIGH so fast your eyes cannot see the off moment.',
        points: 5,
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'How many milliseconds are in 2 seconds?',
        juniorQuestion: 'What number in delay() makes 2 seconds?',
        options: ['200', '2000', '20'],
        correctIndex: 1,
        why: '1 second equals 1000 milliseconds, so 2 seconds is 2000 ms.',
      },
      {
        id: 'q2',
        question: 'Which Arduino function runs repeatedly forever?',
        juniorQuestion: 'Which part repeats over and over?',
        options: ['setup()', 'loop()', 'pinMode()'],
        correctIndex: 1,
        why: 'setup() runs once at power-on; loop() runs endlessly afterward.',
      },
      {
        id: 'q3',
        question: 'If delay(500) is used for ON and OFF, how long is one full blink cycle?',
        juniorQuestion: 'If ON is half a second and OFF is half a second, what is the total?',
        options: ['0.5 seconds', '1 second', '5 seconds'],
        correctIndex: 1,
        why: '500 ms + 500 ms = 1000 ms = 1 full second per blink.',
      },
    ],
  },
  {
    id: 'exp-3',
    number: 3,
    level: 1,
    title: 'Traffic Light',
    juniorTitle: 'Build a Mini Traffic Light!',
    summary: 'Control three LEDs (Red, Yellow, Green) in a timed street-signal sequence.',
    points: 10,
    aim: 'Wire Red (D10), Yellow (D9), and Green (D8) LEDs with individual 220 Ω resistors and cycle them like a real traffic signal.',
    juniorAim: 'Connect a Red, Yellow, and Green light and make them take turns like a street traffic light!',
    fullInstructions: [
      'Review all 3 LED colors and resistors in Step 2.',
      'Follow Step 3: D10 → Red, D9 → Yellow, D8 → Green (each through its own 220 Ω resistor), all cathodes to GND.',
      'Wire the full traffic signal in Step 4 and pass Check My Wiring.',
      'In Step 5, see how turning the previous pin LOW before turning the next pin HIGH prevents overlapping lights.',
      'Run Step 6 to test the Green → Yellow → Red cycle, finish all tasks, and pass the quiz.',
    ],
    juniorFullInstructions: [
      'Look at the Red, Yellow, and Green lights in Step 2.',
      'Connect all 3 lights and 3 helper resistors in Step 4 and tap Check My Wiring.',
      'Read the block guide in Step 5, then check the traffic light blocks.',
      'Tap Run in Step 6 to watch GO, WAIT, and STOP take turns!',
      'Finish all 3 tasks and pass the quiz to unlock Experiment 4.',
    ],
    whatYouLearn: [
      'Controlling multiple digital output pins independently',
      'Using one resistor per LED so brightness stays even',
      'Sequencing states cleanly (Green → Yellow → Red)',
    ],
    juniorWhatYouLearn: [
      'How to wire three lights on one board',
      'How Green means Go, Yellow means Slow, and Red means Stop',
      'Turning one light ON while turning the other two OFF',
    ],
    adultHelperNote:
      'Use real road safety as a fun game: shout "GO!", "SLOW DOWN!", and "STOP!" as each light lights up on screen.',
    components: [
      {
        partType: 'arduino-uno',
        name: 'Arduino Uno',
        juniorName: 'Arduino Brain Board',
        purpose: 'Controls pins 10, 9, and 8 in order.',
        juniorPurpose: 'Tells Red, Yellow, and Green when to take turns.',
        pins: [
          { name: '10', role: 'Drives Red LED (STOP).' },
          { name: '9', role: 'Drives Yellow LED (WAIT).' },
          { name: '8', role: 'Drives Green LED (GO).' },
          { name: 'GND', role: 'Shared return pin for all three LEDs.' },
        ],
      },
      {
        partType: 'resistor',
        name: '3× Resistors (220 Ω)',
        juniorName: '3 Helper Resistors',
        purpose: 'Each LED gets its own current-limiting resistor.',
        juniorPurpose: 'One helper resistor protects each light!',
        pins: [
          { name: 'Pin 1', role: 'To Arduino pin 10, 9, or 8.' },
          { name: 'Pin 2', role: 'To matching LED A (+).' },
        ],
      },
      {
        partType: 'led',
        name: 'Red, Yellow & Green LEDs',
        juniorName: '3 Colored Lights',
        purpose: 'Form the traffic signal display.',
        juniorPurpose: 'Red = Stop, Yellow = Slow, Green = Go!',
        pins: [
          { name: 'A (+)', role: 'Positive leg from its own resistor.' },
          { name: 'K (−)', role: 'Negative leg connected to GND.' },
        ],
      },
    ],
    wireSteps: [
      { id: 'w1', from: 'UNO1 · D10', to: 'R1 · 1 → LED1 A (+)', color: '#dc2626', colorName: 'Red', why: 'Controls the Red STOP LED safely.', juniorWhy: 'Controls the Red STOP light.' },
      { id: 'w2', from: 'UNO1 · D9', to: 'R2 · 1 → LED2 A (+)', color: '#d97706', colorName: 'Amber', why: 'Controls the Yellow WAIT LED safely.', juniorWhy: 'Controls the Yellow SLOW light.' },
      { id: 'w3', from: 'UNO1 · D8', to: 'R3 · 1 → LED3 A (+)', color: '#16a34a', colorName: 'Green', why: 'Controls the Green GO LED safely.', juniorWhy: 'Controls the Green GO light.' },
      { id: 'w4', from: 'All LED K (−)', to: 'UNO1 · GND', color: '#1e293b', colorName: 'Black', why: 'All three cathodes share ground back to the Uno.', juniorWhy: 'Connects all three minus (−) legs back to GND.' },
    ],
    wiringCheck: {
      requiredPartCounts: { 'arduino-uno': 1, resistor: 3, led: 3 },
      connections: [
        { label: 'Pin D10 reaches an LED A (+) through a resistor', juniorLabel: 'Pin 10 connects to Red light (+)', fromType: 'arduino-uno', fromPin: 'D10', toType: 'led', toPin: 'A', allowViaResistor: true },
        { label: 'Pin D9 reaches an LED A (+) through a resistor', juniorLabel: 'Pin 9 connects to Yellow light (+)', fromType: 'arduino-uno', fromPin: 'D9', toType: 'led', toPin: 'A', allowViaResistor: true },
        { label: 'Pin D8 reaches an LED A (+) through a resistor', juniorLabel: 'Pin 8 connects to Green light (+)', fromType: 'arduino-uno', fromPin: 'D8', toType: 'led', toPin: 'A', allowViaResistor: true },
        { label: 'LED K (−) returns to Arduino GND', juniorLabel: 'Lights (−) return to GND', fromType: 'led', fromPin: 'K', toType: 'arduino-uno', toPin: 'GND1' },
      ],
      mustPassElectricalChecks: true,
    },
    starterParts: () => [
      { id: 'exp3_uno', type: 'arduino-uno', x: 60, y: 200, label: 'UNO1' },
      { id: 'exp3_r1', type: 'resistor', x: 240, y: 60, label: 'R1', props: { resistanceOhms: 220 } },
      { id: 'exp3_r2', type: 'resistor', x: 240, y: 110, label: 'R2', props: { resistanceOhms: 220 } },
      { id: 'exp3_r3', type: 'resistor', x: 240, y: 160, label: 'R3', props: { resistanceOhms: 220 } },
      { id: 'exp3_l1', type: 'led', x: 420, y: 30, label: 'LED1', props: { ledColor: 'red' } },
      { id: 'exp3_l2', type: 'led', x: 490, y: 30, label: 'LED2', props: { ledColor: 'yellow' } },
      { id: 'exp3_l3', type: 'led', x: 560, y: 30, label: 'LED3', props: { ledColor: 'green' } },
    ],
    solutionCircuit: () => ({
      parts: [
        { id: 'exp3_uno', type: 'arduino-uno', x: 60, y: 200, label: 'UNO1' },
        { id: 'exp3_r1', type: 'resistor', x: 240, y: 60, label: 'R1', props: { resistanceOhms: 220 } },
        { id: 'exp3_r2', type: 'resistor', x: 240, y: 110, label: 'R2', props: { resistanceOhms: 220 } },
        { id: 'exp3_r3', type: 'resistor', x: 240, y: 160, label: 'R3', props: { resistanceOhms: 220 } },
        { id: 'exp3_l1', type: 'led', x: 420, y: 30, label: 'LED1', props: { ledColor: 'red' } },
        { id: 'exp3_l2', type: 'led', x: 490, y: 30, label: 'LED2', props: { ledColor: 'yellow' } },
        { id: 'exp3_l3', type: 'led', x: 560, y: 30, label: 'LED3', props: { ledColor: 'green' } },
      ],
      wires: [
        { id: 'exp3_w1', fromPartId: 'exp3_uno', fromPin: 'D10', toPartId: 'exp3_r1', toPin: '1', color: '#dc2626' },
        { id: 'exp3_w2', fromPartId: 'exp3_r1', fromPin: '2', toPartId: 'exp3_l1', toPin: 'A', color: '#dc2626' },
        { id: 'exp3_w3', fromPartId: 'exp3_uno', fromPin: 'D9', toPartId: 'exp3_r2', toPin: '1', color: '#d97706' },
        { id: 'exp3_w4', fromPartId: 'exp3_r2', fromPin: '2', toPartId: 'exp3_l2', toPin: 'A', color: '#d97706' },
        { id: 'exp3_w5', fromPartId: 'exp3_uno', fromPin: 'D8', toPartId: 'exp3_r3', toPin: '1', color: '#16a34a' },
        { id: 'exp3_w6', fromPartId: 'exp3_r3', fromPin: '2', toPartId: 'exp3_l3', toPin: 'A', color: '#16a34a' },
        { id: 'exp3_w7', fromPartId: 'exp3_l1', fromPin: 'K', toPartId: 'exp3_uno', toPin: 'GND_TOP', color: '#1e293b' },
        { id: 'exp3_w8', fromPartId: 'exp3_l2', fromPin: 'K', toPartId: 'exp3_uno', toPin: 'GND_TOP', color: '#1e293b' },
        { id: 'exp3_w9', fromPartId: 'exp3_l3', fromPin: 'K', toPartId: 'exp3_uno', toPin: 'GND_TOP', color: '#1e293b' },
      ],
    }),
    code: `// Experiment 3: Traffic Light
const int RED_PIN = 10;
const int YELLOW_PIN = 9;
const int GREEN_PIN = 8;

void setup() {
  pinMode(RED_PIN, OUTPUT);
  pinMode(YELLOW_PIN, OUTPUT);
  pinMode(GREEN_PIN, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  // GO (Green)
  digitalWrite(RED_PIN, LOW);
  digitalWrite(YELLOW_PIN, LOW);
  digitalWrite(GREEN_PIN, HIGH);
  Serial.println("GREEN - GO");
  delay(2000);

  // WAIT (Yellow)
  digitalWrite(GREEN_PIN, LOW);
  digitalWrite(YELLOW_PIN, HIGH);
  Serial.println("YELLOW - WAIT");
  delay(1000);

  // STOP (Red)
  digitalWrite(YELLOW_PIN, LOW);
  digitalWrite(RED_PIN, HIGH);
  Serial.println("RED - STOP");
  delay(2000);
}`,
    codeLines: [
      { line: 'const int RED_PIN = 10; ...', explain: 'Defines clear names for pins 10, 9, and 8.', juniorExplain: 'Names our three light pins.' },
      { line: 'pinMode(..., OUTPUT);', explain: 'Sets all three pins as outputs inside setup().', juniorExplain: 'Gets all three lights ready!' },
      { line: 'GREEN HIGH → delay(2000)', explain: 'Lights Green for 2 seconds while Red and Yellow stay LOW.', juniorExplain: 'Green shines for 2 seconds (GO!).' },
      { line: 'YELLOW HIGH → delay(1000)', explain: 'Turns Green OFF and Yellow ON for 1 second.', juniorExplain: 'Yellow shines for 1 second (WAIT!).' },
      { line: 'RED HIGH → delay(2000)', explain: 'Turns Yellow OFF and Red ON for 2 seconds before restarting.', juniorExplain: 'Red shines for 2 seconds (STOP!).' },
    ],
    defaultBlocks: [
      { id: 'e3b1', kind: 'led-off', pin: 10 },
      { id: 'e3b2', kind: 'led-on', pin: 8 },
      { id: 'e3b3', kind: 'wait', ms: 2000 },
      { id: 'e3b4', kind: 'led-off', pin: 8 },
      { id: 'e3b5', kind: 'led-on', pin: 9 },
      { id: 'e3b6', kind: 'wait', ms: 1000 },
      { id: 'e3b7', kind: 'led-off', pin: 9 },
      { id: 'e3b8', kind: 'led-on', pin: 10 },
      { id: 'e3b9', kind: 'wait', ms: 2000 },
    ],
    allowedBlockKinds: ['led-on', 'led-off', 'wait'],
    blockPins: [
      { label: 'Red (Pin 10)', pin: 10 },
      { label: 'Yellow (Pin 9)', pin: 9 },
      { label: 'Green (Pin 8)', pin: 8 },
    ],
    runExpectation: 'The three LEDs cycle cleanly: Green (2s) → Yellow (1s) → Red (2s), and the Serial Monitor prints each stage.',
    juniorRunExpectation: 'Green shines, then Yellow shines, then Red shines—just like a real traffic signal!',
    runWhy: 'Each phase explicitly sets the previous pin LOW before setting the next pin HIGH so only one signal shines at a time.',
    juniorRunWhy: 'The Arduino turns off the old light before turning on the next light!',
    tasks: [
      {
        id: 't1',
        title: 'Add longer Green time',
        changePrompt: 'Change the Green delay from 2000 to 3000 ms so cars get more time.',
        juniorChangePrompt: 'Change the Wait after Green to 3 seconds!',
        predictQuestion: 'Which light stays ON the longest now?',
        predictOptions: ['Green', 'Yellow', 'Red'],
        correctPredictionIndex: 0,
        explanation: 'Green now runs for 3 seconds while Red is 2 s and Yellow is 1 s.',
        points: 5,
      },
      {
        id: 't2',
        title: 'Make Red + Yellow warning',
        changePrompt: 'Turn Yellow ON at the end of Red without turning Red OFF first (like UK signals).',
        juniorChangePrompt: 'Try turning Red and Yellow ON together!',
        predictQuestion: 'What happens if both RED_PIN and YELLOW_PIN are HIGH?',
        predictOptions: ['Both LEDs shine at once', 'Neither LED lights up', 'Arduino crashes'],
        correctPredictionIndex: 0,
        explanation: 'Each pin operates independently, so multiple LEDs can be HIGH at the same time.',
        points: 5,
      },
      {
        id: 't3',
        title: 'Why 3 resistors?',
        changePrompt: 'Check the wiring diagram carefully for R1, R2, and R3.',
        juniorChangePrompt: 'Count how many helper resistors are in this circuit.',
        predictQuestion: 'Why is it best to give each LED its own resistor instead of sharing one?',
        predictOptions: ['Each LED gets steady, equal brightness', 'LEDs cannot share GND', 'Arduino pins require 3 resistors'],
        correctPredictionIndex: 0,
        explanation: 'Sharing one resistor makes brightness change depending on how many LEDs are ON together.',
        points: 5,
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'In a real traffic light sequence, which color follows Green?',
        juniorQuestion: 'What color comes right after Green?',
        options: ['Yellow', 'Blue', 'Red immediately'],
        correctIndex: 0,
        why: 'Yellow warns drivers to slow down before Red turns ON.',
      },
      {
        id: 'q2',
        question: 'Can all three LEDs share the same Arduino GND pin?',
        juniorQuestion: 'Can all three lights share one GND spot?',
        options: ['Yes, GND is a shared return path', 'No, never', 'Only two can share GND'],
        correctIndex: 0,
        why: 'All GND pins on Arduino Uno are electrically connected to 0V and safely shared.',
      },
      {
        id: 'q3',
        question: 'What happens if you forget to turn GREEN_PIN LOW before turning YELLOW_PIN HIGH?',
        juniorQuestion: 'What happens if you forget to turn Green OFF?',
        options: ['Both Green and Yellow stay ON together', 'Yellow will not turn ON', 'The Arduino resets'],
        correctIndex: 0,
        why: 'Digital pins remember their last state until your code writes a new one.',
      },
    ],
  },
  {
    id: 'exp-4',
    number: 4,
    level: 1,
    title: 'Push Button LED',
    juniorTitle: 'Press a Button to Light Up!',
    summary: 'Read a tactile push button using INPUT_PULLUP to control an LED.',
    points: 10,
    aim: 'Wire a push button between D2 and GND, read it with INPUT_PULLUP, and turn the LED on D13 ON whenever the button is held down.',
    juniorAim: 'Make your light turn ON only while you press the red button!',
    fullInstructions: [
      'Review how the push button, Uno, resistor, and LED work in Step 2.',
      'Follow Step 3: LED + resistor on D13–GND, button side 1 (1a/1b) to D2, button side 2 (2a/2b) to GND.',
      'Build the circuit in Step 4 and pass Check My Wiring before moving on.',
      'In Step 5, examine how INPUT_PULLUP and if / else respond to button presses.',
      'In Step 6, run the sim and click/hold BTN1 (or use Toggle Latch), finish all tasks, and pass the quiz.',
    ],
    juniorFullInstructions: [
      'Look at the Red Push Button and Light in Step 2.',
      'Connect the button and light wires in Step 4 and tap Check My Wiring.',
      'Read the block guide in Step 5, then use the If button pressed block.',
      'Tap Run in Step 6 and press the red button to light up your blue lamp!',
      'Finish all 3 tasks and pass the quiz to unlock Experiment 5.',
    ],
    whatYouLearn: [
      'How digitalRead() detects HIGH (unpressed) vs LOW (pressed)',
      'How INPUT_PULLUP uses a built-in resistor inside the Arduino',
      'How if / else statements make decisions from real inputs',
    ],
    juniorWhatYouLearn: [
      'How the Arduino listens to a button press',
      'How "If button pressed" makes choices',
      'Why pressing connects pin 2 to GND',
    ],
    adultHelperNote:
      'Show learners that they can click and hold the red button right on the canvas (or use the bottom "Hold to Press" / "Toggle Latch" buttons) while the simulation runs.',
    components: [
      {
        partType: 'arduino-uno',
        name: 'Arduino Uno',
        juniorName: 'Arduino Brain Board',
        purpose: 'Reads pin D2 and switches pin D13.',
        juniorPurpose: 'Checks if you pushed the button and turns on the light!',
        pins: [
          { name: '2 (D2)', role: 'Input pin using INPUT_PULLUP.' },
          { name: '13 (D13)', role: 'Output pin driving the LED.' },
          { name: 'GND', role: 'Ground reference for both button and LED.' },
        ],
      },
      {
        partType: 'button',
        name: 'Push Button',
        juniorName: 'Red Push Button',
        purpose: 'Momentary switch that connects side 1 (1a/1b) to side 2 (2a/2b) while held.',
        juniorPurpose: 'A clicky switch that connects when you push it down.',
        pins: [
          { name: '1a / 1b', role: 'Connects to Arduino D2.' },
          { name: '2a / 2b', role: 'Connects to Arduino GND.' },
        ],
      },
      {
        partType: 'resistor',
        name: 'Resistor (220 Ω)',
        juniorName: 'Helper Resistor (220 Ω)',
        purpose: 'Protects the LED on D13.',
        juniorPurpose: 'Keeps the light safe.',
        pins: [
          { name: 'Pin 1', role: 'To D13.' },
          { name: 'Pin 2', role: 'To LED A (+).' },
        ],
      },
      {
        partType: 'led',
        name: 'LED',
        juniorName: 'Light (LED)',
        purpose: 'Lights up while the button is pressed.',
        juniorPurpose: 'Shines whenever you press the button!',
        pins: [
          { name: 'A (+)', role: 'From resistor.' },
          { name: 'K (−)', role: 'To GND.' },
        ],
      },
    ],
    wireSteps: [
      { id: 'w1', from: 'UNO1 · D13', to: 'R1 · 1 → LED1 A (+)', color: '#dc2626', colorName: 'Red', why: 'Powers the LED safely from pin 13.', juniorWhy: 'Sends safe power to the light (+).' },
      { id: 'w2', from: 'LED1 · K (−)', to: 'UNO1 · GND', color: '#1e293b', colorName: 'Black', why: 'Returns LED current to ground.', juniorWhy: 'Takes light power back to GND.' },
      { id: 'w3', from: 'UNO1 · D2', to: 'BTN1 · 1a', color: '#0284c7', colorName: 'Blue', why: 'Connects the input sensor pin to the button.', juniorWhy: 'Listens to the red button from pin 2.' },
      { id: 'w4', from: 'BTN1 · 2b', to: 'UNO1 · GND', color: '#1e293b', colorName: 'Black', why: 'Pulls pin 2 LOW when pressed.', juniorWhy: 'Connects the other side of the button to GND.' },
    ],
    wiringCheck: {
      requiredPartCounts: { 'arduino-uno': 1, button: 1, resistor: 1, led: 1 },
      connections: [
        { label: 'Pin D13 reaches LED A (+) through a resistor', juniorLabel: 'Pin 13 connects to light (+) through resistor', fromType: 'arduino-uno', fromPin: 'D13', toType: 'led', toPin: 'A', allowViaResistor: true },
        { label: 'LED K (−) returns to Arduino GND', juniorLabel: 'Light (−) connects to GND', fromType: 'led', fromPin: 'K', toType: 'arduino-uno', toPin: 'GND1' },
        { label: 'Pin D2 connects to push button side 1 (1a/1b)', juniorLabel: 'Pin 2 connects to button side 1', fromType: 'arduino-uno', fromPin: 'D2', toType: 'button', toPin: '1A' },
        { label: 'Push button side 2 (2a/2b) connects to GND', juniorLabel: 'Button side 2 connects to GND', fromType: 'button', fromPin: '2B', toType: 'arduino-uno', toPin: 'GND1' },
      ],
      mustPassElectricalChecks: true,
    },
    starterParts: () => [
      { id: 'exp4_uno', type: 'arduino-uno', x: 60, y: 190, label: 'UNO1' },
      { id: 'exp4_r1', type: 'resistor', x: 240, y: 70, label: 'R1', props: { resistanceOhms: 220 } },
      { id: 'exp4_led1', type: 'led', x: 410, y: 50, label: 'LED1', props: { ledColor: 'blue' } },
      { id: 'exp4_btn1', type: 'button', x: 410, y: 200, label: 'BTN1' },
    ],
    solutionCircuit: () => ({
      parts: [
        { id: 'exp4_uno', type: 'arduino-uno', x: 60, y: 190, label: 'UNO1' },
        { id: 'exp4_r1', type: 'resistor', x: 240, y: 70, label: 'R1', props: { resistanceOhms: 220 } },
        { id: 'exp4_led1', type: 'led', x: 410, y: 50, label: 'LED1', props: { ledColor: 'blue' } },
        { id: 'exp4_btn1', type: 'button', x: 410, y: 200, label: 'BTN1' },
      ],
      wires: [
        { id: 'exp4_w1', fromPartId: 'exp4_uno', fromPin: 'D13', toPartId: 'exp4_r1', toPin: '1', color: '#dc2626' },
        { id: 'exp4_w2', fromPartId: 'exp4_r1', fromPin: '2', toPartId: 'exp4_led1', toPin: 'A', color: '#d97706' },
        { id: 'exp4_w3', fromPartId: 'exp4_led1', fromPin: 'K', toPartId: 'exp4_uno', toPin: 'GND_TOP', color: '#1e293b' },
        { id: 'exp4_w4', fromPartId: 'exp4_uno', fromPin: 'D2', toPartId: 'exp4_btn1', toPin: '1A', color: '#0284c7' },
        { id: 'exp4_w5', fromPartId: 'exp4_btn1', fromPin: '2B', toPartId: 'exp4_uno', toPin: 'GND1', color: '#1e293b' },
      ],
    }),
    code: `// Experiment 4: Push Button Controls LED
const int BTN_PIN = 2;
const int LED_PIN = 13;

void setup() {
  pinMode(BTN_PIN, INPUT_PULLUP);
  pinMode(LED_PIN, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  if (digitalRead(BTN_PIN) == LOW) {
    digitalWrite(LED_PIN, HIGH);
  } else {
    digitalWrite(LED_PIN, LOW);
  }
  delay(50);
}`,
    codeLines: [
      { line: 'pinMode(BTN_PIN, INPUT_PULLUP);', explain: 'Enables the Arduino internal pull-up resistor so D2 reads HIGH when released.', juniorExplain: 'Gets pin 2 ready to listen to the button.' },
      { line: 'if (digitalRead(BTN_PIN) == LOW)', explain: 'Checks whether pressing the button connected D2 to GND.', juniorExplain: 'Asks: "Is the button pushed right now?"' },
      { line: 'digitalWrite(LED_PIN, HIGH);', explain: 'Turns the LED ON while pressed.', juniorExplain: 'YES! Turn the light ON!' },
      { line: 'else { digitalWrite(LED_PIN, LOW); }', explain: 'Turns the LED OFF when released.', juniorExplain: 'NO! Turn the light OFF!' },
    ],
    defaultBlocks: [{ id: 'e4b1', kind: 'if-button', pin: 13 }],
    allowedBlockKinds: ['if-button', 'led-on', 'led-off', 'wait'],
    blockPins: [{ label: 'LED (Pin 13)', pin: 13 }],
    runExpectation: 'LED1 starts OFF. Hold the red button on the canvas (or click Toggle Latch) and LED1 lights up immediately until released.',
    juniorRunExpectation: 'Push and hold the red button to light up your blue lamp! Let go and it turns OFF.',
    runWhy: 'With INPUT_PULLUP, D2 sits at 5V (HIGH) until the button connects it to GND (LOW). The if statement switches D13 to match.',
    juniorRunWhy: 'Pushing the button connects pin 2 to GND, telling the Arduino to shine the lamp!',
    tasks: [
      {
        id: 't1',
        title: 'Invert the button logic',
        changePrompt: 'Change == LOW to == HIGH and press Run.',
        juniorChangePrompt: 'Swap the Turn LED ON block with Turn LED OFF when the button is not pressed, then think about what happens before clicking.',
        predictQuestion: 'What happens before you even touch the button?',
        predictOptions: ['LED1 stays ON until you press the button', 'LED1 stays OFF', 'The button stops working'],
        correctPredictionIndex: 0,
        explanation: 'Unpressed INPUT_PULLUP reads HIGH, so the LED stays ON until pressing pulls it LOW.',
        points: 5,
      },
      {
        id: 't2',
        title: 'Test Toggle Latch',
        changePrompt: 'Select BTN1 while running and click Toggle Latch.',
        juniorChangePrompt: 'Click BTN1 and press Toggle Latch to keep it pushed.',
        predictQuestion: 'Why is Toggle Latch useful?',
        predictOptions: ['It holds the button down without keeping the mouse held', 'It makes the LED blink', 'It changes voltage to 9V'],
        correctPredictionIndex: 0,
        explanation: 'Latching lets you inspect circuits and take readings hands-free.',
        points: 5,
      },
      {
        id: 't3',
        title: 'Why INPUT_PULLUP?',
        changePrompt: 'Look at BTN1 wiring — there is no extra external resistor on the button!',
        juniorChangePrompt: 'Notice the button only needs two wires.',
        predictQuestion: 'What prevents pin D2 from floating randomly when the button is open?',
        predictOptions: ['The Arduino internal pull-up resistor', 'The LED resistor', 'The Serial Monitor'],
        correctPredictionIndex: 0,
        explanation: 'INPUT_PULLUP turns on an internal resistor to 5V inside the ATmega328P chip.',
        points: 5,
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'With INPUT_PULLUP and button wired to GND, what does digitalRead(2) return when pressed?',
        juniorQuestion: 'When you press the button, what does pin 2 read?',
        options: ['LOW (0)', 'HIGH (1)', '255'],
        correctIndex: 0,
        why: 'Pressing connects pin 2 straight to GND (0V), which reads LOW.',
      },
      {
        id: 'q2',
        question: 'Which code statement chooses between turning the LED ON or OFF?',
        juniorQuestion: 'Which words help the Arduino make a choice?',
        options: ['if / else', 'Serial.begin', 'const int'],
        correctIndex: 0,
        why: 'if runs the first block when a condition is true; else runs the alternative when false.',
      },
      {
        id: 'q3',
        question: 'On a 4-pin tactile button, which pins connect together when pushed?',
        juniorQuestion: 'How do you wire a 4-leg button so pressing connects it?',
        options: ['One pin from side 1 (1a/1b) and one from side 2 (2a/2b)', 'Only 1a and 1b', 'Only 2a and 2b'],
        correctIndex: 0,
        why: '1a–1b are always joined internally, and 2a–2b are always joined; pushing bridges side 1 to side 2.',
      },
    ],
  },
  {
    id: 'exp-5',
    number: 5,
    level: 1,
    title: 'RGB Color Mixer',
    juniorTitle: 'Rainbow RGB Light!',
    summary: 'Mix Red, Green, and Blue channels on an RGB LED to create any color.',
    points: 10,
    aim: 'Wire a common-cathode RGB LED to PWM pins D9 (R), D10 (G), and D11 (B) with resistors and mix rainbow colors.',
    juniorAim: 'Use one magical rainbow light to make Red, Green, Blue, Yellow, Cyan, and Purple!',
    fullInstructions: [
      'Review the 4-pin common-cathode RGB LED and 3 resistors in Step 2.',
      'Follow Step 3: D9→R1→R, D10→R2→G, D11→R3→B, and RGB GND→Uno GND.',
      'Build the RGB circuit in Step 4 and pass Check My Wiring.',
      'In Step 5, see how analogWrite(pin, 0..255) mixes primary colors.',
      'Run Step 6 to watch your RGB light cycle colors, complete all tasks, and pass the quiz to unlock Experiment 6.',
    ],
    juniorFullInstructions: [
      'Look at the 4-leg Rainbow Light in Step 2.',
      'Connect R, G, B (with resistors) and GND in Step 4 and tap Check My Wiring.',
      'Read the block guide in Step 5, then add your favorite Set RGB color blocks!',
      'Tap Run in Step 6 to watch your rainbow light change colors!',
      'Finish all 3 tasks and pass the quiz to unlock Experiment 6.',
    ],
    whatYouLearn: [
      'How an RGB LED combines three tiny LEDs inside one dome',
      'How analogWrite(pin, 0..255) mixes brightness levels',
      'How primary light colors mix (Red + Green = Yellow, etc.)',
    ],
    juniorWhatYouLearn: [
      'How mixing Red, Green, and Blue makes new colors',
      'What the 4 legs of an RGB light do',
      'Making your own custom rainbow show',
    ],
    adultHelperNote:
      'Mixing light works differently from paint! Red + Green light makes bright Yellow, and all three together make White.',
    components: [
      {
        partType: 'arduino-uno',
        name: 'Arduino Uno',
        juniorName: 'Arduino Brain Board',
        purpose: 'Uses PWM pins 9, 10, and 11 to mix colors smoothly.',
        juniorPurpose: 'Sends Red, Green, and Blue power levels.',
        pins: [
          { name: '9', role: 'Red channel (PWM).' },
          { name: '10', role: 'Green channel (PWM).' },
          { name: '11', role: 'Blue channel (PWM).' },
          { name: 'GND', role: 'Common cathode ground pin.' },
        ],
      },
      {
        partType: 'resistor',
        name: '3× Resistors (220 Ω)',
        juniorName: '3 Helper Resistors',
        purpose: 'One resistor for each color leg (R, G, B).',
        juniorPurpose: 'Protects the Red, Green, and Blue parts inside the light.',
        pins: [
          { name: 'Pin 1', role: 'From D9, D10, or D11.' },
          { name: 'Pin 2', role: 'To RGB R, G, or B leg.' },
        ],
      },
      {
        partType: 'rgb-led',
        name: 'RGB LED (Common Cathode)',
        juniorName: 'Rainbow RGB Light',
        purpose: 'Three colored LEDs sharing one GND leg.',
        juniorPurpose: 'One light with Red, Green, and Blue hiding inside!',
        pins: [
          { name: 'R', role: 'Red input.' },
          { name: 'GND', role: 'Shared negative (−) leg.' },
          { name: 'G', role: 'Green input.' },
          { name: 'B', role: 'Blue input.' },
        ],
      },
    ],
    wireSteps: [
      { id: 'w1', from: 'UNO1 · D9', to: 'R1 → RGB1 · R', color: '#dc2626', colorName: 'Red', why: 'Drives the Red color channel.', juniorWhy: 'Controls the Red color.' },
      { id: 'w2', from: 'UNO1 · D10', to: 'R2 → RGB1 · G', color: '#16a34a', colorName: 'Green', why: 'Drives the Green color channel.', juniorWhy: 'Controls the Green color.' },
      { id: 'w3', from: 'UNO1 · D11', to: 'R3 → RGB1 · B', color: '#0284c7', colorName: 'Blue', why: 'Drives the Blue color channel.', juniorWhy: 'Controls the Blue color.' },
      { id: 'w4', from: 'RGB1 · GND', to: 'UNO1 · GND', color: '#1e293b', colorName: 'Black', why: 'Shared return path for all three colors.', juniorWhy: 'Takes electricity back home to GND.' },
    ],
    wiringCheck: {
      requiredPartCounts: { 'arduino-uno': 1, resistor: 3, 'rgb-led': 1 },
      connections: [
        { label: 'Pin D9 reaches RGB R through a resistor', juniorLabel: 'Pin 9 connects to R', fromType: 'arduino-uno', fromPin: 'D9', toType: 'rgb-led', toPin: 'R', allowViaResistor: true },
        { label: 'Pin D10 reaches RGB G through a resistor', juniorLabel: 'Pin 10 connects to G', fromType: 'arduino-uno', fromPin: 'D10', toType: 'rgb-led', toPin: 'G', allowViaResistor: true },
        { label: 'Pin D11 reaches RGB B through a resistor', juniorLabel: 'Pin 11 connects to B', fromType: 'arduino-uno', fromPin: 'D11', toType: 'rgb-led', toPin: 'B', allowViaResistor: true },
        { label: 'RGB GND connects to Arduino GND', juniorLabel: 'Rainbow light GND connects to GND', fromType: 'rgb-led', fromPin: 'GND', toType: 'arduino-uno', toPin: 'GND1' },
      ],
      mustPassElectricalChecks: true,
    },
    starterParts: () => [
      { id: 'exp5_uno', type: 'arduino-uno', x: 60, y: 200, label: 'UNO1' },
      { id: 'exp5_r1', type: 'resistor', x: 240, y: 50, label: 'R1', props: { resistanceOhms: 220 } },
      { id: 'exp5_r2', type: 'resistor', x: 240, y: 100, label: 'R2', props: { resistanceOhms: 220 } },
      { id: 'exp5_r3', type: 'resistor', x: 240, y: 150, label: 'R3', props: { resistanceOhms: 220 } },
      { id: 'exp5_rgb', type: 'rgb-led', x: 450, y: 50, label: 'RGB1' },
    ],
    solutionCircuit: () => ({
      parts: [
        { id: 'exp5_uno', type: 'arduino-uno', x: 60, y: 200, label: 'UNO1' },
        { id: 'exp5_r1', type: 'resistor', x: 240, y: 50, label: 'R1', props: { resistanceOhms: 220 } },
        { id: 'exp5_r2', type: 'resistor', x: 240, y: 100, label: 'R2', props: { resistanceOhms: 220 } },
        { id: 'exp5_r3', type: 'resistor', x: 240, y: 150, label: 'R3', props: { resistanceOhms: 220 } },
        { id: 'exp5_rgb', type: 'rgb-led', x: 450, y: 50, label: 'RGB1' },
      ],
      wires: [
        { id: 'exp5_w1', fromPartId: 'exp5_uno', fromPin: 'D9', toPartId: 'exp5_r1', toPin: '1', color: '#dc2626' },
        { id: 'exp5_w2', fromPartId: 'exp5_r1', fromPin: '2', toPartId: 'exp5_rgb', toPin: 'R', color: '#dc2626' },
        { id: 'exp5_w3', fromPartId: 'exp5_uno', fromPin: 'D10', toPartId: 'exp5_r2', toPin: '1', color: '#16a34a' },
        { id: 'exp5_w4', fromPartId: 'exp5_r2', fromPin: '2', toPartId: 'exp5_rgb', toPin: 'G', color: '#16a34a' },
        { id: 'exp5_w5', fromPartId: 'exp5_uno', fromPin: 'D11', toPartId: 'exp5_r3', toPin: '1', color: '#0284c7' },
        { id: 'exp5_w6', fromPartId: 'exp5_r3', fromPin: '2', toPartId: 'exp5_rgb', toPin: 'B', color: '#0284c7' },
        { id: 'exp5_w7', fromPartId: 'exp5_rgb', fromPin: 'GND', toPartId: 'exp5_uno', toPin: 'GND_TOP', color: '#1e293b' },
      ],
    }),
    code: `// Experiment 5: RGB Color Mixer
const int R_PIN = 9;
const int G_PIN = 10;
const int B_PIN = 11;

void setup() {
  pinMode(R_PIN, OUTPUT);
  pinMode(G_PIN, OUTPUT);
  pinMode(B_PIN, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  // Red
  analogWrite(R_PIN, 255); analogWrite(G_PIN, 0); analogWrite(B_PIN, 0);
  Serial.println("Red"); delay(1000);
  // Green
  analogWrite(R_PIN, 0); analogWrite(G_PIN, 255); analogWrite(B_PIN, 0);
  Serial.println("Green"); delay(1000);
  // Blue
  analogWrite(R_PIN, 0); analogWrite(G_PIN, 0); analogWrite(B_PIN, 255);
  Serial.println("Blue"); delay(1000);
  // Yellow (Red + Green)
  analogWrite(R_PIN, 255); analogWrite(G_PIN, 220); analogWrite(B_PIN, 0);
  Serial.println("Yellow"); delay(1000);
  // Purple (Red + Blue)
  analogWrite(R_PIN, 180); analogWrite(G_PIN, 0); analogWrite(B_PIN, 255);
  Serial.println("Purple"); delay(1000);
}`,
    codeLines: [
      { line: 'const int R_PIN = 9; G_PIN = 10; B_PIN = 11;', explain: 'Assigns three PWM-capable pins to Red, Green, and Blue.', juniorExplain: 'Names our three color pins.' },
      { line: 'analogWrite(R_PIN, 255);', explain: 'Sets Red to full brightness (255 out of 255).', juniorExplain: 'Turns Red all the way up!' },
      { line: 'analogWrite(R_PIN, 255); analogWrite(G_PIN, 220);', explain: 'Mixes Red + Green light to produce Yellow.', juniorExplain: 'Mixes Red and Green light to make Yellow!' },
      { line: 'analogWrite(R_PIN, 180); analogWrite(B_PIN, 255);', explain: 'Mixes Red + Blue light to produce Purple.', juniorExplain: 'Mixes Red and Blue light to make Purple!' },
    ],
    defaultBlocks: [
      { id: 'e5b1', kind: 'rgb-color', colorName: 'Red' },
      { id: 'e5b2', kind: 'wait', ms: 1000 },
      { id: 'e5b3', kind: 'rgb-color', colorName: 'Yellow' },
      { id: 'e5b4', kind: 'wait', ms: 1000 },
      { id: 'e5b5', kind: 'rgb-color', colorName: 'Cyan' },
      { id: 'e5b6', kind: 'wait', ms: 1000 },
      { id: 'e5b7', kind: 'rgb-color', colorName: 'Purple' },
      { id: 'e5b8', kind: 'wait', ms: 1000 },
    ],
    allowedBlockKinds: ['rgb-color', 'wait'],
    blockPins: [{ label: 'RGB (D9/D10/D11)', pin: 9 }],
    runExpectation: 'RGB1 smoothly cycles through Red, Green, Blue, Yellow, and Purple while printing each color name in the Serial Monitor.',
    juniorRunExpectation: 'Your rainbow light turns Red, Green, Blue, Yellow, and Purple!',
    runWhy: 'analogWrite() adjusts the brightness of each internal LED from 0 (off) to 255 (full), blending their light together.',
    juniorRunWhy: 'Turning different color lights ON together blends them into brand-new colors!',
    tasks: [
      {
        id: 't1',
        title: 'Mix Cyan light',
        changePrompt: 'Set R=0, G=255, B=255 (or pick Cyan in Junior blocks).',
        juniorChangePrompt: 'Pick the Cyan block and press Run!',
        predictQuestion: 'Which two colors combine to make Cyan light?',
        predictOptions: ['Green + Blue', 'Red + Green', 'Red + Blue'],
        correctPredictionIndex: 0,
        explanation: 'Green + Blue light blend to create bright sky-blue Cyan.',
        points: 5,
      },
      {
        id: 't2',
        title: 'Make White light',
        changePrompt: 'Set R=255, G=255, and B=255.',
        juniorChangePrompt: 'Try the White block!',
        predictQuestion: 'What color appears when Red, Green, and Blue are all at 255?',
        predictOptions: ['White', 'Black', 'Brown'],
        correctPredictionIndex: 0,
        explanation: 'Adding full Red, Green, and Blue light creates White.',
        points: 5,
      },
      {
        id: 't3',
        title: 'Speed up the color show',
        changePrompt: 'Change all delay(1000) values to delay(500).',
        juniorChangePrompt: 'Change each Wait block to 500 ms.',
        predictQuestion: 'How fast do colors swap now?',
        predictOptions: ['Twice as fast', 'Half as fast', 'No change'],
        correctPredictionIndex: 0,
        explanation: 'Halving the delay doubles the color-change speed.',
        points: 5,
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'What is the maximum brightness value for analogWrite()?',
        juniorQuestion: 'What number makes an LED super bright?',
        options: ['100', '255', '1023'],
        correctIndex: 1,
        why: 'Arduino Uno PWM uses 8-bit values from 0 (off) to 255 (100% brightness).',
      },
      {
        id: 'q2',
        question: 'Red + Green light makes which color?',
        juniorQuestion: 'What color do Red and Green light make?',
        options: ['Yellow', 'Purple', 'Cyan'],
        correctIndex: 0,
        why: 'Additive light mixing combines Red + Green into Yellow.',
      },
      {
        id: 'q3',
        question: 'Why does a common-cathode RGB LED have 4 pins?',
        juniorQuestion: 'Why does the rainbow light have 4 legs?',
        options: ['One each for R, G, B plus one shared GND', 'Four power pins', 'Two for buttons'],
        correctIndex: 0,
        why: 'Three separate LEDs inside share a single negative GND return leg.',
      },
    ],
  },
];

export const ALL_BEGINNER_EXPERIMENTS: FullExperimentLesson[] = [
  ...FULL_EXPERIMENTS_1_TO_5,
  ...BEGINNER_EXPERIMENTS_6_TO_15,
];

export const ALL_EXPERIMENTS: FullExperimentLesson[] = [
  ...ALL_BEGINNER_EXPERIMENTS,
  ...LEVEL_2_EXPERIMENTS,
  ...LEVEL_3_EXPERIMENTS,
  ...LEVEL_4_EXPERIMENTS,
];

// Roadmap catalog for Levels 2–4 (Experiments 16–60)
export const PLANNED_EXPERIMENTS_6_TO_60: PlannedCurriculumItem[] = [
  // Level 2 (16-30)
  { id: 'exp-16', number: 16, level: 2, title: 'Serial Monitor Hello', topic: 'Serial', simulatorStatus: 'supported' },
  { id: 'exp-17', number: 17, level: 2, title: 'Serial Command LED', topic: 'Serial', simulatorStatus: 'supported' },
  { id: 'exp-18', number: 18, level: 2, title: 'Read Potentiometer', topic: 'Analog', simulatorStatus: 'supported' },
  { id: 'exp-19', number: 19, level: 2, title: 'PWM Breathing LED', topic: 'PWM', simulatorStatus: 'supported' },
  { id: 'exp-20', number: 20, level: 2, title: 'Potentiometer LED Dimmer', topic: 'PWM', simulatorStatus: 'supported' },
  { id: 'exp-21', number: 21, level: 2, title: 'RGB Mood Lamp Dial', topic: 'PWM', simulatorStatus: 'supported' },
  { id: 'exp-22', number: 22, level: 2, title: 'Light Sensor (LDR)', topic: 'Sensors', simulatorStatus: 'supported' },
  { id: 'exp-23', number: 23, level: 2, title: 'Auto Night Lamp', topic: 'Sensors', simulatorStatus: 'supported' },
  { id: 'exp-24', number: 24, level: 2, title: 'Temperature Sensor (DHT22)', topic: 'Sensors', simulatorStatus: 'supported' },
  { id: 'exp-25', number: 25, level: 2, title: 'Temp Threshold Alarm', topic: 'Sensors', simulatorStatus: 'supported' },
  { id: 'exp-26', number: 26, level: 2, title: 'Musical Tone Scale', topic: 'Tone', simulatorStatus: 'supported' },
  { id: 'exp-27', number: 27, level: 2, title: 'Siren Frequency Sweep', topic: 'Tone', simulatorStatus: 'supported' },
  { id: 'exp-28', number: 28, level: 2, title: 'Seven-Segment Counter', topic: 'Display', simulatorStatus: 'supported' },
  { id: 'exp-29', number: 29, level: 2, title: 'Button Dice Display', topic: 'Display', simulatorStatus: 'supported' },
  { id: 'exp-30', number: 30, level: 2, title: 'Analog Voltmeter', topic: 'Serial', simulatorStatus: 'supported' },
  // Level 3 (31-45)
  { id: 'exp-31', number: 31, level: 3, title: 'Ultrasonic Distance Read', topic: 'Ultrasonic', simulatorStatus: 'supported' },
  { id: 'exp-32', number: 32, level: 3, title: 'Proximity Buzzer Alert', topic: 'Ultrasonic', simulatorStatus: 'supported' },
  { id: 'exp-33', number: 33, level: 3, title: 'PIR Motion Light', topic: 'PIR', simulatorStatus: 'supported' },
  { id: 'exp-34', number: 34, level: 3, title: 'PIR Security Alarm', topic: 'PIR', simulatorStatus: 'supported' },
  { id: 'exp-35', number: 35, level: 3, title: 'IR Obstacle Counter', topic: 'IR', simulatorStatus: 'supported' },
  { id: 'exp-36', number: 36, level: 3, title: 'IR + Buzzer Trigger', topic: 'IR', simulatorStatus: 'supported' },
  { id: 'exp-37', number: 37, level: 3, title: 'Servo Sweep 0–180°', topic: 'Servo', simulatorStatus: 'supported' },
  { id: 'exp-38', number: 38, level: 3, title: 'Potentiometer Servo Gauge', topic: 'Servo', simulatorStatus: 'supported' },
  { id: 'exp-39', number: 39, level: 3, title: '16×2 I2C LCD Text', topic: 'LCD', simulatorStatus: 'supported' },
  { id: 'exp-40', number: 40, level: 3, title: 'LCD Live Sensor Meter', topic: 'LCD', simulatorStatus: 'supported' },
  { id: 'exp-41', number: 41, level: 3, title: 'Ultrasonic + Servo Gate', topic: 'Combined', simulatorStatus: 'supported' },
  { id: 'exp-42', number: 42, level: 3, title: '4×4 Matrix Keypad', topic: 'Keypad', simulatorStatus: 'supported' },
  { id: 'exp-43', number: 43, level: 3, title: 'Keypad PIN Lock', topic: 'Keypad', simulatorStatus: 'supported' },
  { id: 'exp-44', number: 44, level: 3, title: 'Shift Register 74HC595', topic: 'IC', simulatorStatus: 'supported' },
  { id: 'exp-45', number: 45, level: 3, title: '8-LED Binary Counter', topic: 'IC', simulatorStatus: 'supported' },
  // Level 4 (46-60)
  { id: 'exp-46', number: 46, level: 4, title: 'DC Motor Direction (L298N)', topic: 'Motor', simulatorStatus: 'supported' },
  { id: 'exp-47', number: 47, level: 4, title: 'DC Motor Speed (PWM)', topic: 'Motor', simulatorStatus: 'supported' },
  { id: 'exp-48', number: 48, level: 4, title: 'Stepper Motor Steps', topic: 'Stepper', simulatorStatus: 'supported' },
  { id: 'exp-49', number: 49, level: 4, title: 'Stepper Position Control', topic: 'Stepper', simulatorStatus: 'supported' },
  { id: 'exp-50', number: 50, level: 4, title: 'Low-Voltage Relay Switch', topic: 'Relay', simulatorStatus: 'supported' },
  { id: 'exp-51', number: 51, level: 4, title: 'Relay Motor Control (5V)', topic: 'Relay', simulatorStatus: 'supported' },
  { id: 'exp-52', number: 52, level: 4, title: 'RTC Time Clock (DS3231)', topic: 'RTC', simulatorStatus: 'supported' },
  { id: 'exp-53', number: 53, level: 4, title: 'Scheduled Alarm Clock', topic: 'RTC', simulatorStatus: 'supported' },
  { id: 'exp-54', number: 54, level: 4, title: 'SD Card Data Logger', topic: 'SD Card', simulatorStatus: 'supported' },
  { id: 'exp-55', number: 55, level: 4, title: 'CSV Sensor Logging', topic: 'SD Card', simulatorStatus: 'supported' },
  { id: 'exp-56', number: 56, level: 4, title: 'I2C Bus Scanner', topic: 'I2C', simulatorStatus: 'supported' },
  { id: 'exp-57', number: 57, level: 4, title: 'Dual I2C Devices (LCD + OLED)', topic: 'I2C', simulatorStatus: 'supported' },
  { id: 'exp-58', number: 58, level: 4, title: 'SPI Basics Loopback', topic: 'SPI', simulatorStatus: 'supported' },
  { id: 'exp-59', number: 59, level: 4, title: 'Hardware Interrupt Button', topic: 'Interrupts', simulatorStatus: 'supported' },
  { id: 'exp-60', number: 60, level: 4, title: 'Interrupt RPM Counter', topic: 'Interrupts', simulatorStatus: 'supported' },
];

export const LEVEL_PROJECTS: LevelProjectItem[] = [
  { id: 'proj-l1-traffic', level: 1, title: 'Traffic Signal', requirements: ['Red, Yellow, Green LEDs with resistors', 'Timed cycle with Serial logs'], points: 50, simulatorStatus: 'supported' },
  { id: 'proj-l1-doorbell', level: 1, title: 'Doorbell', requirements: ['Push button on D2', 'Buzzer + indicator LED on press'], points: 50, simulatorStatus: 'supported' },
  { id: 'proj-l2-nightlamp', level: 2, title: 'Night Lamp', requirements: ['Light sensor (LDR) input', 'Auto-dimming LED on PWM pin'], points: 50, simulatorStatus: 'supported' },
  { id: 'proj-l2-tempalarm', level: 2, title: 'Temperature Alarm', requirements: ['DHT22 sensor', 'Buzzer + red LED above threshold'], points: 50, simulatorStatus: 'supported' },
  { id: 'proj-l3-parking', level: 3, title: 'Parking Sensor', requirements: ['HC-SR04 ultrasonic sensor', 'Buzzer pitch + LCD distance'], points: 50, simulatorStatus: 'supported' },
  { id: 'proj-l3-dustbin', level: 3, title: 'Smart Dustbin', requirements: ['HC-SR04 proximity trigger', 'Servo lid open/close'], points: 50, simulatorStatus: 'supported' },
  { id: 'proj-l4-blindstick', level: 4, title: 'Smart Blind Stick', requirements: ['HC-SR04 + buzzer + servo + LCD', 'Proximity feedback tiers'], points: 50, simulatorStatus: 'supported' },
  { id: 'proj-l4-home', level: 4, title: 'Home Automation (Low Voltage)', requirements: ['Relay + LED + motor + sensors', 'Safe 5V switching control'], points: 50, simulatorStatus: 'supported' },
];

// All 60 Arduino Uno curriculum experiments & 8 capstone projects now run live in the browser simulator.
// Only optional wireless IoT radio modules outside the Uno curriculum remain visual-only.
export const SIMULATOR_GAPS: SimulatorGapItem[] = [
  { partName: 'ESP32 / GSM / GPS / Bluetooth / RFID', usedIn: 'Optional IoT parts palette', status: 'visual-only', note: 'Available for circuit wiring layouts; live Wi-Fi, cellular, GPS, Bluetooth, and RF card radio emulation are outside the browser Uno simulator.' },
];

export const TOTAL_EXPERIMENTS_COUNT = 60;
export const TOTAL_PROJECTS_COUNT = 8;

export function generateLevelCertificateId(uid: string, level: 1 | 2 | 3 | 4 | 'ALL'): string {
  const seed = `${uid}:${level}:EL360`;
  const hashA = Array.from(seed).reduce((acc, ch) => ((acc * 31 + ch.charCodeAt(0)) >>> 0), 7);
  const hashB = Array.from(seed).reduce((acc, ch) => ((acc * 131 + ch.charCodeAt(0)) >>> 0), 19);
  const partA = hashA.toString(36).toUpperCase().padStart(4, '0').slice(-4);
  const partB = hashB.toString(36).toUpperCase().padStart(4, '0').slice(-4);
  const tag = level === 'ALL' ? 'ALL' : `L${level}`;
  return `EL360-${tag}-${partA}-${partB}`;
}

export function generateCertificateId(uid: string): string {
  return generateLevelCertificateId(uid, 'ALL');
}
