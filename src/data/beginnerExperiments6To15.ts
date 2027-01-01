import type { FullExperimentLesson } from '../types/learning';

export const BEGINNER_EXPERIMENTS_6_TO_15: FullExperimentLesson[] = [
  // EXP 6: Active Buzzer Beep
  {
    id: 'exp-6',
    number: 6,
    level: 1,
    title: 'Active Buzzer Beep',
    juniorTitle: 'Make a Beeping Sound!',
    summary: 'Drive a piezo buzzer from Arduino pin D8 to create repeating beep alerts.',
    points: 10,
    aim: 'Connect a buzzer between Arduino pin D8 and GND and program it to sound a clear beep for 0.5 seconds, then stay silent for 0.5 seconds in a continuous loop.',
    juniorAim: 'Connect a buzzer to your Arduino and make it play Beep... quiet... Beep... quiet!',
    fullInstructions: [
      'Read what the Arduino Uno and piezo buzzer are used for in Step 2.',
      'Study the reference diagram in Step 3: buzzer (+) connects to D8, and (−) connects to GND.',
      'In Step 4 (Build It), wire the buzzer yourself and click Check My Wiring until it says the circuit connection is correct.',
      'Review the code in Step 5 (or read the block guide first in Junior mode) and notice how HIGH/LOW or tone()/noTone() controls the sound.',
      'Run the experiment in Step 6, unmute audio if you want to hear the beep, and complete all tasks before taking the final quiz.',
    ],
    juniorFullInstructions: [
      'Look at the Arduino and Buzzer pictures in Step 2.',
      'Copy the red and black wires in Step 4 and tap Check My Wiring.',
      'Read the block guide in Step 5, then add Buzzer BEEP ON, Wait, and Buzzer OFF blocks.',
      'Tap Run in Step 6 to hear your buzzer beep!',
      'Finish all tasks, then pass the quiz to unlock Experiment 7.',
    ],
    whatYouLearn: [
      'How digital outputs can drive sound modules as well as LEDs',
      'Why buzzer polarity (+ and −) matters on real piezo modules',
      'How delay() shapes beep duration and silence gaps',
    ],
    juniorWhatYouLearn: [
      'How to connect a buzzer safely',
      'How the Arduino turns sound ON and OFF',
      'How Wait blocks change how fast it beeps',
    ],
    adultHelperNote:
      'Let learners toggle the speaker mute icon in Step 6 if you are in a quiet classroom. On a real Arduino, buzzers can be loud — taping paper loosely over the hole softens the beep!',
    components: [
      {
        partType: 'arduino-uno',
        name: 'Arduino Uno',
        juniorName: 'Arduino Brain Board',
        purpose: 'Sends timed ON/OFF electrical signals on pin D8 to trigger the buzzer.',
        juniorPurpose: 'Tells your buzzer when to beep and when to be quiet.',
        pins: [
          { name: '8 (D8)', role: 'Digital output pin connected to buzzer (+).' },
          { name: 'GND', role: '0 V ground return connected to buzzer (−).' },
        ],
      },
      {
        partType: 'buzzer',
        name: 'Piezo Buzzer',
        juniorName: 'Beep Buzzer',
        purpose: 'Converts electrical voltage or square-wave pulses into an audible beep sound.',
        juniorPurpose: 'A tiny speaker that makes a beep sound when power goes through it!',
        pins: [
          { name: 'POS (+)', role: 'Positive pin connected to Arduino D8.' },
          { name: 'NEG (−)', role: 'Negative pin connected to Arduino GND.' },
        ],
      },
    ],
    wireSteps: [
      { id: 'e6w1', from: 'UNO1 · D8', to: 'BZ1 · POS (+)', color: '#dc2626', colorName: 'Red', why: 'Carries the ON/OFF alert signal from pin 8 to the buzzer positive terminal.', juniorWhy: 'Sends power from pin 8 to the plus (+) leg of the buzzer.' },
      { id: 'e6w2', from: 'BZ1 · NEG (−)', to: 'UNO1 · GND', color: '#1e293b', colorName: 'Black', why: 'Completes the electrical path back to ground.', juniorWhy: 'Takes electricity back home to GND so the buzzer can beep.' },
    ],
    wiringCheck: {
      requiredPartCounts: { 'arduino-uno': 1, buzzer: 1 },
      connections: [
        { label: 'Pin D8 connects to buzzer POS (+)', juniorLabel: 'Pin 8 connects to buzzer (+)', fromType: 'arduino-uno', fromPin: 'D8', toType: 'buzzer', toPin: 'POS' },
        { label: 'Buzzer NEG (−) connects to Arduino GND', juniorLabel: 'Buzzer (−) connects to GND', fromType: 'buzzer', fromPin: 'NEG', toType: 'arduino-uno', toPin: 'GND1' },
      ],
      mustPassElectricalChecks: true,
    },
    starterParts: () => [
      { id: 'exp6_uno', type: 'arduino-uno', x: 70, y: 185, label: 'UNO1' },
      { id: 'exp6_bz1', type: 'buzzer', x: 400, y: 75, label: 'BZ1' },
    ],
    solutionCircuit: () => ({
      parts: [
        { id: 'exp6_uno', type: 'arduino-uno', x: 70, y: 185, label: 'UNO1' },
        { id: 'exp6_bz1', type: 'buzzer', x: 400, y: 75, label: 'BZ1' },
      ],
      wires: [
        { id: 'exp6_w1', fromPartId: 'exp6_uno', fromPin: 'D8', toPartId: 'exp6_bz1', toPin: 'POS', color: '#dc2626' },
        { id: 'exp6_w2', fromPartId: 'exp6_bz1', fromPin: 'NEG', toPartId: 'exp6_uno', toPin: 'GND_TOP', color: '#1e293b' },
      ],
    }),
    code: `// Experiment 6: Active Buzzer Beep
const int BUZZER_PIN = 8;

void setup() {
  pinMode(BUZZER_PIN, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  digitalWrite(BUZZER_PIN, HIGH);
  Serial.println("BEEP!");
  delay(500);
  digitalWrite(BUZZER_PIN, LOW);
  Serial.println("Quiet");
  delay(500);
}`,
    codeLines: [
      { line: 'const int BUZZER_PIN = 8;', explain: 'Assigns a readable name to digital pin 8.', juniorExplain: 'Names pin 8 so we remember where the buzzer is.' },
      { line: 'pinMode(BUZZER_PIN, OUTPUT);', explain: 'Configures pin 8 to send voltage out.', juniorExplain: 'Gets pin 8 ready to send power to the buzzer.' },
      { line: 'digitalWrite(BUZZER_PIN, HIGH);', explain: 'Turns the buzzer ON (5 V).', juniorExplain: 'Makes the buzzer BEEP!' },
      { line: 'digitalWrite(BUZZER_PIN, LOW);', explain: 'Turns the buzzer OFF (0 V).', juniorExplain: 'Makes the buzzer quiet.' },
    ],
    defaultBlocks: [
      { id: 'e6b1', kind: 'buzzer-on', pin: 8 },
      { id: 'e6b2', kind: 'wait', ms: 500 },
      { id: 'e6b3', kind: 'buzzer-off', pin: 8 },
      { id: 'e6b4', kind: 'wait', ms: 500 },
    ],
    allowedBlockKinds: ['buzzer-on', 'buzzer-off', 'wait'],
    blockPins: [{ label: 'Buzzer (Pin 8)', pin: 8 }],
    runExpectation: 'The buzzer sounds for 0.5 s and pauses for 0.5 s repeatedly, while Serial Monitor alternates "BEEP!" and "Quiet".',
    juniorRunExpectation: 'Your buzzer goes Beep... quiet... Beep... quiet! The screen shows "BEEP!" and "Quiet".',
    runWhy: 'Pin 8 switches between 5 V (HIGH) and 0 V (LOW), turning the piezo buzzer ON and OFF in time with delay(500).',
    juniorRunWhy: 'Power turns ON for half a second to beep, then OFF for half a second to rest!',
    tasks: [
      {
        id: 't1',
        title: 'Fast alarm beep',
        changePrompt: 'Change both delay(500) lines to delay(200) and press Run.',
        juniorChangePrompt: 'Change both Wait blocks to 200 ms and press Run!',
        predictQuestion: 'How does the buzzer sound now?',
        predictOptions: ['It beeps much faster like an alarm', 'It stops beeping', 'It sounds deeper'],
        correctPredictionIndex: 0,
        explanation: 'Shorter delays switch the buzzer ON and OFF more times per second.',
        points: 5,
      },
      {
        id: 't2',
        title: 'Short ping, long pause',
        changePrompt: 'Use delay(200) after HIGH and delay(1500) after LOW.',
        juniorChangePrompt: 'Set the first Wait block to 200 ms and the second Wait block to 1.5 seconds.',
        predictQuestion: 'What pattern will you hear?',
        predictOptions: ['Continuous loud beep', 'Quick chirp followed by a long quiet pause', 'Two chirps in a row'],
        correctPredictionIndex: 1,
        explanation: 'The first wait controls beep length (0.2 s) and the second controls silence (1.5 s).',
        points: 5,
      },
      {
        id: 't3',
        title: 'Compare with an LED',
        changePrompt: 'Look at the two code lines that turn the buzzer ON and OFF.',
        juniorChangePrompt: 'Compare the blocks in this lesson with Experiment 2 (Blink LED).',
        predictQuestion: 'Which Arduino commands control both LEDs and active buzzers?',
        predictOptions: ['pinMode() and digitalWrite()', 'analogRead() only', 'Servo.attach()'],
        correctPredictionIndex: 0,
        explanation: 'Both LEDs and active buzzers are simple digital outputs controlled with pinMode() and digitalWrite().',
        points: 5,
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Which buzzer pin connects to Arduino GND?',
        juniorQuestion: 'Which side of the buzzer connects to GND?',
        options: ['POS (+)', 'NEG (−)', 'Either side always'],
        correctIndex: 1,
        why: 'On a polarized buzzer, NEG (−) connects to GND and POS (+) connects to the signal pin.',
      },
      {
        id: 'q2',
        question: 'What does digitalWrite(8, LOW) do to the buzzer?',
        juniorQuestion: 'What happens when the Buzzer OFF block runs?',
        options: ['Makes it silent (0 V)', 'Makes it louder', 'Changes its pitch'],
        correctIndex: 0,
        why: 'LOW outputs 0 V, turning the buzzer completely OFF.',
      },
      {
        id: 'q3',
        question: 'To beep once every 2 seconds, what should the pause delay after OFF be?',
        juniorQuestion: 'Which Wait block makes a 2-second quiet pause?',
        options: ['200 ms', '500 ms', '2000 ms'],
        correctIndex: 2,
        why: '2 seconds equals 2000 milliseconds (2 × 1000 ms).',
      },
    ],
  },

  // EXP 7: Button + Buzzer Doorbell
  {
    id: 'exp-7',
    number: 7,
    level: 1,
    title: 'Button + Buzzer Doorbell',
    juniorTitle: 'Make a Real Doorbell!',
    summary: 'Ring a buzzer and light an indicator LED whenever a push button is pressed.',
    points: 10,
    aim: 'Combine an input (push button on D2 with INPUT_PULLUP) with two outputs (LED on D13 through a 220 Ω resistor, and buzzer on D8) so pressing the button rings the doorbell and lights the LED.',
    juniorAim: 'Push the red button to ring a buzzer AND turn on a glowing light at the same time!',
    fullInstructions: [
      'Review how the button, LED, resistor, and buzzer work together in Step 2.',
      'Check every wire in Step 3: button on D2–GND, LED+resistor on D13–GND, buzzer on D8–GND.',
      'Wire the entire doorbell in Step 4 and pass Check My Wiring before continuing.',
      'Study the if/else code in Step 5 (or read the Junior block guide first).',
      'Press and hold BTN1 in Step 6 to ring your doorbell, finish all tasks, and ace the quiz.',
    ],
    juniorFullInstructions: [
      'Check each part picture in Step 2.',
      'Wire the button, buzzer, resistor, and LED in Step 4 and tap Check My Wiring.',
      'Read the block guide in Step 5, then use the If button pressed block.',
      'Press Run in Step 6 and click the red button to ring your doorbell!',
      'Complete all tasks and pass the quiz.',
    ],
    whatYouLearn: [
      'Driving two outputs together from one button input',
      'Using tone(pin, frequency) and noTone(pin) for cleaner alert notes',
      'Structuring responsive INPUT_PULLUP checks inside loop()',
    ],
    juniorWhatYouLearn: [
      'How one button can control both light and sound',
      'How a real home doorbell works inside',
      'How to stop sound cleanly when you let go',
    ],
    adultHelperNote:
      'Explain that real doorbells use a switch just like this button — holding it completes the loop and triggers sound and light together!',
    components: [
      { partType: 'arduino-uno', name: 'Arduino Uno', juniorName: 'Arduino Brain Board', purpose: 'Reads the button on D2 and triggers D13 (LED) and D8 (buzzer).', juniorPurpose: 'Listens for the doorbell button and rings the chime!', pins: [{ name: 'D2', role: 'Button input (INPUT_PULLUP).' }, { name: 'D8', role: 'Buzzer output.' }, { name: 'D13', role: 'Indicator LED output.' }, { name: 'GND', role: 'Shared ground.' }] },
      { partType: 'button', name: 'Push Button', juniorName: 'Doorbell Button', purpose: 'Acts as the doorbell switch; connects D2 to GND while held.', juniorPurpose: 'The button visitors press to ring the bell!', pins: [{ name: '1a/1b', role: 'Connects to D2.' }, { name: '2a/2b', role: 'Connects to GND.' }] },
      { partType: 'buzzer', name: 'Piezo Buzzer', juniorName: 'Doorbell Chime', purpose: 'Produces an 880 Hz chime when pressed.', juniorPurpose: 'Makes the ringing sound!', pins: [{ name: 'POS (+)', role: 'To D8.' }, { name: 'NEG (−)', role: 'To GND.' }] },
      { partType: 'resistor', name: 'Resistor (220 Ω)', juniorName: 'Helper Resistor', purpose: 'Protects the indicator LED from too much current.', juniorPurpose: 'Keeps the glowing lamp safe.', pins: [{ name: 'Pin 1', role: 'To D13.' }, { name: 'Pin 2', role: 'To LED A (+).' }] },
      { partType: 'led', name: 'LED', juniorName: 'Doorbell Light', purpose: 'Visual alert that glows while the bell rings.', juniorPurpose: 'Lights up while the doorbell rings!', pins: [{ name: 'A (+)', role: 'From resistor.' }, { name: 'K (−)', role: 'To GND.' }] },
    ],
    wireSteps: [
      { id: 'e7w1', from: 'UNO1 · D13', to: 'R1 · 1 → LED1 A (+)', color: '#dc2626', colorName: 'Red', why: 'Powers the indicator LED safely.', juniorWhy: 'Sends safe power to the light.' },
      { id: 'e7w2', from: 'LED1 · K (−)', to: 'UNO1 · GND', color: '#1e293b', colorName: 'Black', why: 'LED return path to ground.', juniorWhy: 'Connects the light (−) back to GND.' },
      { id: 'e7w3', from: 'UNO1 · D8', to: 'BZ1 · POS (+)', color: '#d97706', colorName: 'Amber', why: 'Sends the doorbell tone to the buzzer.', juniorWhy: 'Sends the ring sound to the buzzer.' },
      { id: 'e7w4', from: 'BZ1 · NEG (−)', to: 'UNO1 · GND', color: '#1e293b', colorName: 'Black', why: 'Buzzer return path to ground.', juniorWhy: 'Connects buzzer (−) back to GND.' },
      { id: 'e7w5', from: 'UNO1 · D2', to: 'BTN1 · 1a', color: '#0284c7', colorName: 'Blue', why: 'Reads the button press.', juniorWhy: 'Listens for button pushes on pin 2.' },
      { id: 'e7w6', from: 'BTN1 · 2b', to: 'UNO1 · GND', color: '#1e293b', colorName: 'Black', why: 'Pulls D2 LOW when pressed.', juniorWhy: 'Connects the other button leg to GND.' },
    ],
    wiringCheck: {
      requiredPartCounts: { 'arduino-uno': 1, button: 1, buzzer: 1, resistor: 1, led: 1 },
      connections: [
        { label: 'Pin D13 reaches LED A (+) through a resistor', juniorLabel: 'Pin 13 connects to light (+) through resistor', fromType: 'arduino-uno', fromPin: 'D13', toType: 'led', toPin: 'A', allowViaResistor: true },
        { label: 'LED K (−) returns to Arduino GND', juniorLabel: 'Light (−) connects to GND', fromType: 'led', fromPin: 'K', toType: 'arduino-uno', toPin: 'GND1' },
        { label: 'Pin D8 connects to buzzer POS (+)', juniorLabel: 'Pin 8 connects to buzzer (+)', fromType: 'arduino-uno', fromPin: 'D8', toType: 'buzzer', toPin: 'POS' },
        { label: 'Buzzer NEG (−) connects to GND', juniorLabel: 'Buzzer (−) connects to GND', fromType: 'buzzer', fromPin: 'NEG', toType: 'arduino-uno', toPin: 'GND1' },
        { label: 'Pin D2 connects to button side 1', juniorLabel: 'Pin 2 connects to button side 1', fromType: 'arduino-uno', fromPin: 'D2', toType: 'button', toPin: '1A' },
        { label: 'Button side 2 connects to GND', juniorLabel: 'Button side 2 connects to GND', fromType: 'button', fromPin: '2B', toType: 'arduino-uno', toPin: 'GND1' },
      ],
      mustPassElectricalChecks: true,
    },
    starterParts: () => [
      { id: 'exp7_uno', type: 'arduino-uno', x: 55, y: 195, label: 'UNO1' },
      { id: 'exp7_r1', type: 'resistor', x: 230, y: 65, label: 'R1', props: { resistanceOhms: 220 } },
      { id: 'exp7_led1', type: 'led', x: 390, y: 45, label: 'LED1', props: { ledColor: 'yellow' } },
      { id: 'exp7_bz1', type: 'buzzer', x: 475, y: 55, label: 'BZ1' },
      { id: 'exp7_btn1', type: 'button', x: 420, y: 215, label: 'BTN1' },
    ],
    solutionCircuit: () => ({
      parts: [
        { id: 'exp7_uno', type: 'arduino-uno', x: 55, y: 195, label: 'UNO1' },
        { id: 'exp7_r1', type: 'resistor', x: 230, y: 65, label: 'R1', props: { resistanceOhms: 220 } },
        { id: 'exp7_led1', type: 'led', x: 390, y: 45, label: 'LED1', props: { ledColor: 'yellow' } },
        { id: 'exp7_bz1', type: 'buzzer', x: 475, y: 55, label: 'BZ1' },
        { id: 'exp7_btn1', type: 'button', x: 420, y: 215, label: 'BTN1' },
      ],
      wires: [
        { id: 'exp7_w1', fromPartId: 'exp7_uno', fromPin: 'D13', toPartId: 'exp7_r1', toPin: '1', color: '#dc2626' },
        { id: 'exp7_w2', fromPartId: 'exp7_r1', fromPin: '2', toPartId: 'exp7_led1', toPin: 'A', color: '#dc2626' },
        { id: 'exp7_w3', fromPartId: 'exp7_led1', fromPin: 'K', toPartId: 'exp7_uno', toPin: 'GND_TOP', color: '#1e293b' },
        { id: 'exp7_w4', fromPartId: 'exp7_uno', fromPin: 'D8', toPartId: 'exp7_bz1', toPin: 'POS', color: '#d97706' },
        { id: 'exp7_w5', fromPartId: 'exp7_bz1', fromPin: 'NEG', toPartId: 'exp7_uno', toPin: 'GND_TOP', color: '#1e293b' },
        { id: 'exp7_w6', fromPartId: 'exp7_uno', fromPin: 'D2', toPartId: 'exp7_btn1', toPin: '1A', color: '#0284c7' },
        { id: 'exp7_w7', fromPartId: 'exp7_btn1', fromPin: '2B', toPartId: 'exp7_uno', toPin: 'GND1', color: '#1e293b' },
      ],
    }),
    code: `// Experiment 7: Button + Buzzer Doorbell
const int BTN_PIN = 2;
const int BUZZER_PIN = 8;
const int LED_PIN = 13;

void setup() {
  pinMode(BTN_PIN, INPUT_PULLUP);
  pinMode(BUZZER_PIN, OUTPUT);
  pinMode(LED_PIN, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  if (digitalRead(BTN_PIN) == LOW) {
    digitalWrite(LED_PIN, HIGH);
    tone(BUZZER_PIN, 880);
    Serial.println("DING!");
  } else {
    digitalWrite(LED_PIN, LOW);
    noTone(BUZZER_PIN);
  }
  delay(60);
}`,
    codeLines: [
      { line: 'if (digitalRead(BTN_PIN) == LOW)', explain: 'Detects when the doorbell button is held down.', juniorExplain: 'Checks if someone is pushing the doorbell!' },
      { line: 'digitalWrite(LED_PIN, HIGH); tone(BUZZER_PIN, 880);', explain: 'Turns on the LED and plays an 880 Hz chime.', juniorExplain: 'Turns the light ON and rings the bell!' },
      { line: 'noTone(BUZZER_PIN);', explain: 'Silences the buzzer immediately when released.', juniorExplain: 'Stops the ring sound when you let go!' },
    ],
    defaultBlocks: [{ id: 'e7b1', kind: 'if-button', pin: 13 }],
    allowedBlockKinds: ['if-button', 'wait'],
    blockPins: [{ label: 'Doorbell LED + Buzzer', pin: 13 }],
    runExpectation: 'When you press or latch BTN1, LED1 lights up and BZ1 plays an 880 Hz chime while Serial Monitor logs "DING!".',
    juniorRunExpectation: 'Push the red button to light up the yellow lamp AND ring the doorbell!',
    runWhy: 'Both outputs sit inside the same if block, so they activate together the instant D2 reads LOW.',
    juniorRunWhy: 'Pressing the button tells the Arduino to turn ON both the light and the chime together!',
    tasks: [
      { id: 't1', title: 'Higher pitch chime', changePrompt: 'Change tone(BUZZER_PIN, 880) to tone(BUZZER_PIN, 1320) and Run.', juniorChangePrompt: 'Think about playing a higher beep note instead of a low beep.', predictQuestion: 'How does increasing frequency from 880 Hz to 1320 Hz change the sound?', predictOptions: ['Higher pitch note', 'Lower pitch note', 'No sound at all'], correctPredictionIndex: 0, explanation: 'Higher frequency (Hz) means faster sound vibrations and a higher pitch.', points: 5 },
      { id: 't2', title: 'Test Toggle Latch', changePrompt: 'Click BTN1 and press Toggle Latch while running.', juniorChangePrompt: 'Click the red button and tap Toggle Latch.', predictQuestion: 'What happens to the LED and buzzer?', predictOptions: ['Both stay ON until you unlatch', 'Only LED stays ON', 'Only buzzer stays ON'], correctPredictionIndex: 0, explanation: 'As long as BTN1 stays latched, D2 stays LOW so both outputs stay active.', points: 5 },
      { id: 't3', title: 'Why call noTone()?', changePrompt: 'Look at the else branch of the doorbell sketch.', juniorChangePrompt: 'Why do we need the "else turn OFF" part?', predictQuestion: 'What happens if you forget noTone() when the button is released?', predictOptions: ['The buzzer keeps ringing forever', 'The LED blinks', 'Nothing changes'], correctPredictionIndex: 0, explanation: 'tone() runs in the background until noTone() tells it to stop.', points: 5 },
    ],
    quiz: [
      { id: 'q1', question: 'What does tone(8, 880) control?', juniorQuestion: 'What does the 880 number control in a buzzer sound?', options: ['Pin 8 playing an 880 Hz note', 'Waiting 880 seconds', 'LED brightness'], correctIndex: 0, why: 'tone(pin, freq) outputs a square wave at freq Hz on the chosen pin.' },
      { id: 'q2', question: 'Why is the LED still paired with a 220 Ω resistor?', juniorQuestion: 'Why does LED1 still need a resistor?', options: ['To limit current and protect the LED', 'To make the buzzer louder', 'To read the button'], correctIndex: 0, why: 'Every LED needs current limiting, even when sharing a circuit with a buzzer.' },
      { id: 'q3', question: 'How do you stop a tone started with tone()?', juniorQuestion: 'Which command silences a buzzer tone?', options: ['noTone(pin)', 'delay(0)', 'Serial.end()'], correctIndex: 0, why: 'noTone(pin) stops the timer waveform generating sound on that pin.' },
    ],
  },

  // EXP 8: Alternating Police Lights
  {
    id: 'exp-8',
    number: 8,
    level: 1,
    title: 'Alternating Police Lights',
    juniorTitle: 'Flashing Red & Blue Lights!',
    summary: 'Alternate a red LED and blue LED rapidly like emergency vehicle flashers.',
    points: 10,
    aim: 'Wire a Red LED on D12 and a Blue LED on D13 (each with a 220 Ω resistor) and alternate them quickly every 180 ms.',
    juniorAim: 'Make a Red light and a Blue light flash back and forth like a toy police car!',
    fullInstructions: [
      'Check Step 2 to review how two separate LEDs share one Arduino board.',
      'Follow Step 3: Red LED on D12 via R1, Blue LED on D13 via R2, both cathodes to GND.',
      'Wire both LEDs in Step 4 and pass Check My Wiring.',
      'Examine how one LED turns ON while the other turns OFF in Step 5.',
      'Run Step 6, try all speed-change tasks, and pass the quiz.',
    ],
    juniorFullInstructions: [
      'Look at the parts in Step 2.',
      'Wire both lights and resistors in Step 4 and pass Check My Wiring.',
      'Read the block guide in Step 5, then check the alternating blocks.',
      'Tap Run in Step 6 to watch Red and Blue take turns flashing!',
      'Finish all tasks and take the quiz.',
    ],
    whatYouLearn: ['Coordinating two opposing outputs', 'Fast visual timing (180 ms)', 'Independent resistors per LED'],
    juniorWhatYouLearn: ['Making two lights take turns fast', 'Turning one ON while turning the other OFF', 'Counting fast blinks'],
    adultHelperNote: 'Ask young learners to count how many times the lights swap in 5 seconds!',
    components: [
      { partType: 'arduino-uno', name: 'Arduino Uno', juniorName: 'Arduino Brain Board', purpose: 'Alternates pin D12 and pin D13 rapidly.', juniorPurpose: 'Switches Red and Blue lights back and forth.', pins: [{ name: 'D12', role: 'Drives Red LED.' }, { name: 'D13', role: 'Drives Blue LED.' }, { name: 'GND', role: 'Shared return.' }] },
      { partType: 'resistor', name: '2× Resistors (220 Ω)', juniorName: '2 Helper Resistors', purpose: 'Protects each LED individually.', juniorPurpose: 'One protects Red and one protects Blue!', pins: [{ name: 'Pin 1', role: 'From D12 or D13.' }, { name: 'Pin 2', role: 'To LED A (+).' }] },
      { partType: 'led', name: 'Red & Blue LEDs', juniorName: 'Red & Blue Lights', purpose: 'Creates the alternating emergency flasher.', juniorPurpose: 'Flashes like a rescue truck!', pins: [{ name: 'A (+)', role: 'From resistor.' }, { name: 'K (−)', role: 'To GND.' }] },
    ],
    wireSteps: [
      { id: 'e8w1', from: 'UNO1 · D12', to: 'R1 → LED1 (Red) A (+)', color: '#dc2626', colorName: 'Red', why: 'Drives Red LED safely.', juniorWhy: 'Powers the Red light.' },
      { id: 'e8w2', from: 'UNO1 · D13', to: 'R2 → LED2 (Blue) A (+)', color: '#0284c7', colorName: 'Blue', why: 'Drives Blue LED safely.', juniorWhy: 'Powers the Blue light.' },
      { id: 'e8w3', from: 'Both LED K (−)', to: 'UNO1 · GND', color: '#1e293b', colorName: 'Black', why: 'Shared ground return.', juniorWhy: 'Takes both lights back to GND.' },
    ],
    wiringCheck: {
      requiredPartCounts: { 'arduino-uno': 1, resistor: 2, led: 2 },
      connections: [
        { label: 'Pin D12 reaches an LED A (+) through a resistor', juniorLabel: 'Pin 12 connects to Red light (+)', fromType: 'arduino-uno', fromPin: 'D12', toType: 'led', toPin: 'A', allowViaResistor: true },
        { label: 'Pin D13 reaches an LED A (+) through a resistor', juniorLabel: 'Pin 13 connects to Blue light (+)', fromType: 'arduino-uno', fromPin: 'D13', toType: 'led', toPin: 'A', allowViaResistor: true },
        { label: 'LED K (−) returns to Arduino GND', juniorLabel: 'Lights (−) connect to GND', fromType: 'led', fromPin: 'K', toType: 'arduino-uno', toPin: 'GND1' },
      ],
      mustPassElectricalChecks: true,
    },
    starterParts: () => [
      { id: 'exp8_uno', type: 'arduino-uno', x: 60, y: 195, label: 'UNO1' },
      { id: 'exp8_r1', type: 'resistor', x: 240, y: 75, label: 'R1', props: { resistanceOhms: 220 } },
      { id: 'exp8_r2', type: 'resistor', x: 240, y: 125, label: 'R2', props: { resistanceOhms: 220 } },
      { id: 'exp8_l1', type: 'led', x: 420, y: 45, label: 'LED1', props: { ledColor: 'red' } },
      { id: 'exp8_l2', type: 'led', x: 500, y: 45, label: 'LED2', props: { ledColor: 'blue' } },
    ],
    solutionCircuit: () => ({
      parts: [
        { id: 'exp8_uno', type: 'arduino-uno', x: 60, y: 195, label: 'UNO1' },
        { id: 'exp8_r1', type: 'resistor', x: 240, y: 75, label: 'R1', props: { resistanceOhms: 220 } },
        { id: 'exp8_r2', type: 'resistor', x: 240, y: 125, label: 'R2', props: { resistanceOhms: 220 } },
        { id: 'exp8_l1', type: 'led', x: 420, y: 45, label: 'LED1', props: { ledColor: 'red' } },
        { id: 'exp8_l2', type: 'led', x: 500, y: 45, label: 'LED2', props: { ledColor: 'blue' } },
      ],
      wires: [
        { id: 'exp8_w1', fromPartId: 'exp8_uno', fromPin: 'D12', toPartId: 'exp8_r1', toPin: '1', color: '#dc2626' },
        { id: 'exp8_w2', fromPartId: 'exp8_r1', fromPin: '2', toPartId: 'exp8_l1', toPin: 'A', color: '#dc2626' },
        { id: 'exp8_w3', fromPartId: 'exp8_uno', fromPin: 'D13', toPartId: 'exp8_r2', toPin: '1', color: '#0284c7' },
        { id: 'exp8_w4', fromPartId: 'exp8_r2', fromPin: '2', toPartId: 'exp8_l2', toPin: 'A', color: '#0284c7' },
        { id: 'exp8_w5', fromPartId: 'exp8_l1', fromPin: 'K', toPartId: 'exp8_uno', toPin: 'GND_TOP', color: '#1e293b' },
        { id: 'exp8_w6', fromPartId: 'exp8_l2', fromPin: 'K', toPartId: 'exp8_uno', toPin: 'GND_TOP', color: '#1e293b' },
      ],
    }),
    code: `// Experiment 8: Alternating Police Lights
const int RED_LED = 12;
const int BLUE_LED = 13;

void setup() {
  pinMode(RED_LED, OUTPUT);
  pinMode(BLUE_LED, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  digitalWrite(RED_LED, HIGH);
  digitalWrite(BLUE_LED, LOW);
  Serial.println("RED");
  delay(180);

  digitalWrite(RED_LED, LOW);
  digitalWrite(BLUE_LED, HIGH);
  Serial.println("BLUE");
  delay(180);
}`,
    codeLines: [
      { line: 'digitalWrite(RED_LED, HIGH); digitalWrite(BLUE_LED, LOW);', explain: 'Turns Red ON while ensuring Blue is OFF.', juniorExplain: 'Red ON, Blue OFF!' },
      { line: 'delay(180);', explain: 'Holds for 180 ms for a crisp emergency flash.', juniorExplain: 'Waits a tiny bit.' },
      { line: 'digitalWrite(RED_LED, LOW); digitalWrite(BLUE_LED, HIGH);', explain: 'Swaps immediately to Blue ON, Red OFF.', juniorExplain: 'Blue ON, Red OFF!' },
    ],
    defaultBlocks: [
      { id: 'e8b1', kind: 'led-on', pin: 12 },
      { id: 'e8b2', kind: 'led-off', pin: 13 },
      { id: 'e8b3', kind: 'wait', ms: 200 },
      { id: 'e8b4', kind: 'led-off', pin: 12 },
      { id: 'e8b5', kind: 'led-on', pin: 13 },
      { id: 'e8b6', kind: 'wait', ms: 200 },
    ],
    allowedBlockKinds: ['led-on', 'led-off', 'wait'],
    blockPins: [{ label: 'Red (Pin 12)', pin: 12 }, { label: 'Blue (Pin 13)', pin: 13 }],
    runExpectation: 'Red and Blue alternate crisply every 180 ms while Serial Monitor logs RED / BLUE.',
    juniorRunExpectation: 'Red and Blue flash back and forth really fast!',
    runWhy: 'Each phase writes opposite states to D12 and D13 before pausing.',
    juniorRunWhy: 'One light turns ON while the other turns OFF, then they trade places!',
    tasks: [
      { id: 't1', title: 'Slow railroad crossing', changePrompt: 'Change both delay(180) lines to delay(600).', juniorChangePrompt: 'Change both Wait blocks to 500 ms.', predictQuestion: 'What happens to the flash speed?', predictOptions: ['Much slower like a railroad crossing', 'Much faster', 'Both turn off'], correctPredictionIndex: 0, explanation: 'Longer delay slows down the alternating rate.', points: 5 },
      { id: 't2', title: 'Both ON briefly', changePrompt: 'Think about setting both pins HIGH in the first phase.', juniorChangePrompt: 'Try setting both Red and Blue to Turn LED ON at the same time!', predictQuestion: 'Will both LEDs shine together?', predictOptions: ['Yes, both pins are independent outputs', 'No, only D13 works', 'Arduino resets'], correctPredictionIndex: 0, explanation: 'Digital pins can be HIGH simultaneously as long as each LED has its own resistor.', points: 5 },
      { id: 't3', title: 'Double-flash Red', changePrompt: 'Think about adding a second quick Red flash before Blue.', juniorChangePrompt: 'Add extra Red ON, Wait, Red OFF blocks before Blue ON.', predictQuestion: 'What controls the pattern shape?', predictOptions: ['The order of ON/OFF and delay commands', 'Wire color', 'LED size'], correctPredictionIndex: 0, explanation: 'Arduino executes instructions in exact top-to-bottom order.', points: 5 },
    ],
    quiz: [
      { id: 'q1', question: 'To alternate two LEDs, when RED is HIGH what should BLUE be?', juniorQuestion: 'When Red is ON, what should Blue be?', options: ['LOW (OFF)', 'HIGH (ON)', 'Floating'], correctIndex: 0, why: 'Alternating means only one LED is ON while the other is OFF.' },
      { id: 'q2', question: 'How many resistors are recommended for 2 LEDs?', juniorQuestion: 'How many helper resistors do 2 lights need?', options: ['2 (one per LED)', '0', '10'], correctIndex: 0, why: 'Using one resistor per LED protects both evenly.' },
      { id: 'q3', question: 'Which delay flashes faster?', juniorQuestion: 'Which Wait makes the lights flash faster?', options: ['150 ms', '500 ms', '1000 ms'], correctIndex: 0, why: '150 ms is the shortest pause, producing the fastest flash.' },
    ],
  },

  // EXP 9: LED Chaser (4 LEDs)
  {
    id: 'exp-9',
    number: 9,
    level: 1,
    title: 'LED Chaser (4 LEDs)',
    juniorTitle: 'Running Light Wave!',
    summary: 'Light four LEDs in sequence (D8 → D9 → D10 → D11) to create a running chaser effect.',
    points: 10,
    aim: 'Wire 4 LEDs across pins D8, D9, D10, and D11 with individual 220 Ω resistors and turn them ON one by one in a clean looping chase.',
    juniorAim: 'Make 4 lights chase each other from left to right!',
    fullInstructions: [
      'Check Step 2 to see why all 4 LEDs share GND while using 4 pins.',
      'Study Step 3: D8→LED1, D9→LED2, D10→LED3, D11→LED4 (each through its own resistor).',
      'Wire all 4 LEDs in Step 4 and verify Check My Wiring passes.',
      'See how a for-loop avoids repeating the same lines in Step 5.',
      'Run Step 6 to watch the light wave chase across the row!',
    ],
    juniorFullInstructions: [
      'Check Step 2 to count the 4 lights and 4 resistors.',
      'Wire all 4 lights in Step 4 and tap Check My Wiring.',
      'Read the block guide in Step 5.',
      'Tap Run in Step 6 to watch the light race across!',
      'Finish all tasks and take the quiz.',
    ],
    whatYouLearn: ['Wiring a 4-LED array cleanly', 'Using arrays and for-loops in Arduino C++', 'Creating directional motion with timing'],
    juniorWhatYouLearn: ['Connecting 4 lights in a row', 'Turning lights on one after another', 'Making a chasing wave!'],
    adultHelperNote: 'Ask learners what order the lights should turn on if they want the wave to go from right to left instead!',
    components: [
      { partType: 'arduino-uno', name: 'Arduino Uno', juniorName: 'Arduino Brain Board', purpose: 'Steps through pins D8, D9, D10, and D11 in sequence.', juniorPurpose: 'Sends a wave of light across 4 pins!', pins: [{ name: 'D8–D11', role: '4 output pins.' }, { name: 'GND', role: 'Shared return.' }] },
      { partType: 'resistor', name: '4× Resistors (220 Ω)', juniorName: '4 Helper Resistors', purpose: 'Protects every LED in the chaser row.', juniorPurpose: 'One helper resistor for each light.', pins: [{ name: 'Pin 1', role: 'From D8..D11.' }, { name: 'Pin 2', role: 'To LED A (+).' }] },
      { partType: 'led', name: '4× LEDs', juniorName: '4 Row Lights', purpose: 'Lights up sequentially to show motion.', juniorPurpose: 'Shines one by one like a race!', pins: [{ name: 'A (+)', role: 'From resistor.' }, { name: 'K (−)', role: 'To GND.' }] },
    ],
    wireSteps: [
      { id: 'e9w1', from: 'UNO1 · D8', to: 'R1 → LED1 A (+)', color: '#dc2626', colorName: 'Red', why: 'First LED in the wave.', juniorWhy: 'Light 1.' },
      { id: 'e9w2', from: 'UNO1 · D9', to: 'R2 → LED2 A (+)', color: '#d97706', colorName: 'Amber', why: 'Second LED in the wave.', juniorWhy: 'Light 2.' },
      { id: 'e9w3', from: 'UNO1 · D10', to: 'R3 → LED3 A (+)', color: '#16a34a', colorName: 'Green', why: 'Third LED in the wave.', juniorWhy: 'Light 3.' },
      { id: 'e9w4', from: 'UNO1 · D11', to: 'R4 → LED4 A (+)', color: '#0284c7', colorName: 'Blue', why: 'Fourth LED in the wave.', juniorWhy: 'Light 4.' },
      { id: 'e9w5', from: 'All LED K (−)', to: 'UNO1 · GND', color: '#1e293b', colorName: 'Black', why: 'Shared GND return.', juniorWhy: 'All minus legs go to GND.' },
    ],
    wiringCheck: {
      requiredPartCounts: { 'arduino-uno': 1, resistor: 4, led: 4 },
      connections: [
        { label: 'Pin D8 reaches an LED A (+) via resistor', juniorLabel: 'Pin 8 connects to Light 1', fromType: 'arduino-uno', fromPin: 'D8', toType: 'led', toPin: 'A', allowViaResistor: true },
        { label: 'Pin D9 reaches an LED A (+) via resistor', juniorLabel: 'Pin 9 connects to Light 2', fromType: 'arduino-uno', fromPin: 'D9', toType: 'led', toPin: 'A', allowViaResistor: true },
        { label: 'Pin D10 reaches an LED A (+) via resistor', juniorLabel: 'Pin 10 connects to Light 3', fromType: 'arduino-uno', fromPin: 'D10', toType: 'led', toPin: 'A', allowViaResistor: true },
        { label: 'Pin D11 reaches an LED A (+) via resistor', juniorLabel: 'Pin 11 connects to Light 4', fromType: 'arduino-uno', fromPin: 'D11', toType: 'led', toPin: 'A', allowViaResistor: true },
        { label: 'LED K (−) returns to Arduino GND', juniorLabel: 'Lights (−) connect to GND', fromType: 'led', fromPin: 'K', toType: 'arduino-uno', toPin: 'GND1' },
      ],
      mustPassElectricalChecks: true,
    },
    starterParts: () => [
      { id: 'exp9_uno', type: 'arduino-uno', x: 50, y: 205, label: 'UNO1' },
      { id: 'exp9_r1', type: 'resistor', x: 200, y: 95, label: 'R1', props: { resistanceOhms: 220 } },
      { id: 'exp9_r2', type: 'resistor', x: 200, y: 135, label: 'R2', props: { resistanceOhms: 220 } },
      { id: 'exp9_r3', type: 'resistor', x: 320, y: 95, label: 'R3', props: { resistanceOhms: 220 } },
      { id: 'exp9_r4', type: 'resistor', x: 320, y: 135, label: 'R4', props: { resistanceOhms: 220 } },
      { id: 'exp9_l1', type: 'led', x: 430, y: 25, label: 'LED1', props: { ledColor: 'red' } },
      { id: 'exp9_l2', type: 'led', x: 490, y: 25, label: 'LED2', props: { ledColor: 'yellow' } },
      { id: 'exp9_l3', type: 'led', x: 550, y: 25, label: 'LED3', props: { ledColor: 'green' } },
      { id: 'exp9_l4', type: 'led', x: 610, y: 25, label: 'LED4', props: { ledColor: 'blue' } },
    ],
    solutionCircuit: () => ({
      parts: [
        { id: 'exp9_uno', type: 'arduino-uno', x: 50, y: 205, label: 'UNO1' },
        { id: 'exp9_r1', type: 'resistor', x: 200, y: 95, label: 'R1', props: { resistanceOhms: 220 } },
        { id: 'exp9_r2', type: 'resistor', x: 200, y: 135, label: 'R2', props: { resistanceOhms: 220 } },
        { id: 'exp9_r3', type: 'resistor', x: 320, y: 95, label: 'R3', props: { resistanceOhms: 220 } },
        { id: 'exp9_r4', type: 'resistor', x: 320, y: 135, label: 'R4', props: { resistanceOhms: 220 } },
        { id: 'exp9_l1', type: 'led', x: 430, y: 25, label: 'LED1', props: { ledColor: 'red' } },
        { id: 'exp9_l2', type: 'led', x: 490, y: 25, label: 'LED2', props: { ledColor: 'yellow' } },
        { id: 'exp9_l3', type: 'led', x: 550, y: 25, label: 'LED3', props: { ledColor: 'green' } },
        { id: 'exp9_l4', type: 'led', x: 610, y: 25, label: 'LED4', props: { ledColor: 'blue' } },
      ],
      wires: [
        { id: 'exp9_w1', fromPartId: 'exp9_uno', fromPin: 'D8', toPartId: 'exp9_r1', toPin: '1', color: '#dc2626' },
        { id: 'exp9_w2', fromPartId: 'exp9_r1', fromPin: '2', toPartId: 'exp9_l1', toPin: 'A', color: '#dc2626' },
        { id: 'exp9_w3', fromPartId: 'exp9_uno', fromPin: 'D9', toPartId: 'exp9_r2', toPin: '1', color: '#d97706' },
        { id: 'exp9_w4', fromPartId: 'exp9_r2', fromPin: '2', toPartId: 'exp9_l2', toPin: 'A', color: '#d97706' },
        { id: 'exp9_w5', fromPartId: 'exp9_uno', fromPin: 'D10', toPartId: 'exp9_r3', toPin: '1', color: '#16a34a' },
        { id: 'exp9_w6', fromPartId: 'exp9_r3', fromPin: '2', toPartId: 'exp9_l3', toPin: 'A', color: '#16a34a' },
        { id: 'exp9_w7', fromPartId: 'exp9_uno', fromPin: 'D11', toPartId: 'exp9_r4', toPin: '1', color: '#0284c7' },
        { id: 'exp9_w8', fromPartId: 'exp9_r4', fromPin: '2', toPartId: 'exp9_l4', toPin: 'A', color: '#0284c7' },
        { id: 'exp9_w9', fromPartId: 'exp9_l1', fromPin: 'K', toPartId: 'exp9_uno', toPin: 'GND_TOP', color: '#1e293b' },
        { id: 'exp9_w10', fromPartId: 'exp9_l2', fromPin: 'K', toPartId: 'exp9_uno', toPin: 'GND_TOP', color: '#1e293b' },
        { id: 'exp9_w11', fromPartId: 'exp9_l3', fromPin: 'K', toPartId: 'exp9_uno', toPin: 'GND_TOP', color: '#1e293b' },
        { id: 'exp9_w12', fromPartId: 'exp9_l4', fromPin: 'K', toPartId: 'exp9_uno', toPin: 'GND_TOP', color: '#1e293b' },
      ],
    }),
    code: `// Experiment 9: LED Chaser (4 LEDs)
void setup() {
  for (int p = 8; p <= 11; p++) {
    pinMode(p, OUTPUT);
  }
  Serial.begin(9600);
}

void loop() {
  for (int p = 8; p <= 11; p++) {
    digitalWrite(p, HIGH);
    Serial.print("Pin "); Serial.println(p);
    delay(200);
    digitalWrite(p, LOW);
  }
}`,
    codeLines: [
      { line: 'for (int p = 8; p <= 11; p++)', explain: 'Repeats the body for pins 8, 9, 10, and 11 automatically.', juniorExplain: 'Visits lights 8, 9, 10, and 11 one by one!' },
      { line: 'digitalWrite(p, HIGH); delay(200); digitalWrite(p, LOW);', explain: 'Pulses each LED ON for 200 ms before moving to the next.', juniorExplain: 'Lights each lamp briefly, turns it off, and jumps to the next.' },
    ],
    defaultBlocks: [
      { id: 'e9b1', kind: 'led-on', pin: 8 }, { id: 'e9b2', kind: 'wait', ms: 200 }, { id: 'e9b3', kind: 'led-off', pin: 8 },
      { id: 'e9b4', kind: 'led-on', pin: 9 }, { id: 'e9b5', kind: 'wait', ms: 200 }, { id: 'e9b6', kind: 'led-off', pin: 9 },
      { id: 'e9b7', kind: 'led-on', pin: 10 }, { id: 'e9b8', kind: 'wait', ms: 200 }, { id: 'e9b9', kind: 'led-off', pin: 10 },
      { id: 'e9b10', kind: 'led-on', pin: 11 }, { id: 'e9b11', kind: 'wait', ms: 200 }, { id: 'e9b12', kind: 'led-off', pin: 11 },
    ],
    allowedBlockKinds: ['led-on', 'led-off', 'wait'],
    blockPins: [{ label: 'LED1 (Pin 8)', pin: 8 }, { label: 'LED2 (Pin 9)', pin: 9 }, { label: 'LED3 (Pin 10)', pin: 10 }, { label: 'LED4 (Pin 11)', pin: 11 }],
    runExpectation: 'LED1 → LED2 → LED3 → LED4 light up sequentially in a smooth chasing wave.',
    juniorRunExpectation: 'Light 1, then 2, then 3, then 4 chase each other over and over!',
    runWhy: 'The for-loop increments p from 8 to 11, turning each pin ON for 200 ms then OFF.',
    juniorRunWhy: 'Each block turns the next light ON and the old one OFF!',
    tasks: [
      { id: 't1', title: 'Reverse the chase', changePrompt: 'Change the loop in loop() to count down from 11 to 8.', juniorChangePrompt: 'Swap your blocks so Pin 11 lights first, then 10, 9, and 8.', predictQuestion: 'Which way does the wave move?', predictOptions: ['Right to left (LED4 → LED1)', 'Left to right', 'All stay ON'], correctPredictionIndex: 0, explanation: 'Counting down visits pins in reverse order: 11, 10, 9, 8.', points: 5 },
      { id: 't2', title: 'Fast wave', changePrompt: 'Change delay(200) to delay(100) and Run.', juniorChangePrompt: 'Change Wait blocks to 150 ms.', predictQuestion: 'How fast is the running light now?', predictOptions: ['Much faster', 'Slower', 'Stops moving'], correctPredictionIndex: 0, explanation: 'Halving the delay doubles the chase speed.', points: 5 },
      { id: 't3', title: 'Leave a glowing trail', changePrompt: 'Think about keeping each LED ON until the end of the loop.', juniorChangePrompt: 'Remove the Turn LED OFF blocks until all 4 are lit!', predictQuestion: 'What pattern do you get?', predictOptions: ['A growing progress bar', 'Nothing lights up', 'Only LED1 blinks'], correctPredictionIndex: 0, explanation: 'Not turning earlier pins LOW fills the bar up step by step.', points: 5 },
    ],
    quiz: [
      { id: 'q1', question: 'What does a for-loop save you from writing?', juniorQuestion: 'Why is a loop helpful when controlling 4 lights?', options: ['Repeating the same lines four times', 'Using resistors', 'Connecting GND'], correctIndex: 0, why: 'Loops execute the same instructions cleanly for multiple pins.' },
      { id: 'q2', question: 'How many total LEDs light up if you turn pin p LOW before advancing?', juniorQuestion: 'When the old light turns OFF before the next turns ON, how many glow at once?', options: ['1 at a time', 'All 4 at once', '0'], correctIndex: 0, why: 'Only the active pin in the current loop step is HIGH.' },
      { id: 'q3', question: 'Can all 4 LED cathodes share GND?', juniorQuestion: 'Can all 4 lights share the GND pin?', options: ['Yes', 'No', 'Only 2 can'], correctIndex: 0, why: 'All Arduino Uno GND pins are tied to 0 V and safely shared.' },
    ],
  },

  // EXP 10: Knight Rider Sweep
  {
    id: 'exp-10',
    number: 10,
    level: 1,
    title: 'Knight Rider Sweep',
    juniorTitle: 'Bouncing Light Scanner!',
    summary: 'Bounce a glowing LED back and forth across 4 LEDs (8 → 9 → 10 → 11 → 10 → 9).',
    points: 10,
    aim: 'Use the same 4-LED row on D8–D11 and program a smooth back-and-forth scanner sweep without double-lighting the ends.',
    juniorAim: 'Make your light bounce left to right AND right back again like a robot scanner!',
    fullInstructions: ['Check Step 2 parts.', 'Wire LED1–LED4 to D8–D11 with 4 resistors (Step 3 & Step 4).', 'Pass Check My Wiring before viewing the forward+backward loop in Step 5.', 'Run Step 6, complete the tasks, and take the quiz.'],
    juniorFullInstructions: ['Wire all 4 lights in Step 4 and pass Check My Wiring.', 'Read the block guide in Step 5.', 'Tap Run in Step 6 to watch the light bounce both ways!', 'Finish tasks and pass the quiz.'],
    whatYouLearn: ['Combining forward and reverse for-loops', 'Avoiding awkward pauses at bounce endpoints', 'Designing fluid animations on digital pins'],
    juniorWhatYouLearn: ['Making lights bounce forward AND backward', 'Avoiding extra waiting at the ends', 'Cool robot light effects!'],
    adultHelperNote: 'Show how skipping the outer pins (8 and 11) on the return trip prevents a double-blink at the edges.',
    components: [
      { partType: 'arduino-uno', name: 'Arduino Uno', juniorName: 'Arduino Brain Board', purpose: 'Scans pins 8→11 and back 10→9.', juniorPurpose: 'Bounces the light back and forth!', pins: [{ name: 'D8–D11', role: '4 LED pins.' }, { name: 'GND', role: 'Shared return.' }] },
      { partType: 'resistor', name: '4× Resistors (220 Ω)', juniorName: '4 Helper Resistors', purpose: 'Protects each LED.', juniorPurpose: 'Keeps all 4 lights safe.', pins: [{ name: 'Pin 1', role: 'From Arduino pin.' }, { name: 'Pin 2', role: 'To LED A (+).' }] },
      { partType: 'led', name: '4× LEDs', juniorName: '4 Scanner Lights', purpose: 'Creates the bouncing scanner bar.', juniorPurpose: 'Shows the bouncing glow!', pins: [{ name: 'A (+)', role: 'From resistor.' }, { name: 'K (−)', role: 'To GND.' }] },
    ],
    wireSteps: [
      { id: 'e10w1', from: 'UNO1 · D8..D11', to: 'R1..R4 → LED1..LED4 A (+)', color: '#dc2626', colorName: 'Red', why: 'Drives each LED independently.', juniorWhy: 'Connects pins 8, 9, 10, 11 to the 4 lights.' },
      { id: 'e10w2', from: 'All LED K (−)', to: 'UNO1 · GND', color: '#1e293b', colorName: 'Black', why: 'Shared GND return.', juniorWhy: 'Takes all minus legs to GND.' },
    ],
    wiringCheck: {
      requiredPartCounts: { 'arduino-uno': 1, resistor: 4, led: 4 },
      connections: [
        { label: 'Pin D8 reaches an LED A (+) via resistor', juniorLabel: 'Pin 8 connects to Light 1', fromType: 'arduino-uno', fromPin: 'D8', toType: 'led', toPin: 'A', allowViaResistor: true },
        { label: 'Pin D9 reaches an LED A (+) via resistor', juniorLabel: 'Pin 9 connects to Light 2', fromType: 'arduino-uno', fromPin: 'D9', toType: 'led', toPin: 'A', allowViaResistor: true },
        { label: 'Pin D10 reaches an LED A (+) via resistor', juniorLabel: 'Pin 10 connects to Light 3', fromType: 'arduino-uno', fromPin: 'D10', toType: 'led', toPin: 'A', allowViaResistor: true },
        { label: 'Pin D11 reaches an LED A (+) via resistor', juniorLabel: 'Pin 11 connects to Light 4', fromType: 'arduino-uno', fromPin: 'D11', toType: 'led', toPin: 'A', allowViaResistor: true },
        { label: 'LED K (−) returns to Arduino GND', juniorLabel: 'Lights (−) connect to GND', fromType: 'led', fromPin: 'K', toType: 'arduino-uno', toPin: 'GND1' },
      ],
      mustPassElectricalChecks: true,
    },
    starterParts: () => [
      { id: 'exp10_uno', type: 'arduino-uno', x: 50, y: 205, label: 'UNO1' },
      { id: 'exp10_r1', type: 'resistor', x: 200, y: 95, label: 'R1', props: { resistanceOhms: 220 } },
      { id: 'exp10_r2', type: 'resistor', x: 200, y: 135, label: 'R2', props: { resistanceOhms: 220 } },
      { id: 'exp10_r3', type: 'resistor', x: 320, y: 95, label: 'R3', props: { resistanceOhms: 220 } },
      { id: 'exp10_r4', type: 'resistor', x: 320, y: 135, label: 'R4', props: { resistanceOhms: 220 } },
      { id: 'exp10_l1', type: 'led', x: 430, y: 25, label: 'LED1', props: { ledColor: 'red' } },
      { id: 'exp10_l2', type: 'led', x: 490, y: 25, label: 'LED2', props: { ledColor: 'red' } },
      { id: 'exp10_l3', type: 'led', x: 550, y: 25, label: 'LED3', props: { ledColor: 'red' } },
      { id: 'exp10_l4', type: 'led', x: 610, y: 25, label: 'LED4', props: { ledColor: 'red' } },
    ],
    solutionCircuit: () => ({
      parts: [
        { id: 'exp10_uno', type: 'arduino-uno', x: 50, y: 205, label: 'UNO1' },
        { id: 'exp10_r1', type: 'resistor', x: 200, y: 95, label: 'R1', props: { resistanceOhms: 220 } },
        { id: 'exp10_r2', type: 'resistor', x: 200, y: 135, label: 'R2', props: { resistanceOhms: 220 } },
        { id: 'exp10_r3', type: 'resistor', x: 320, y: 95, label: 'R3', props: { resistanceOhms: 220 } },
        { id: 'exp10_r4', type: 'resistor', x: 320, y: 135, label: 'R4', props: { resistanceOhms: 220 } },
        { id: 'exp10_l1', type: 'led', x: 430, y: 25, label: 'LED1', props: { ledColor: 'red' } },
        { id: 'exp10_l2', type: 'led', x: 490, y: 25, label: 'LED2', props: { ledColor: 'red' } },
        { id: 'exp10_l3', type: 'led', x: 550, y: 25, label: 'LED3', props: { ledColor: 'red' } },
        { id: 'exp10_l4', type: 'led', x: 610, y: 25, label: 'LED4', props: { ledColor: 'red' } },
      ],
      wires: [
        { id: 'exp10_w1', fromPartId: 'exp10_uno', fromPin: 'D8', toPartId: 'exp10_r1', toPin: '1', color: '#dc2626' },
        { id: 'exp10_w2', fromPartId: 'exp10_r1', fromPin: '2', toPartId: 'exp10_l1', toPin: 'A', color: '#dc2626' },
        { id: 'exp10_w3', fromPartId: 'exp10_uno', fromPin: 'D9', toPartId: 'exp10_r2', toPin: '1', color: '#dc2626' },
        { id: 'exp10_w4', fromPartId: 'exp10_r2', fromPin: '2', toPartId: 'exp10_l2', toPin: 'A', color: '#dc2626' },
        { id: 'exp10_w5', fromPartId: 'exp10_uno', fromPin: 'D10', toPartId: 'exp10_r3', toPin: '1', color: '#dc2626' },
        { id: 'exp10_w6', fromPartId: 'exp10_r3', fromPin: '2', toPartId: 'exp10_l3', toPin: 'A', color: '#dc2626' },
        { id: 'exp10_w7', fromPartId: 'exp10_uno', fromPin: 'D11', toPartId: 'exp10_r4', toPin: '1', color: '#dc2626' },
        { id: 'exp10_w8', fromPartId: 'exp10_r4', fromPin: '2', toPartId: 'exp10_l4', toPin: 'A', color: '#dc2626' },
        { id: 'exp10_w9', fromPartId: 'exp10_l1', fromPin: 'K', toPartId: 'exp10_uno', toPin: 'GND_TOP', color: '#1e293b' },
        { id: 'exp10_w10', fromPartId: 'exp10_l2', fromPin: 'K', toPartId: 'exp10_uno', toPin: 'GND_TOP', color: '#1e293b' },
        { id: 'exp10_w11', fromPartId: 'exp10_l3', fromPin: 'K', toPartId: 'exp10_uno', toPin: 'GND_TOP', color: '#1e293b' },
        { id: 'exp10_w12', fromPartId: 'exp10_l4', fromPin: 'K', toPartId: 'exp10_uno', toPin: 'GND_TOP', color: '#1e293b' },
      ],
    }),
    code: `// Experiment 10: Knight Rider Sweep
void setup() {
  for (int p = 8; p <= 11; p++) pinMode(p, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  for (int p = 8; p <= 11; p++) {
    digitalWrite(p, HIGH); delay(140); digitalWrite(p, LOW);
  }
  for (int p = 10; p >= 9; p--) {
    digitalWrite(p, HIGH); delay(140); digitalWrite(p, LOW);
  }
}`,
    codeLines: [
      { line: 'for (int p = 8; p <= 11; p++)', explain: 'Sweeps forward from pin 8 to pin 11.', juniorExplain: 'Goes right: 8 → 9 → 10 → 11!' },
      { line: 'for (int p = 10; p >= 9; p--)', explain: 'Returns through inner pins 10 and 9 without double-lighting 11 or 8.', juniorExplain: 'Bounces left: 10 → 9, then starts at 8 again!' },
    ],
    defaultBlocks: [
      { id: 'e10b1', kind: 'led-on', pin: 8 }, { id: 'e10b2', kind: 'wait', ms: 150 }, { id: 'e10b3', kind: 'led-off', pin: 8 },
      { id: 'e10b4', kind: 'led-on', pin: 9 }, { id: 'e10b5', kind: 'wait', ms: 150 }, { id: 'e10b6', kind: 'led-off', pin: 9 },
      { id: 'e10b7', kind: 'led-on', pin: 10 }, { id: 'e10b8', kind: 'wait', ms: 150 }, { id: 'e10b9', kind: 'led-off', pin: 10 },
      { id: 'e10b10', kind: 'led-on', pin: 11 }, { id: 'e10b11', kind: 'wait', ms: 150 }, { id: 'e10b12', kind: 'led-off', pin: 11 },
      { id: 'e10b13', kind: 'led-on', pin: 10 }, { id: 'e10b14', kind: 'wait', ms: 150 }, { id: 'e10b15', kind: 'led-off', pin: 10 },
      { id: 'e10b16', kind: 'led-on', pin: 9 }, { id: 'e10b17', kind: 'wait', ms: 150 }, { id: 'e10b18', kind: 'led-off', pin: 9 },
    ],
    allowedBlockKinds: ['led-on', 'led-off', 'wait'],
    blockPins: [{ label: 'LED1 (Pin 8)', pin: 8 }, { label: 'LED2 (Pin 9)', pin: 9 }, { label: 'LED3 (Pin 10)', pin: 10 }, { label: 'LED4 (Pin 11)', pin: 11 }],
    runExpectation: 'A single red light sweeps smoothly across LED1→LED2→LED3→LED4→LED3→LED2 and repeats.',
    juniorRunExpectation: 'The glowing light bounces left, right, left, right without stopping!',
    runWhy: 'Two back-to-back loops count up (8..11) and back down (10..9) for smooth bounce motion.',
    juniorRunWhy: 'After reaching 11, it goes back through 10 and 9 straight into 8!',
    tasks: [
      { id: 't1', title: 'Why start back at 10?', changePrompt: 'Compare starting the reverse loop at 10 vs 11.', juniorChangePrompt: 'Look at the block right after Pin 11 turns OFF.', predictQuestion: 'What happens if the return loop starts at 11 instead of 10?', predictOptions: ['LED4 stays lit twice as long at the right end', 'LED1 turns off', 'Nothing changes'], correctPredictionIndex: 0, explanation: 'Pin 11 was just lit at the end of the forward loop, so lighting it again pauses the sweep.', points: 5 },
      { id: 't2', title: 'Slow scanner', changePrompt: 'Change both delay(140) values to delay(400).', juniorChangePrompt: 'Change the Wait blocks to 500 ms.', predictQuestion: 'How does the bounce feel now?', predictOptions: ['Slower and easier to follow', 'Invisible', 'Faster'], correctPredictionIndex: 0, explanation: 'Larger delay values lengthen each frame.', points: 5 },
      { id: 't3', title: 'Total steps per bounce', changePrompt: 'Count the LED steps in one full cycle (8, 9, 10, 11, 10, 9).', juniorChangePrompt: 'Count how many light blocks happen before it repeats!', predictQuestion: 'How many steps make one full bounce?', predictOptions: ['6 steps', '4 steps', '2 steps'], correctPredictionIndex: 0, explanation: 'Four steps forward plus two steps back equals 6 steps per cycle.', points: 5 },
    ],
    quiz: [
      { id: 'q1', question: 'What operator counts down inside the return for-loop?', juniorQuestion: 'How does the light walk backward from 10 to 9?', options: ['p--', 'p++', 'p == 0'], correctIndex: 0, why: 'p-- subtracts 1 on each loop pass.' },
      { id: 'q2', question: 'Why skip pins 11 and 8 in the reverse loop?', juniorQuestion: 'Why not repeat 11 right after 11?', options: ['To keep smooth even bouncing with no double-pause', 'Pins 8 and 11 cannot turn off', 'It saves memory'], correctIndex: 0, why: 'Repeating endpoints makes the light linger twice as long at each edge.' },
      { id: 'q3', question: 'What is the pin sequence in one full Knight Rider cycle?', juniorQuestion: 'Which order do the lights bounce in?', options: ['8 → 9 → 10 → 11 → 10 → 9', '8 → 10 → 11', '11 → 11 → 8'], correctIndex: 0, why: 'Forward 8→11, then back through 10→9.' },
    ],
  },

  // EXP 11: SOS Morse Blinker
  {
    id: 'exp-11',
    number: 11,
    level: 1,
    title: 'SOS Morse Blinker',
    juniorTitle: 'Secret SOS Flash Code!',
    summary: 'Send the international Morse code distress signal (• • •  — — —  • • •) with an LED.',
    points: 10,
    aim: 'Program an LED on D13 to blink three short dots (S), three long dashes (O), and three short dots (S) cleanly.',
    juniorAim: 'Teach your light to blink the secret rescue message: dot-dot-dot, dash-dash-dash, dot-dot-dot!',
    fullInstructions: ['Review parts in Step 2.', 'Wire LED1 on D13 through R1 (Step 3 & 4) and pass Check My Wiring.', 'Study how short (200 ms) vs long (600 ms) delays create Morse letters in Step 5.', 'Run Step 6, complete the tasks, and pass the quiz.'],
    juniorFullInstructions: ['Wire the light and resistor in Step 4 and tap Check My Wiring.', 'Read the block guide in Step 5.', 'Tap Run in Step 6 to watch S-O-S flash!', 'Finish tasks and pass the quiz.'],
    whatYouLearn: ['Encoding messages with timing (Morse code)', 'Writing reusable helper functions (dot and dash)', 'Structuring multi-part blink patterns'],
    juniorWhatYouLearn: ['Sending secret messages with light!', 'Short blinks are dots, long blinks are dashes', 'S = 3 short, O = 3 long'],
    adultHelperNote: 'Tap out "dot dot dot — dash dash dash — dot dot dot" on the table together while watching the LED flash!',
    components: [
      { partType: 'arduino-uno', name: 'Arduino Uno', juniorName: 'Arduino Brain Board', purpose: 'Times short dots (200 ms) and long dashes (600 ms).', juniorPurpose: 'Counts short and long blinks for SOS!', pins: [{ name: 'D13', role: 'Outputs SOS signal.' }, { name: 'GND', role: 'Ground return.' }] },
      { partType: 'resistor', name: 'Resistor (220 Ω)', juniorName: 'Helper Resistor', purpose: 'Protects the LED.', juniorPurpose: 'Keeps the light safe.', pins: [{ name: 'Pin 1', role: 'From D13.' }, { name: 'Pin 2', role: 'To LED A (+).' }] },
      { partType: 'led', name: 'LED', juniorName: 'Message Light', purpose: 'Flashes Morse code visually.', juniorPurpose: 'Blinks your secret message!', pins: [{ name: 'A (+)', role: 'From resistor.' }, { name: 'K (−)', role: 'To GND.' }] },
    ],
    wireSteps: [
      { id: 'e11w1', from: 'UNO1 · D13', to: 'R1 → LED1 A (+)', color: '#dc2626', colorName: 'Red', why: 'Carries Morse signal safely.', juniorWhy: 'Sends blink messages to the light.' },
      { id: 'e11w2', from: 'LED1 · K (−)', to: 'UNO1 · GND', color: '#1e293b', colorName: 'Black', why: 'Return path to ground.', juniorWhy: 'Connects light (−) back to GND.' },
    ],
    wiringCheck: {
      requiredPartCounts: { 'arduino-uno': 1, resistor: 1, led: 1 },
      connections: [
        { label: 'Pin D13 reaches LED A (+) via resistor', juniorLabel: 'Pin 13 connects to light (+)', fromType: 'arduino-uno', fromPin: 'D13', toType: 'led', toPin: 'A', allowViaResistor: true },
        { label: 'LED K (−) returns to Arduino GND', juniorLabel: 'Light (−) connects to GND', fromType: 'led', fromPin: 'K', toType: 'arduino-uno', toPin: 'GND1' },
      ],
      mustPassElectricalChecks: true,
    },
    starterParts: () => [
      { id: 'exp11_uno', type: 'arduino-uno', x: 70, y: 180, label: 'UNO1' },
      { id: 'exp11_r1', type: 'resistor', x: 240, y: 80, label: 'R1', props: { resistanceOhms: 220 } },
      { id: 'exp11_led1', type: 'led', x: 420, y: 60, label: 'LED1', props: { ledColor: 'red' } },
    ],
    solutionCircuit: () => ({
      parts: [
        { id: 'exp11_uno', type: 'arduino-uno', x: 70, y: 180, label: 'UNO1' },
        { id: 'exp11_r1', type: 'resistor', x: 240, y: 80, label: 'R1', props: { resistanceOhms: 220 } },
        { id: 'exp11_led1', type: 'led', x: 420, y: 60, label: 'LED1', props: { ledColor: 'red' } },
      ],
      wires: [
        { id: 'exp11_w1', fromPartId: 'exp11_uno', fromPin: 'D13', toPartId: 'exp11_r1', toPin: '1', color: '#dc2626' },
        { id: 'exp11_w2', fromPartId: 'exp11_r1', fromPin: '2', toPartId: 'exp11_led1', toPin: 'A', color: '#d97706' },
        { id: 'exp11_w3', fromPartId: 'exp11_led1', fromPin: 'K', toPartId: 'exp11_uno', toPin: 'GND_TOP', color: '#1e293b' },
      ],
    }),
    code: `// Experiment 11: SOS Morse Blinker
const int LED_PIN = 13;

void setup() {
  pinMode(LED_PIN, OUTPUT);
  Serial.begin(9600);
}

void blinkPulse(int ms) {
  digitalWrite(LED_PIN, HIGH);
  delay(ms);
  digitalWrite(LED_PIN, LOW);
  delay(200);
}

void loop() {
  Serial.println("S (. . .)");
  for (int i = 0; i < 3; i++) blinkPulse(200);
  delay(400);
  Serial.println("O (- - -)");
  for (int i = 0; i < 3; i++) blinkPulse(600);
  delay(400);
  Serial.println("S (. . .)");
  for (int i = 0; i < 3; i++) blinkPulse(200);
  delay(1200);
}`,
    codeLines: [
      { line: 'void blinkPulse(int ms)', explain: 'A custom helper function that flashes the LED for ms milliseconds.', juniorExplain: 'A shortcut that blinks once for short or long!' },
      { line: 'for (int i = 0; i < 3; i++) blinkPulse(200);', explain: 'Sends 3 short dots for the letter S.', juniorExplain: 'Blinks 3 quick dots (S)!' },
      { line: 'for (int i = 0; i < 3; i++) blinkPulse(600);', explain: 'Sends 3 long dashes (3× dot length) for O.', juniorExplain: 'Blinks 3 long dashes (O)!' },
    ],
    defaultBlocks: [
      { id: 'e11b1', kind: 'led-on', pin: 13 }, { id: 'e11b2', kind: 'wait', ms: 200 }, { id: 'e11b3', kind: 'led-off', pin: 13 }, { id: 'e11b4', kind: 'wait', ms: 200 },
      { id: 'e11b5', kind: 'led-on', pin: 13 }, { id: 'e11b6', kind: 'wait', ms: 200 }, { id: 'e11b7', kind: 'led-off', pin: 13 }, { id: 'e11b8', kind: 'wait', ms: 200 },
      { id: 'e11b9', kind: 'led-on', pin: 13 }, { id: 'e11b10', kind: 'wait', ms: 800 }, { id: 'e11b11', kind: 'led-off', pin: 13 }, { id: 'e11b12', kind: 'wait', ms: 200 },
    ],
    allowedBlockKinds: ['led-on', 'led-off', 'wait'],
    blockPins: [{ label: 'LED (Pin 13)', pin: 13 }],
    runExpectation: 'LED1 blinks 3 quick dots, 3 long dashes, 3 quick dots, pauses, and repeats while Serial prints S, O, S.',
    juniorRunExpectation: 'Your light flashes short dots and long dashes like a real rescue message!',
    runWhy: 'Short ON pulses (200 ms) represent dots, and 3× longer pulses (600 ms) represent dashes.',
    juniorRunWhy: 'Short Wait blocks make dots, and long Wait blocks make dashes!',
    tasks: [
      { id: 't1', title: 'Standard Morse ratio', changePrompt: 'Compare dot (200 ms) and dash (600 ms).', juniorChangePrompt: 'Compare your short Wait (200 ms) with your long Wait (800 ms).', predictQuestion: 'In standard Morse code, how long is a dash compared to a dot?', predictOptions: ['3 times as long', 'Half as long', 'The exact same'], correctPredictionIndex: 0, explanation: 'Standard Morse defines 1 dash = 3 dots so readers can easily tell them apart.', points: 5 },
      { id: 't2', title: 'Pause between repeats', changePrompt: 'Change the final delay(1200) to delay(2500).', juniorChangePrompt: 'Add a longer Wait block at the end of the blocks.', predictQuestion: 'Why is a longer pause helpful at the end of SOS?', predictOptions: ['So people can see where one SOS ends and the next begins', 'It saves battery to zero', 'It turns red into blue'], correctPredictionIndex: 0, explanation: 'Clear spacing makes repeated coded messages readable.', points: 5 },
      { id: 't3', title: 'Add a new letter', changePrompt: 'Notice blinkPulse() lets you send any dot/dash letter easily.', juniorChangePrompt: 'Try adding one extra long blink block at the end.', predictQuestion: 'What is the main advantage of writing blinkPulse(int ms)?', predictOptions: ['Reuse the same code for both dots and dashes', 'It doubles the voltage', 'It skips setup()'], correctPredictionIndex: 0, explanation: 'Parameters let one function perform multiple variations cleanly.', points: 5 },
    ],
    quiz: [
      { id: 'q1', question: 'What is the Morse code for SOS?', juniorQuestion: 'How do you blink SOS?', options: ['3 dots, 3 dashes, 3 dots', '3 dashes, 1 dot', '1 dot, 1 dash'], correctIndex: 0, why: 'S = • • • and O = — — —.' },
      { id: 'q2', question: 'If a dot is 200 ms, how long should a standard dash be?', juniorQuestion: 'If a dot is short (200 ms), what is a dash?', options: ['600 ms (3× longer)', '100 ms', '200 ms'], correctIndex: 0, why: 'A dash is 3× the duration of a dot.' },
      { id: 'q3', question: 'Why include delay(200) after LOW in blinkPulse()?', juniorQuestion: 'Why wait a tiny bit while the light is OFF?', options: ['To separate consecutive blinks so they do not merge together', 'To charge the LED', 'To turn off Serial'], correctIndex: 0, why: 'Without an OFF gap, three dots would look like one solid flash.' },
    ],
  },

  // EXP 12: Two-Button Toggle LED
  {
    id: 'exp-12',
    number: 12,
    level: 1,
    title: 'Two-Button Toggle LED',
    juniorTitle: 'ON Button & OFF Button!',
    summary: 'Use two separate push buttons: BTN1 turns the LED ON and latches it, BTN2 turns it OFF.',
    points: 10,
    aim: 'Wire BTN1 to D2 (Turn ON), BTN2 to D3 (Turn OFF), and an LED+resistor to D13 so the LED remembers its state after you let go.',
    juniorAim: 'Press Button 1 to turn your light ON and stay ON — press Button 2 to turn it OFF!',
    fullInstructions: ['Review Step 2 parts.', 'Follow Step 3: BTN1→D2/GND, BTN2→D3/GND, LED+R1→D13/GND.', 'Build and pass Check My Wiring in Step 4.', 'Notice there is NO else clause in Step 5 — that is what lets the LED stay latched!', 'Test both buttons in Step 6, complete tasks, and pass the quiz.'],
    juniorFullInstructions: ['Wire both buttons and the light in Step 4 and tap Check My Wiring.', 'Read the block guide in Step 5.', 'Press Run in Step 6: click BTN1 for ON, then click BTN2 for OFF!', 'Finish tasks and pass the quiz.'],
    whatYouLearn: ['Reading two independent digital inputs', 'Holding output state without an else branch', 'Classic Start/Stop push-button logic'],
    juniorWhatYouLearn: ['How ON and OFF buttons work like a lamp switch', 'How Arduino remembers a light is ON', 'Using two buttons together'],
    adultHelperNote: 'Compare this with Experiment 4: there the light turned off when you let go; here it remembers your press!',
    components: [
      { partType: 'arduino-uno', name: 'Arduino Uno', juniorName: 'Arduino Brain Board', purpose: 'Checks BTN1 (D2) and BTN2 (D3) and remembers LED state.', juniorPurpose: 'Remembers if you pressed ON or OFF!', pins: [{ name: 'D2', role: 'ON button input.' }, { name: 'D3', role: 'OFF button input.' }, { name: 'D13', role: 'LED output.' }, { name: 'GND', role: 'Shared ground.' }] },
      { partType: 'button', name: '2× Push Buttons', juniorName: 'ON & OFF Buttons', purpose: 'BTN1 sets LED HIGH; BTN2 sets LED LOW.', juniorPurpose: 'Button 1 says ON, Button 2 says OFF!', pins: [{ name: '1a/1b', role: 'To D2 or D3.' }, { name: '2a/2b', role: 'To GND.' }] },
      { partType: 'resistor', name: 'Resistor (220 Ω)', juniorName: 'Helper Resistor', purpose: 'Protects the LED.', juniorPurpose: 'Keeps the light safe.', pins: [{ name: 'Pin 1', role: 'To D13.' }, { name: 'Pin 2', role: 'To LED A (+).' }] },
      { partType: 'led', name: 'LED', juniorName: 'Memory Light', purpose: 'Stays ON or OFF until the other button is pushed.', juniorPurpose: 'Stays ON until you press OFF!', pins: [{ name: 'A (+)', role: 'From resistor.' }, { name: 'K (−)', role: 'To GND.' }] },
    ],
    wireSteps: [
      { id: 'e12w1', from: 'UNO1 · D13', to: 'R1 → LED1 A (+)', color: '#dc2626', colorName: 'Red', why: 'Powers LED safely.', juniorWhy: 'Powers the light.' },
      { id: 'e12w2', from: 'LED1 · K (−)', to: 'UNO1 · GND', color: '#1e293b', colorName: 'Black', why: 'Return to ground.', juniorWhy: 'Connects light (−) to GND.' },
      { id: 'e12w3', from: 'UNO1 · D2', to: 'BTN1 · 1a (2b→GND)', color: '#16a34a', colorName: 'Green', why: 'ON button input.', juniorWhy: 'Green wire = ON button.' },
      { id: 'e12w4', from: 'UNO1 · D3', to: 'BTN2 · 1a (2b→GND)', color: '#0284c7', colorName: 'Blue', why: 'OFF button input.', juniorWhy: 'Blue wire = OFF button.' },
    ],
    wiringCheck: {
      requiredPartCounts: { 'arduino-uno': 1, button: 2, resistor: 1, led: 1 },
      connections: [
        { label: 'Pin D13 reaches LED A (+) via resistor', juniorLabel: 'Pin 13 connects to light (+)', fromType: 'arduino-uno', fromPin: 'D13', toType: 'led', toPin: 'A', allowViaResistor: true },
        { label: 'LED K (−) returns to Arduino GND', juniorLabel: 'Light (−) connects to GND', fromType: 'led', fromPin: 'K', toType: 'arduino-uno', toPin: 'GND1' },
        { label: 'Pin D2 connects to a button side 1', juniorLabel: 'Pin 2 connects to ON button', fromType: 'arduino-uno', fromPin: 'D2', toType: 'button', toPin: '1A' },
        { label: 'Pin D3 connects to a button side 1', juniorLabel: 'Pin 3 connects to OFF button', fromType: 'arduino-uno', fromPin: 'D3', toType: 'button', toPin: '1A' },
        { label: 'Button side 2 connects to GND', juniorLabel: 'Buttons connect to GND', fromType: 'button', fromPin: '2B', toType: 'arduino-uno', toPin: 'GND1' },
      ],
      mustPassElectricalChecks: true,
    },
    starterParts: () => [
      { id: 'exp12_uno', type: 'arduino-uno', x: 55, y: 195, label: 'UNO1' },
      { id: 'exp12_r1', type: 'resistor', x: 235, y: 65, label: 'R1', props: { resistanceOhms: 220 } },
      { id: 'exp12_led1', type: 'led', x: 405, y: 45, label: 'LED1', props: { ledColor: 'green' } },
      { id: 'exp12_b1', type: 'button', x: 390, y: 205, label: 'BTN1' },
      { id: 'exp12_b2', type: 'button', x: 485, y: 205, label: 'BTN2' },
    ],
    solutionCircuit: () => ({
      parts: [
        { id: 'exp12_uno', type: 'arduino-uno', x: 55, y: 195, label: 'UNO1' },
        { id: 'exp12_r1', type: 'resistor', x: 235, y: 65, label: 'R1', props: { resistanceOhms: 220 } },
        { id: 'exp12_led1', type: 'led', x: 405, y: 45, label: 'LED1', props: { ledColor: 'green' } },
        { id: 'exp12_b1', type: 'button', x: 390, y: 205, label: 'BTN1' },
        { id: 'exp12_b2', type: 'button', x: 485, y: 205, label: 'BTN2' },
      ],
      wires: [
        { id: 'exp12_w1', fromPartId: 'exp12_uno', fromPin: 'D13', toPartId: 'exp12_r1', toPin: '1', color: '#dc2626' },
        { id: 'exp12_w2', fromPartId: 'exp12_r1', fromPin: '2', toPartId: 'exp12_led1', toPin: 'A', color: '#dc2626' },
        { id: 'exp12_w3', fromPartId: 'exp12_led1', fromPin: 'K', toPartId: 'exp12_uno', toPin: 'GND_TOP', color: '#1e293b' },
        { id: 'exp12_w4', fromPartId: 'exp12_uno', fromPin: 'D2', toPartId: 'exp12_b1', toPin: '1A', color: '#16a34a' },
        { id: 'exp12_w5', fromPartId: 'exp12_b1', fromPin: '2B', toPartId: 'exp12_uno', toPin: 'GND1', color: '#1e293b' },
        { id: 'exp12_w6', fromPartId: 'exp12_uno', fromPin: 'D3', toPartId: 'exp12_b2', toPin: '1A', color: '#0284c7' },
        { id: 'exp12_w7', fromPartId: 'exp12_b2', fromPin: '2B', toPartId: 'exp12_uno', toPin: 'GND1', color: '#1e293b' },
      ],
    }),
    code: `// Experiment 12: Two-Button ON/OFF Latch
const int BTN_ON = 2;
const int BTN_OFF = 3;
const int LED_PIN = 13;

void setup() {
  pinMode(BTN_ON, INPUT_PULLUP);
  pinMode(BTN_OFF, INPUT_PULLUP);
  pinMode(LED_PIN, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  if (digitalRead(BTN_ON) == LOW) {
    digitalWrite(LED_PIN, HIGH);
    Serial.println("Latched ON");
  }
  if (digitalRead(BTN_OFF) == LOW) {
    digitalWrite(LED_PIN, LOW);
    Serial.println("Latched OFF");
  }
  delay(60);
}`,
    codeLines: [
      { line: 'if (digitalRead(BTN_ON) == LOW) digitalWrite(LED_PIN, HIGH);', explain: 'Turns the LED ON when BTN1 is clicked and leaves it ON.', juniorExplain: 'Button 1 turns the light ON and keeps it ON!' },
      { line: 'if (digitalRead(BTN_OFF) == LOW) digitalWrite(LED_PIN, LOW);', explain: 'Turns the LED OFF when BTN2 is clicked.', juniorExplain: 'Button 2 turns the light OFF!' },
    ],
    defaultBlocks: [{ id: 'e12b1', kind: 'if-button', pin: 13 }],
    allowedBlockKinds: ['if-button', 'wait'],
    blockPins: [{ label: 'Memory LED (Pin 13)', pin: 13 }],
    runExpectation: 'Click BTN1 once — LED1 stays ON even after releasing. Click BTN2 once — LED1 turns OFF.',
    juniorRunExpectation: 'Tap Button 1 to keep the green light ON, then tap Button 2 to turn it OFF!',
    runWhy: 'Output pins remember their last value until a new digitalWrite() changes them.',
    juniorRunWhy: 'There is no "else turn OFF", so the light stays on until you push Button 2!',
    tasks: [
      { id: 't1', title: 'Test memory after release', changePrompt: 'Press and release BTN1 quickly while running.', juniorChangePrompt: 'Click BTN1 once and let go!', predictQuestion: 'Does LED1 stay ON after you release BTN1?', predictOptions: ['Yes, pin 13 stays HIGH until BTN2 is pressed', 'No, it turns right off', 'It blinks'], correctPredictionIndex: 0, explanation: 'Output registers latch their voltage until explicitly written LOW.', points: 5 },
      { id: 't2', title: 'Press both at once', changePrompt: 'Check the order of the two if statements in loop().', juniorChangePrompt: 'Look at which button check comes second (BTN2).', predictQuestion: 'If BOTH buttons are held at the same instant, which line wins last?', predictOptions: ['BTN_OFF (turns LED LOW)', 'BTN_ON', 'Neither'], correctPredictionIndex: 0, explanation: 'The second if runs immediately after the first, writing LOW last.', points: 5 },
      { id: 't3', title: 'Swap button roles', changePrompt: 'Think about swapping HIGH and LOW between the two buttons.', juniorChangePrompt: 'What if Button 1 meant OFF and Button 2 meant ON?', predictQuestion: 'Would you need to move any wires?', predictOptions: ['No, just swap the logic in code', 'Yes, replace the resistors', 'Yes, buy a new Uno'], correctPredictionIndex: 0, explanation: 'Software decides what each button input means.', points: 5 },
    ],
    quiz: [
      { id: 'q1', question: 'Why does LED1 stay ON after releasing BTN1?', juniorQuestion: 'Why does the light remember to stay ON?', options: ['Pin 13 holds HIGH until BTN2 writes LOW', 'The resistor stores power', 'Buttons lock mechanically'], correctIndex: 0, why: 'Arduino digital outputs keep their last written state.' },
      { id: 'q2', question: 'Which pinMode is used for both buttons wired to GND?', juniorQuestion: 'What mode gets button pins ready?', options: ['INPUT_PULLUP', 'OUTPUT', 'ANALOG'], correctIndex: 0, why: 'INPUT_PULLUP keeps unpressed pins reliably HIGH.' },
      { id: 'q3', question: 'In real devices, where is Start/Stop two-button logic used?', juniorQuestion: 'Where do we see separate ON and OFF buttons?', options: ['Power tools, fans, and workshop machines', 'Static posters', 'Wooden rulers'], correctIndex: 0, why: 'Dedicated ON and OFF buttons are classic industrial/consumer latch controls.' },
    ],
  },

  // EXP 13: Slide Switch Selector
  {
    id: 'exp-13',
    number: 13,
    level: 1,
    title: 'Slide Switch Selector',
    juniorTitle: 'Flip a Switch to Pick a Light!',
    summary: 'Read a 3-pin slide switch to choose between two different LEDs.',
    points: 10,
    aim: 'Wire a slide switch (COM to GND, Pin 1 to D2) and two LEDs (D12 and D13 via resistors). Sliding the switch flips which LED stays ON!',
    juniorAim: 'Slide the blue switch left or right to choose whether LED 1 or LED 2 glows!',
    fullInstructions: ['Check Step 2 to see the 3 pins of a slide switch (1, COM, 2).', 'Follow Step 3 & 4: COM→GND, Pin 1→D2, LED1→D12 via R1, LED2→D13 via R2.', 'Pass Check My Wiring before reading Step 5.', 'In Step 6, click the slide switch on the canvas to flip between LED 1 and LED 2!', 'Complete tasks and pass the quiz.'],
    juniorFullInstructions: ['Look at the Slide Switch drawing in Step 2.', 'Wire the switch and both lights in Step 4 and tap Check My Wiring.', 'Read the block guide in Step 5.', 'Press Run in Step 6 and flip the switch back and forth!', 'Finish tasks and pass the quiz.'],
    whatYouLearn: ['How a SPDT slide switch routes COM between pins 1 and 2', 'Choosing mutually exclusive outputs with if / else', 'Maintaining persistent state without holding a button'],
    juniorWhatYouLearn: ['How a slide switch stays where you put it', 'Choosing between two lights', 'How light switches in your house work!'],
    adultHelperNote: 'Unlike a push button that springs back, a slide switch stays locked in position — just like a wall light switch!',
    components: [
      { partType: 'arduino-uno', name: 'Arduino Uno', juniorName: 'Arduino Brain Board', purpose: 'Reads the switch on D2 and lights either D12 or D13.', juniorPurpose: 'Checks which side the switch is on and lights that lamp!', pins: [{ name: 'D2', role: 'Reads switch pin 1.' }, { name: 'D12 / D13', role: 'LED outputs.' }, { name: 'GND', role: 'Shared return.' }] },
      { partType: 'slide-switch', name: 'Slide Switch (SPDT)', juniorName: 'Blue Slide Switch', purpose: 'Connects COM to pin 1 in Left position, or COM to pin 2 in Right position.', juniorPurpose: 'A sliding switch that stays on Left or Right!', pins: [{ name: '1', role: 'Connects to D2.' }, { name: 'COM', role: 'Connects to GND.' }, { name: '2', role: 'Other switch side (optional).' }] },
      { partType: 'resistor', name: '2× Resistors (220 Ω)', juniorName: '2 Helper Resistors', purpose: 'Protects both LEDs.', juniorPurpose: 'Keeps both lights safe.', pins: [{ name: 'Pin 1', role: 'From D12 or D13.' }, { name: 'Pin 2', role: 'To LED A (+).' }] },
      { partType: 'led', name: '2× LEDs', juniorName: '2 Choice Lights', purpose: 'Displays which switch position is active.', juniorPurpose: 'Lights up to show which side is picked!', pins: [{ name: 'A (+)', role: 'From resistor.' }, { name: 'K (−)', role: 'To GND.' }] },
    ],
    wireSteps: [
      { id: 'e13w1', from: 'UNO1 · D12', to: 'R1 → LED1 A (+)', color: '#16a34a', colorName: 'Green', why: 'Drives LED 1.', juniorWhy: 'Controls Light 1.' },
      { id: 'e13w2', from: 'UNO1 · D13', to: 'R2 → LED2 A (+)', color: '#dc2626', colorName: 'Red', why: 'Drives LED 2.', juniorWhy: 'Controls Light 2.' },
      { id: 'e13w3', from: 'Both LED K (−)', to: 'UNO1 · GND', color: '#1e293b', colorName: 'Black', why: 'Shared GND.', juniorWhy: 'Takes lights back to GND.' },
      { id: 'e13w4', from: 'UNO1 · D2', to: 'SW1 · 1', color: '#0284c7', colorName: 'Blue', why: 'Detects Left switch position.', juniorWhy: 'Listens to side 1 of the switch.' },
      { id: 'e13w5', from: 'SW1 · COM', to: 'UNO1 · GND', color: '#1e293b', colorName: 'Black', why: 'Pulls D2 LOW when slid Left.', juniorWhy: 'Connects middle leg to GND.' },
    ],
    wiringCheck: {
      requiredPartCounts: { 'arduino-uno': 1, 'slide-switch': 1, resistor: 2, led: 2 },
      connections: [
        { label: 'Pin D12 reaches an LED A (+) via resistor', juniorLabel: 'Pin 12 connects to Light 1', fromType: 'arduino-uno', fromPin: 'D12', toType: 'led', toPin: 'A', allowViaResistor: true },
        { label: 'Pin D13 reaches an LED A (+) via resistor', juniorLabel: 'Pin 13 connects to Light 2', fromType: 'arduino-uno', fromPin: 'D13', toType: 'led', toPin: 'A', allowViaResistor: true },
        { label: 'LED K (−) returns to Arduino GND', juniorLabel: 'Lights (−) connect to GND', fromType: 'led', fromPin: 'K', toType: 'arduino-uno', toPin: 'GND1' },
        { label: 'Pin D2 connects to slide switch pin 1', juniorLabel: 'Pin 2 connects to switch pin 1', fromType: 'arduino-uno', fromPin: 'D2', toType: 'slide-switch', toPin: '1' },
        { label: 'Slide switch COM connects to GND', juniorLabel: 'Switch middle pin (COM) connects to GND', fromType: 'slide-switch', fromPin: 'COM', toType: 'arduino-uno', toPin: 'GND1' },
      ],
      mustPassElectricalChecks: true,
    },
    starterParts: () => [
      { id: 'exp13_uno', type: 'arduino-uno', x: 55, y: 195, label: 'UNO1' },
      { id: 'exp13_r1', type: 'resistor', x: 235, y: 65, label: 'R1', props: { resistanceOhms: 220 } },
      { id: 'exp13_r2', type: 'resistor', x: 235, y: 115, label: 'R2', props: { resistanceOhms: 220 } },
      { id: 'exp13_l1', type: 'led', x: 410, y: 40, label: 'LED1', props: { ledColor: 'green' } },
      { id: 'exp13_l2', type: 'led', x: 490, y: 40, label: 'LED2', props: { ledColor: 'red' } },
      { id: 'exp13_sw1', type: 'slide-switch', x: 420, y: 215, label: 'SW1' },
    ],
    solutionCircuit: () => ({
      parts: [
        { id: 'exp13_uno', type: 'arduino-uno', x: 55, y: 195, label: 'UNO1' },
        { id: 'exp13_r1', type: 'resistor', x: 235, y: 65, label: 'R1', props: { resistanceOhms: 220 } },
        { id: 'exp13_r2', type: 'resistor', x: 235, y: 115, label: 'R2', props: { resistanceOhms: 220 } },
        { id: 'exp13_l1', type: 'led', x: 410, y: 40, label: 'LED1', props: { ledColor: 'green' } },
        { id: 'exp13_l2', type: 'led', x: 490, y: 40, label: 'LED2', props: { ledColor: 'red' } },
        { id: 'exp13_sw1', type: 'slide-switch', x: 420, y: 215, label: 'SW1' },
      ],
      wires: [
        { id: 'exp13_w1', fromPartId: 'exp13_uno', fromPin: 'D12', toPartId: 'exp13_r1', toPin: '1', color: '#16a34a' },
        { id: 'exp13_w2', fromPartId: 'exp13_r1', fromPin: '2', toPartId: 'exp13_l1', toPin: 'A', color: '#16a34a' },
        { id: 'exp13_w3', fromPartId: 'exp13_uno', fromPin: 'D13', toPartId: 'exp13_r2', toPin: '1', color: '#dc2626' },
        { id: 'exp13_w4', fromPartId: 'exp13_r2', fromPin: '2', toPartId: 'exp13_l2', toPin: 'A', color: '#dc2626' },
        { id: 'exp13_w5', fromPartId: 'exp13_l1', fromPin: 'K', toPartId: 'exp13_uno', toPin: 'GND_TOP', color: '#1e293b' },
        { id: 'exp13_w6', fromPartId: 'exp13_l2', fromPin: 'K', toPartId: 'exp13_uno', toPin: 'GND_TOP', color: '#1e293b' },
        { id: 'exp13_w7', fromPartId: 'exp13_uno', fromPin: 'D2', toPartId: 'exp13_sw1', toPin: '1', color: '#0284c7' },
        { id: 'exp13_w8', fromPartId: 'exp13_sw1', fromPin: 'COM', toPartId: 'exp13_uno', toPin: 'GND1', color: '#1e293b' },
      ],
    }),
    code: `// Experiment 13: Slide Switch Selector
const int SW_PIN = 2;
const int LED_A = 12;
const int LED_B = 13;

void setup() {
  pinMode(SW_PIN, INPUT_PULLUP);
  pinMode(LED_A, OUTPUT);
  pinMode(LED_B, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  if (digitalRead(SW_PIN) == LOW) {
    digitalWrite(LED_A, HIGH);
    digitalWrite(LED_B, LOW);
  } else {
    digitalWrite(LED_A, LOW);
    digitalWrite(LED_B, HIGH);
  }
  delay(80);
}`,
    codeLines: [
      { line: 'if (digitalRead(SW_PIN) == LOW)', explain: 'True when the slide switch connects pin 1 to COM (GND).', juniorExplain: 'Is the switch pushed to side 1?' },
      { line: 'digitalWrite(LED_A, HIGH); digitalWrite(LED_B, LOW);', explain: 'Turns on Green LED1 and turns off Red LED2.', juniorExplain: 'Turns Light 1 ON and Light 2 OFF!' },
    ],
    defaultBlocks: [{ id: 'e13b1', kind: 'if-switch' }],
    allowedBlockKinds: ['if-switch', 'wait'],
    blockPins: [{ label: 'LED 1 (Pin 12)', pin: 12 }, { label: 'LED 2 (Pin 13)', pin: 13 }],
    runExpectation: 'Flip SW1 on the canvas to switch instantly between LED1 (Green) and LED2 (Red).',
    juniorRunExpectation: 'Slide the switch back and forth to trade between Green and Red!',
    runWhy: 'In position 1, COM connects D2 to GND (LOW). Flipping opens pin 1, so INPUT_PULLUP pulls D2 HIGH.',
    juniorRunWhy: 'Moving the slider tells the Arduino which light should turn ON!',
    tasks: [
      { id: 't1', title: 'Flip the switch', changePrompt: 'Click SW1 while running to toggle between position 1 and 2.', juniorChangePrompt: 'Click the blue slide switch while running!', predictQuestion: 'What happens to the two LEDs?', predictOptions: ['One turns OFF while the other turns ON', 'Both turn OFF', 'Both blink'], correctPredictionIndex: 0, explanation: 'The if/else activates LED_A when LOW and LED_B when HIGH.', points: 5 },
      { id: 't2', title: 'Compare with push button', changePrompt: 'Notice how SW1 stays in place when clicked once.', juniorChangePrompt: 'Compare SW1 to the red push button in Experiment 4.', predictQuestion: 'What is the main difference between a slide switch and a momentary button?', predictOptions: ['A slide switch holds its position without being held down', 'A slide switch has no GND', 'A slide switch plays sound'], correctPredictionIndex: 0, explanation: 'Slide switches are latching mechanical switches; momentary buttons spring back.', points: 5 },
      { id: 't3', title: 'Which pin moves internally?', changePrompt: 'Look at the 3 pins (1, COM, 2) on the diagram.', juniorChangePrompt: 'Look at the middle pin labeled COM.', predictQuestion: 'Which pin is the shared moving contact?', predictOptions: ['COM (middle pin)', 'Only pin 1', 'Only pin 2'], correctPredictionIndex: 0, explanation: 'COM (Common) bridges to either pin 1 or pin 2 depending on slider position.', points: 5 },
    ],
    quiz: [
      { id: 'q1', question: 'On a 3-pin SPDT slide switch, which pin connects to GND here?', juniorQuestion: 'Which switch pin connects to GND?', options: ['COM (middle pin)', 'Pin 2 only', 'Neither'], correctIndex: 0, why: 'COM connects to either pin 1 or pin 2, pulling D2 LOW in position 1.' },
      { id: 'q2', question: 'How many LEDs shine at once in this selector?', juniorQuestion: 'How many lights are ON at the same time?', options: ['1 (either Green or Red)', '2 always', '0'], correctIndex: 0, why: 'The if/else turns one HIGH and the other LOW.' },
      { id: 'q3', question: 'When pin 1 is open (switch flipped to 2), what does INPUT_PULLUP read on D2?', juniorQuestion: 'When the switch moves away from pin 1, what does pin 2 read?', options: ['HIGH (5 V)', 'LOW (0 V)', '100'], correctIndex: 0, why: 'The internal pull-up resistor holds D2 at HIGH when disconnected from GND.' },
    ],
  },

  // EXP 14: RGB Party Cycle
  {
    id: 'exp-14',
    number: 14,
    level: 1,
    title: 'RGB Party Cycle',
    juniorTitle: 'Rainbow Party Lights!',
    summary: 'Cycle a single RGB LED through 6 vivid party colors fast using PWM channels.',
    points: 10,
    aim: 'Wire a common-cathode RGB LED to PWM pins D9 (R), D10 (G), D11 (B) with three 220 Ω resistors and cycle rapidly through Red, Yellow, Green, Cyan, Blue, and Purple.',
    juniorAim: 'Make your rainbow light dance through 6 bright party colors!',
    fullInstructions: ['Review the 4-leg RGB LED in Step 2.', 'Wire R→D9, G→D10, B→D11 (each with a resistor) and GND→GND in Step 4.', 'Pass Check My Wiring.', 'Inspect the color-mixing values in Step 5.', 'Run Step 6 to watch the party light show, finish tasks, and ace the quiz!'],
    juniorFullInstructions: ['Wire all 3 resistors and the RGB light in Step 4.', 'Read the block guide in Step 5.', 'Add or change Set RGB color blocks!', 'Tap Run in Step 6 to start your rainbow party!', 'Complete all tasks and pass the quiz.'],
    whatYouLearn: ['Fast PWM color sequencing', 'Using helper functions to keep RGB code clean', 'Combining primary and secondary light hues'],
    juniorWhatYouLearn: ['Mixing 6 bright rainbow colors!', 'Making a light show speed up or slow down', 'Picking your favorite colors'],
    adultHelperNote: 'Ask learners which color comes next in the rainbow wheel: Red → Yellow → Green → Cyan → Blue → Purple!',
    components: [
      { partType: 'arduino-uno', name: 'Arduino Uno', juniorName: 'Arduino Brain Board', purpose: 'Outputs PWM levels on D9, D10, and D11.', juniorPurpose: 'Mixes rainbow colors really fast!', pins: [{ name: 'D9, D10, D11', role: 'R, G, B PWM outputs.' }, { name: 'GND', role: 'Common cathode return.' }] },
      { partType: 'resistor', name: '3× Resistors (220 Ω)', juniorName: '3 Helper Resistors', purpose: 'Protects R, G, and B channels inside the RGB LED.', juniorPurpose: 'Protects Red, Green, and Blue!', pins: [{ name: 'Pin 1', role: 'From D9/D10/D11.' }, { name: 'Pin 2', role: 'To RGB R/G/B.' }] },
      { partType: 'rgb-led', name: 'RGB LED (Common Cathode)', juniorName: 'Rainbow RGB Light', purpose: 'Shines all 6 rainbow colors from one package.', juniorPurpose: 'Glows Red, Yellow, Green, Cyan, Blue, Purple!', pins: [{ name: 'R, G, B', role: 'Color legs.' }, { name: 'GND', role: 'Shared negative leg.' }] },
    ],
    wireSteps: [
      { id: 'e14w1', from: 'UNO1 · D9', to: 'R1 → RGB1 · R', color: '#dc2626', colorName: 'Red', why: 'Red channel.', juniorWhy: 'Red color wire.' },
      { id: 'e14w2', from: 'UNO1 · D10', to: 'R2 → RGB1 · G', color: '#16a34a', colorName: 'Green', why: 'Green channel.', juniorWhy: 'Green color wire.' },
      { id: 'e14w3', from: 'UNO1 · D11', to: 'R3 → RGB1 · B', color: '#0284c7', colorName: 'Blue', why: 'Blue channel.', juniorWhy: 'Blue color wire.' },
      { id: 'e14w4', from: 'RGB1 · GND', to: 'UNO1 · GND', color: '#1e293b', colorName: 'Black', why: 'Shared GND.', juniorWhy: 'Takes light back to GND.' },
    ],
    wiringCheck: {
      requiredPartCounts: { 'arduino-uno': 1, resistor: 3, 'rgb-led': 1 },
      connections: [
        { label: 'Pin D9 reaches RGB R via resistor', juniorLabel: 'Pin 9 connects to R', fromType: 'arduino-uno', fromPin: 'D9', toType: 'rgb-led', toPin: 'R', allowViaResistor: true },
        { label: 'Pin D10 reaches RGB G via resistor', juniorLabel: 'Pin 10 connects to G', fromType: 'arduino-uno', fromPin: 'D10', toType: 'rgb-led', toPin: 'G', allowViaResistor: true },
        { label: 'Pin D11 reaches RGB B via resistor', juniorLabel: 'Pin 11 connects to B', fromType: 'arduino-uno', fromPin: 'D11', toType: 'rgb-led', toPin: 'B', allowViaResistor: true },
        { label: 'RGB GND connects to Arduino GND', juniorLabel: 'RGB GND connects to GND', fromType: 'rgb-led', fromPin: 'GND', toType: 'arduino-uno', toPin: 'GND1' },
      ],
      mustPassElectricalChecks: true,
    },
    starterParts: () => [
      { id: 'exp14_uno', type: 'arduino-uno', x: 60, y: 200, label: 'UNO1' },
      { id: 'exp14_r1', type: 'resistor', x: 240, y: 50, label: 'R1', props: { resistanceOhms: 220 } },
      { id: 'exp14_r2', type: 'resistor', x: 240, y: 100, label: 'R2', props: { resistanceOhms: 220 } },
      { id: 'exp14_r3', type: 'resistor', x: 240, y: 150, label: 'R3', props: { resistanceOhms: 220 } },
      { id: 'exp14_rgb', type: 'rgb-led', x: 450, y: 50, label: 'RGB1' },
    ],
    solutionCircuit: () => ({
      parts: [
        { id: 'exp14_uno', type: 'arduino-uno', x: 60, y: 200, label: 'UNO1' },
        { id: 'exp14_r1', type: 'resistor', x: 240, y: 50, label: 'R1', props: { resistanceOhms: 220 } },
        { id: 'exp14_r2', type: 'resistor', x: 240, y: 100, label: 'R2', props: { resistanceOhms: 220 } },
        { id: 'exp14_r3', type: 'resistor', x: 240, y: 150, label: 'R3', props: { resistanceOhms: 220 } },
        { id: 'exp14_rgb', type: 'rgb-led', x: 450, y: 50, label: 'RGB1' },
      ],
      wires: [
        { id: 'exp14_w1', fromPartId: 'exp14_uno', fromPin: 'D9', toPartId: 'exp14_r1', toPin: '1', color: '#dc2626' },
        { id: 'exp14_w2', fromPartId: 'exp14_r1', fromPin: '2', toPartId: 'exp14_rgb', toPin: 'R', color: '#dc2626' },
        { id: 'exp14_w3', fromPartId: 'exp14_uno', fromPin: 'D10', toPartId: 'exp14_r2', toPin: '1', color: '#16a34a' },
        { id: 'exp14_w4', fromPartId: 'exp14_r2', fromPin: '2', toPartId: 'exp14_rgb', toPin: 'G', color: '#16a34a' },
        { id: 'exp14_w5', fromPartId: 'exp14_uno', fromPin: 'D11', toPartId: 'exp14_r3', toPin: '1', color: '#0284c7' },
        { id: 'exp14_w6', fromPartId: 'exp14_r3', fromPin: '2', toPartId: 'exp14_rgb', toPin: 'B', color: '#0284c7' },
        { id: 'exp14_w7', fromPartId: 'exp14_rgb', fromPin: 'GND', toPartId: 'exp14_uno', toPin: 'GND_TOP', color: '#1e293b' },
      ],
    }),
    code: `// Experiment 14: RGB Party Cycle
const int R = 9;
const int G = 10;
const int B = 11;

void setColor(int r, int g, int b) {
  analogWrite(R, r);
  analogWrite(G, g);
  analogWrite(B, b);
  delay(280);
}

void setup() {
  pinMode(R, OUTPUT); pinMode(G, OUTPUT); pinMode(B, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  setColor(255, 0, 0);
  setColor(255, 220, 0);
  setColor(0, 255, 0);
  setColor(0, 255, 255);
  setColor(0, 0, 255);
  setColor(180, 0, 255);
}`,
    codeLines: [
      { line: 'void setColor(int r, int g, int b)', explain: 'Helper function that writes all 3 RGB PWM values and waits.', juniorExplain: 'A neat shortcut to show one color!' },
      { line: 'setColor(255, 0, 0); ...', explain: 'Steps through Red, Yellow, Green, Cyan, Blue, and Purple.', juniorExplain: 'Dances through all 6 rainbow colors!' },
    ],
    defaultBlocks: [
      { id: 'e14b1', kind: 'rgb-color', colorName: 'Red' }, { id: 'e14b2', kind: 'wait', ms: 300 },
      { id: 'e14b3', kind: 'rgb-color', colorName: 'Yellow' }, { id: 'e14b4', kind: 'wait', ms: 300 },
      { id: 'e14b5', kind: 'rgb-color', colorName: 'Green' }, { id: 'e14b6', kind: 'wait', ms: 300 },
      { id: 'e14b7', kind: 'rgb-color', colorName: 'Cyan' }, { id: 'e14b8', kind: 'wait', ms: 300 },
      { id: 'e14b9', kind: 'rgb-color', colorName: 'Blue' }, { id: 'e14b10', kind: 'wait', ms: 300 },
      { id: 'e14b11', kind: 'rgb-color', colorName: 'Purple' }, { id: 'e14b12', kind: 'wait', ms: 300 },
    ],
    allowedBlockKinds: ['rgb-color', 'wait'],
    blockPins: [{ label: 'RGB (D9/D10/D11)', pin: 9 }],
    runExpectation: 'RGB1 cycles rapidly through all 6 bright rainbow colors in a continuous party loop.',
    juniorRunExpectation: 'Your rainbow light flashes Red, Yellow, Green, Cyan, Blue, and Purple!',
    runWhy: 'Each call to setColor() mixes R, G, and B channels on PWM pins 9, 10, and 11.',
    juniorRunWhy: 'Mixing Red, Green, and Blue power levels creates a whole rainbow!',
    tasks: [
      { id: 't1', title: 'Add White flash', changePrompt: 'Add setColor(255, 255, 255); at the end.', juniorChangePrompt: 'Add a Set RGB color block set to White!', predictQuestion: 'What color appears?', predictOptions: ['Bright White', 'Black', 'Dark Red'], correctPredictionIndex: 0, explanation: 'Full Red + Green + Blue light produces White.', points: 5 },
      { id: 't2', title: 'Strobe blackout', changePrompt: 'Add setColor(0, 0, 0); between colors.', juniorChangePrompt: 'Add a Set RGB color block set to Off between two colors.', predictQuestion: 'What happens when R=0, G=0, B=0?', predictOptions: ['The RGB LED turns completely OFF', 'It glows yellow', 'It burns out'], correctPredictionIndex: 0, explanation: 'Zero brightness on all three channels outputs 0 V.', points: 5 },
      { id: 't3', title: 'Slow mood lamp', changePrompt: 'Change delay(280) to delay(1200).', juniorChangePrompt: 'Change the Wait blocks to 1 second.', predictQuestion: 'How does the light feel now?', predictOptions: ['Calm and relaxing slow color fade', 'Twice as fast', 'Stays stuck on red'], correctPredictionIndex: 0, explanation: 'Longer holds transform a party strobe into a calm mood lamp.', points: 5 },
    ],
    quiz: [
      { id: 'q1', question: 'Which color is produced by setColor(0, 255, 255)?', juniorQuestion: 'What color do Green + Blue light make?', options: ['Cyan', 'Yellow', 'Purple'], correctIndex: 0, why: 'Green (255) + Blue (255) light combine into Cyan.' },
      { id: 'q2', question: 'Why define a setColor() helper function?', juniorQuestion: 'Why is a color shortcut helpful?', options: ['Makes code much shorter and easier to change', 'Doubles LED power', 'Replaces resistors'], correctIndex: 0, why: 'Helper functions remove repetitive analogWrite() lines.' },
      { id: 'q3', question: 'How do you turn an RGB LED completely OFF?', juniorQuestion: 'Which values turn the rainbow light OFF?', options: ['(0, 0, 0)', '(255, 255, 255)', '(255, 0, 0)'], correctIndex: 0, why: 'All three color channels must be 0.' },
    ],
  },

  // EXP 15: Countdown Light Timer
  {
    id: 'exp-15',
    number: 15,
    level: 1,
    title: 'Countdown Light Timer',
    juniorTitle: 'Rocket Launch Countdown!',
    summary: 'Count down 3 → 2 → 1 with three LEDs, then fire a launch beep on the buzzer!',
    points: 10,
    aim: 'Combine 3 LEDs (D10, D11, D12 with resistors) and a buzzer (D8) to build a rocket-launch countdown timer: 3 lights → 2 → 1 → GO beep!',
    juniorAim: 'Light up 3, 2, 1 like a rocket launch countdown, then hear the buzzer shout BLAST OFF!',
    fullInstructions: ['Review parts in Step 2 (3 LEDs, 3 resistors, buzzer).', 'Wire LED1→D10, LED2→D11, LED3→D12 (via resistors) and buzzer→D8 in Step 4.', 'Pass Check My Wiring.', 'Study the countdown sequence in Step 5.', 'Run Step 6 to launch your rocket countdown, complete tasks, and finish Level 1!'],
    juniorFullInstructions: ['Wire all 3 lights and the buzzer in Step 4 and tap Check My Wiring.', 'Read the block guide in Step 5.', 'Tap Run in Step 6 to watch 3... 2... 1... BEEP!', 'Finish tasks and ace the final Beginner quiz!'],
    whatYouLearn: ['Combining multi-LED indicators with sound alerts', 'Countdown state sequencing (3 → 2 → 1 → 0)', 'Using Serial prints to announce live timer steps'],
    juniorWhatYouLearn: ['Building a real countdown timer!', 'Turning lights OFF one by one', 'Adding a big sound at zero!'],
    adultHelperNote: 'Celebrate finishing ALL 15 Level 1 Beginner experiments! Count "3... 2... 1... BLAST OFF!" out loud together.',
    components: [
      { partType: 'arduino-uno', name: 'Arduino Uno', juniorName: 'Arduino Brain Board', purpose: 'Counts down LEDs on D10–D12 and sounds D8 at zero.', juniorPurpose: 'Counts 3, 2, 1 and blasts the buzzer!', pins: [{ name: 'D10–D12', role: 'Countdown LEDs.' }, { name: 'D8', role: 'Launch buzzer.' }, { name: 'GND', role: 'Shared ground.' }] },
      { partType: 'resistor', name: '3× Resistors (220 Ω)', juniorName: '3 Helper Resistors', purpose: 'Protects the 3 countdown LEDs.', juniorPurpose: 'Keeps all 3 lights safe.', pins: [{ name: 'Pin 1', role: 'From D10–D12.' }, { name: 'Pin 2', role: 'To LED A (+).' }] },
      { partType: 'led', name: '3× LEDs', juniorName: '3 Countdown Lights', purpose: 'Shows 3, 2, 1 remaining steps.', juniorPurpose: 'Turns off one by one as you count down!', pins: [{ name: 'A (+)', role: 'From resistor.' }, { name: 'K (−)', role: 'To GND.' }] },
      { partType: 'buzzer', name: 'Piezo Buzzer', juniorName: 'Launch Buzzer', purpose: 'Sounds when the timer hits zero.', juniorPurpose: 'Shouts BEEP when the countdown finishes!', pins: [{ name: 'POS (+)', role: 'To D8.' }, { name: 'NEG (−)', role: 'To GND.' }] },
    ],
    wireSteps: [
      { id: 'e15w1', from: 'UNO1 · D10', to: 'R1 → LED1 A (+)', color: '#16a34a', colorName: 'Green', why: 'LED 3 (first to turn off).', juniorWhy: 'Light 1.' },
      { id: 'e15w2', from: 'UNO1 · D11', to: 'R2 → LED2 A (+)', color: '#d97706', colorName: 'Amber', why: 'LED 2.', juniorWhy: 'Light 2.' },
      { id: 'e15w3', from: 'UNO1 · D12', to: 'R3 → LED3 A (+)', color: '#dc2626', colorName: 'Red', why: 'LED 1 (last before GO).', juniorWhy: 'Light 3.' },
      { id: 'e15w4', from: 'UNO1 · D8', to: 'BZ1 · POS (+)', color: '#0284c7', colorName: 'Blue', why: 'Launch alert tone.', juniorWhy: 'Connects launch buzzer.' },
      { id: 'e15w5', from: 'LEDs K & BZ1 NEG', to: 'UNO1 · GND', color: '#1e293b', colorName: 'Black', why: 'Shared ground return.', juniorWhy: 'Connects minus legs to GND.' },
    ],
    wiringCheck: {
      requiredPartCounts: { 'arduino-uno': 1, resistor: 3, led: 3, buzzer: 1 },
      connections: [
        { label: 'Pin D10 reaches an LED A (+) via resistor', juniorLabel: 'Pin 10 connects to Light 1', fromType: 'arduino-uno', fromPin: 'D10', toType: 'led', toPin: 'A', allowViaResistor: true },
        { label: 'Pin D11 reaches an LED A (+) via resistor', juniorLabel: 'Pin 11 connects to Light 2', fromType: 'arduino-uno', fromPin: 'D11', toType: 'led', toPin: 'A', allowViaResistor: true },
        { label: 'Pin D12 reaches an LED A (+) via resistor', juniorLabel: 'Pin 12 connects to Light 3', fromType: 'arduino-uno', fromPin: 'D12', toType: 'led', toPin: 'A', allowViaResistor: true },
        { label: 'Pin D8 connects to buzzer POS (+)', juniorLabel: 'Pin 8 connects to buzzer (+)', fromType: 'arduino-uno', fromPin: 'D8', toType: 'buzzer', toPin: 'POS' },
        { label: 'Buzzer NEG (−) connects to GND', juniorLabel: 'Buzzer (−) connects to GND', fromType: 'buzzer', fromPin: 'NEG', toType: 'arduino-uno', toPin: 'GND1' },
        { label: 'LED K (−) returns to Arduino GND', juniorLabel: 'Lights (−) connect to GND', fromType: 'led', fromPin: 'K', toType: 'arduino-uno', toPin: 'GND1' },
      ],
      mustPassElectricalChecks: true,
    },
    starterParts: () => [
      { id: 'exp15_uno', type: 'arduino-uno', x: 50, y: 205, label: 'UNO1' },
      { id: 'exp15_r1', type: 'resistor', x: 225, y: 65, label: 'R1', props: { resistanceOhms: 220 } },
      { id: 'exp15_r2', type: 'resistor', x: 225, y: 110, label: 'R2', props: { resistanceOhms: 220 } },
      { id: 'exp15_r3', type: 'resistor', x: 225, y: 155, label: 'R3', props: { resistanceOhms: 220 } },
      { id: 'exp15_l1', type: 'led', x: 400, y: 25, label: 'LED1', props: { ledColor: 'green' } },
      { id: 'exp15_l2', type: 'led', x: 465, y: 25, label: 'LED2', props: { ledColor: 'yellow' } },
      { id: 'exp15_l3', type: 'led', x: 530, y: 25, label: 'LED3', props: { ledColor: 'red' } },
      { id: 'exp15_bz1', type: 'buzzer', x: 465, y: 205, label: 'BZ1' },
    ],
    solutionCircuit: () => ({
      parts: [
        { id: 'exp15_uno', type: 'arduino-uno', x: 50, y: 205, label: 'UNO1' },
        { id: 'exp15_r1', type: 'resistor', x: 225, y: 65, label: 'R1', props: { resistanceOhms: 220 } },
        { id: 'exp15_r2', type: 'resistor', x: 225, y: 110, label: 'R2', props: { resistanceOhms: 220 } },
        { id: 'exp15_r3', type: 'resistor', x: 225, y: 155, label: 'R3', props: { resistanceOhms: 220 } },
        { id: 'exp15_l1', type: 'led', x: 400, y: 25, label: 'LED1', props: { ledColor: 'green' } },
        { id: 'exp15_l2', type: 'led', x: 465, y: 25, label: 'LED2', props: { ledColor: 'yellow' } },
        { id: 'exp15_l3', type: 'led', x: 530, y: 25, label: 'LED3', props: { ledColor: 'red' } },
        { id: 'exp15_bz1', type: 'buzzer', x: 465, y: 205, label: 'BZ1' },
      ],
      wires: [
        { id: 'exp15_w1', fromPartId: 'exp15_uno', fromPin: 'D10', toPartId: 'exp15_r1', toPin: '1', color: '#16a34a' },
        { id: 'exp15_w2', fromPartId: 'exp15_r1', fromPin: '2', toPartId: 'exp15_l1', toPin: 'A', color: '#16a34a' },
        { id: 'exp15_w3', fromPartId: 'exp15_uno', fromPin: 'D11', toPartId: 'exp15_r2', toPin: '1', color: '#d97706' },
        { id: 'exp15_w4', fromPartId: 'exp15_r2', fromPin: '2', toPartId: 'exp15_l2', toPin: 'A', color: '#d97706' },
        { id: 'exp15_w5', fromPartId: 'exp15_uno', fromPin: 'D12', toPartId: 'exp15_r3', toPin: '1', color: '#dc2626' },
        { id: 'exp15_w6', fromPartId: 'exp15_r3', fromPin: '2', toPartId: 'exp15_l3', toPin: 'A', color: '#dc2626' },
        { id: 'exp15_w7', fromPartId: 'exp15_l1', fromPin: 'K', toPartId: 'exp15_uno', toPin: 'GND_TOP', color: '#1e293b' },
        { id: 'exp15_w8', fromPartId: 'exp15_l2', fromPin: 'K', toPartId: 'exp15_uno', toPin: 'GND_TOP', color: '#1e293b' },
        { id: 'exp15_w9', fromPartId: 'exp15_l3', fromPin: 'K', toPartId: 'exp15_uno', toPin: 'GND_TOP', color: '#1e293b' },
        { id: 'exp15_w10', fromPartId: 'exp15_uno', fromPin: 'D8', toPartId: 'exp15_bz1', toPin: 'POS', color: '#0284c7' },
        { id: 'exp15_w11', fromPartId: 'exp15_bz1', fromPin: 'NEG', toPartId: 'exp15_uno', toPin: 'GND1', color: '#1e293b' },
      ],
    }),
    code: `// Experiment 15: Countdown Light Timer
const int LED1 = 10;
const int LED2 = 11;
const int LED3 = 12;
const int BUZZER = 8;

void setup() {
  pinMode(LED1, OUTPUT); pinMode(LED2, OUTPUT); pinMode(LED3, OUTPUT);
  pinMode(BUZZER, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  digitalWrite(LED1, HIGH); digitalWrite(LED2, HIGH); digitalWrite(LED3, HIGH);
  Serial.println("3..."); delay(800);
  digitalWrite(LED1, LOW);
  Serial.println("2..."); delay(800);
  digitalWrite(LED2, LOW);
  Serial.println("1..."); delay(800);
  digitalWrite(LED3, LOW);
  Serial.println("GO!");
  tone(BUZZER, 980); delay(600); noTone(BUZZER);
  delay(1200);
}`,
    codeLines: [
      { line: 'digitalWrite(LED1, HIGH); ... LED2 ... LED3', explain: 'Starts with all 3 LEDs lit for "3...".', juniorExplain: 'Turns all 3 lights ON to start at 3!' },
      { line: 'digitalWrite(LED1, LOW); ... delay(800);', explain: 'Extinguishes LEDs one by one each 0.8 seconds.', juniorExplain: 'Turns off 1 light at a time: 3, 2, 1!' },
      { line: 'tone(BUZZER, 980); delay(600); noTone(BUZZER);', explain: 'Sounds a high 980 Hz launch beep when all LEDs reach 0.', juniorExplain: 'Plays the BIG launch beep at zero!' },
    ],
    defaultBlocks: [
      { id: 'e15b1', kind: 'led-on', pin: 10 }, { id: 'e15b2', kind: 'led-on', pin: 11 }, { id: 'e15b3', kind: 'led-on', pin: 12 }, { id: 'e15b4', kind: 'wait', ms: 800 },
      { id: 'e15b5', kind: 'led-off', pin: 10 }, { id: 'e15b6', kind: 'wait', ms: 800 },
      { id: 'e15b7', kind: 'led-off', pin: 11 }, { id: 'e15b8', kind: 'wait', ms: 800 },
      { id: 'e15b9', kind: 'led-off', pin: 12 }, { id: 'e15b10', kind: 'tone', pin: 8, freq: 880 }, { id: 'e15b11', kind: 'wait', ms: 500 }, { id: 'e15b12', kind: 'no-tone', pin: 8 }, { id: 'e15b13', kind: 'wait', ms: 1000 },
    ],
    allowedBlockKinds: ['led-on', 'led-off', 'wait', 'tone', 'no-tone'],
    blockPins: [{ label: 'LED1 (Pin 10)', pin: 10 }, { label: 'LED2 (Pin 11)', pin: 11 }, { label: 'LED3 (Pin 12)', pin: 12 }],
    runExpectation: '3 LEDs light up, turn off one by one (3… 2… 1…), and then the buzzer sounds a clear GO! tone.',
    juniorRunExpectation: 'All 3 lights shine, then turn off 3… 2… 1… and BEEP for blast off!',
    runWhy: 'Sequential digitalWrite(LOW) calls decrement the visual bar before tone() triggers the finish alert.',
    juniorRunWhy: 'Each Wait block counts down one step until zero plays the buzzer!',
    tasks: [
      { id: 't1', title: 'Real 1-second timer', changePrompt: 'Change all three delay(800) lines to delay(1000).', juniorChangePrompt: 'Change the countdown Wait blocks to 1 second.', predictQuestion: 'How long is the countdown from 3 to GO now?', predictOptions: ['3 seconds', '1 second', '6 seconds'], correctPredictionIndex: 0, explanation: '3 steps × 1000 ms each = 3 full seconds.', points: 5 },
      { id: 't2', title: 'Longer celebration beep', changePrompt: 'Change delay(600) after tone() to delay(1200).', juniorChangePrompt: 'Change the Wait right after Play musical tone to 1 second.', predictQuestion: 'What changes at zero?', predictOptions: ['The finish beep lasts longer', 'LED1 stays on', 'The countdown speeds up'], correctPredictionIndex: 0, explanation: 'The delay between tone() and noTone() sets the beep length.', points: 5 },
      { id: 't3', title: 'Pitch change', changePrompt: 'Change tone(BUZZER, 980) to tone(BUZZER, 440).', juniorChangePrompt: 'Change the Play musical tone block to Low beep (440 Hz).', predictQuestion: 'How does the finish beep change?', predictOptions: ['It sounds deeper/lower pitched', 'It disappears', 'It turns yellow'], correctPredictionIndex: 0, explanation: '440 Hz vibrates slower than 980 Hz, creating a deeper note.', points: 5 },
    ],
    quiz: [
      { id: 'q1', question: 'What is the role of the buzzer at the end of the countdown?', juniorQuestion: 'When does the buzzer play?', options: ['Alerts you when the timer hits zero', 'Counts from 3 to 2', 'Powers the LEDs'], correctIndex: 0, why: 'Combining audio + visual output makes a clear kitchen or launch timer alert.' },
      { id: 'q2', question: 'How many total outputs are driven in Experiment 15?', juniorQuestion: 'How many lights + buzzers does the Arduino control?', options: ['4 (3 LEDs + 1 buzzer)', '2', '1'], correctIndex: 0, why: 'Pins D10, D11, D12 drive LEDs and D8 drives the buzzer.' },
      { id: 'q3', question: 'What stops the tone before the next countdown repeats?', juniorQuestion: 'Which block turns the buzzer quiet again?', options: ['noTone(BUZZER)', 'Serial.begin(9600)', 'pinMode(LED1, OUTPUT)'], correctIndex: 0, why: 'noTone() silences D8 so the next 3…2…1 countdown starts quietly.' },
    ],
  },
];
