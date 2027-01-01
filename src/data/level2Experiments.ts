import type { FullExperimentLesson } from '../types/learning';
import {
  buildLesson,
  buzzerCircuit,
  dhtCircuit,
  ldrCircuit,
  ledCircuit,
  multiLedCircuit,
  potCircuit,
  potRgbCircuit,
  sevenSegCircuit,
} from './curriculumBuilders';

export const LEVEL_2_EXPERIMENTS: FullExperimentLesson[] = [
  buildLesson({
    number: 16,
    level: 2,
    title: 'Serial Monitor Hello',
    juniorTitle: 'Say Hello on the Screen!',
    summary: 'Send text messages and counters from Arduino to the Serial Monitor while blinking a status LED.',
    aim: 'Initialize Serial communication at 9600 baud, print greetings and a live loop counter, and blink a status LED on D13.',
    juniorAim: 'Make your Arduino send counting messages to the Serial Monitor screen!',
    whatYouLearn: ['How Serial.begin(9600) configures UART speed', 'Difference between Serial.print() and Serial.println()', 'Tracking counts with an integer variable'],
    circuit: ledCircuit(16, 'D13', 'green'),
    code: `// Experiment 16: Serial Monitor Hello
const int LED_PIN = 13;
int count = 1;

void setup() {
  pinMode(LED_PIN, OUTPUT);
  Serial.begin(9600);
  Serial.println("Hello, Arduino Learner!");
}

void loop() {
  digitalWrite(LED_PIN, HIGH);
  Serial.print("Heartbeat #");
  Serial.println(count);
  count = count + 1;
  delay(500);
  digitalWrite(LED_PIN, LOW);
  delay(500);
}`,
    codeLines: [
      { line: 'Serial.begin(9600);', explain: 'Starts USB serial communication at 9600 bits per second.' },
      { line: 'Serial.println("Hello...");', explain: 'Prints a message and moves to the next line.' },
      { line: 'count = count + 1;', explain: 'Increments the heartbeat counter every second.' },
    ],
    runExpectation: 'LED1 blinks once per second while the Serial Monitor prints "Hello, Arduino Learner!" followed by Heartbeat #1, #2, #3...',
    runWhy: 'setup() prints the welcome line once; loop() blinks D13 and prints the rising counter variable each cycle.',
    tasks: [
      { title: 'Print your name', changePrompt: 'Change the greeting text inside Serial.println() to include your own name.', juniorChangePrompt: 'Change the text or try faster Wait blocks in Step 5.', predictQuestion: 'Does changing the text inside quotes change how the LED blinks?', predictOptions: ['No, it only changes the Serial message', 'Yes, the LED turns red', 'Yes, Arduino stops'], correctPredictionIndex: 0, explanation: 'String text inside Serial.println() affects only the message output.' },
      { title: 'Double the count step', changePrompt: 'Change count = count + 1 to count = count + 2.', juniorChangePrompt: 'Think about adding 2 each time instead of 1.', predictQuestion: 'What numbers appear in Serial Monitor?', predictOptions: ['1, 3, 5, 7...', '1, 2, 3, 4...', '2, 2, 2, 2...'], correctPredictionIndex: 0, explanation: 'Starting at 1 and adding 2 each loop outputs odd numbers.' },
      { title: 'print vs println', changePrompt: 'Notice how Heartbeat # uses print() and count uses println().', juniorChangePrompt: 'Count how many lines appear for each blink.', predictQuestion: 'Why use Serial.print() before Serial.println(count)?', predictOptions: ['So the label and number stay on the same line', 'To make text bigger', 'To clear the screen'], correctPredictionIndex: 0, explanation: 'print() stays on the same line; println() finishes the line with a newline.' },
    ],
    quiz: [
      { question: 'What is the most common Arduino Serial baud rate for beginners?', juniorQuestion: 'What speed number do we put in Serial.begin()?', options: ['9600', '220', '1023'], correctIndex: 0, why: '9600 bps is the standard default matched by the Serial Monitor.' },
      { question: 'Which method adds a new line after printing?', juniorQuestion: 'Which command starts a fresh line after printing?', options: ['Serial.println()', 'Serial.print()', 'Serial.begin()'], correctIndex: 0, why: 'The ln in println stands for line.' },
      { question: 'Where should Serial.begin(9600) be placed?', juniorQuestion: 'Where do we start the Serial Monitor?', options: ['Inside setup()', 'Inside loop()', 'After loop()'], correctIndex: 0, why: 'Serial only needs to be initialized once when the board starts.' },
    ],
  }),
  buildLesson({
    number: 17,
    level: 2,
    title: 'Serial Command LED',
    juniorTitle: 'Control a Light with Typing!',
    summary: 'Read commands typed into the Serial Monitor to switch an LED ON or OFF.',
    aim: 'Use Serial.available() and Serial.read() to receive characters ("1" or "0") from the Serial Monitor and toggle LED1 on D13.',
    juniorAim: 'Send secret number codes to turn your light ON and OFF!',
    whatYouLearn: ['Checking incoming data with Serial.available()', 'Reading one byte using Serial.read()', 'Responding to user input in real time'],
    circuit: ledCircuit(17, 'D13', 'blue'),
    code: `// Experiment 17: Serial Command LED
const int LED_PIN = 13;

void setup() {
  pinMode(LED_PIN, OUTPUT);
  Serial.begin(9600);
  Serial.println("Type 1 for ON, 0 for OFF");
}

void loop() {
  if (Serial.available() > 0) {
    char cmd = Serial.read();
    if (cmd == '1') {
      digitalWrite(LED_PIN, HIGH);
      Serial.println("LED -> ON");
    } else if (cmd == '0') {
      digitalWrite(LED_PIN, LOW);
      Serial.println("LED -> OFF");
    }
  }
  delay(50);
}`,
    codeLines: [
      { line: 'if (Serial.available() > 0)', explain: 'Checks if at least one byte arrived from the Serial Monitor.' },
      { line: 'char cmd = Serial.read();', explain: 'Reads the next typed character.' },
      { line: "if (cmd == '1') ...", explain: 'Single quotes compare one character, turning D13 HIGH.' },
    ],
    runExpectation: 'Arduino prints "Type 1 for ON, 0 for OFF". Sending "1" lights LED1 and logs "LED -> ON"; sending "0" turns it OFF.',
    runWhy: 'Serial.available() prevents blocking when nothing is sent, and Serial.read() decodes each command byte.',
    tasks: [
      { title: 'Add an invalid command check', changePrompt: 'Think about adding an else branch when neither 1 nor 0 is typed.', juniorChangePrompt: 'Imagine sending the letter "X" to the Arduino.', predictQuestion: 'What happens if you send "X" with the current code?', predictOptions: ['LED stays in its previous state', 'LED explodes', 'Arduino resets'], correctPredictionIndex: 0, explanation: 'Neither if nor else-if matches "X", so D13 keeps its current value.' },
      { title: 'Why single quotes?', changePrompt: 'Look at cmd == \'1\' in the sketch.', juniorChangePrompt: 'Look at the little quotes around 1.', predictQuestion: 'What data type is \'1\' compared to "1"?', predictOptions: ['A single character (char)', 'A floating-point number', 'A pin number'], correctPredictionIndex: 0, explanation: 'char holds a single ASCII character written inside single quotes.' },
      { title: 'Start with LED ON', changePrompt: 'Add digitalWrite(LED_PIN, HIGH); inside setup() before loop().', juniorChangePrompt: 'Put a Turn LED ON block at the start!', predictQuestion: 'How does LED1 look right after pressing Run?', predictOptions: ['ON immediately before any command', 'OFF forever', 'Blinking rapidly'], correctPredictionIndex: 0, explanation: 'setup() runs before loop() listens for serial commands.' },
    ],
    quiz: [
      { question: 'What does Serial.available() return?', juniorQuestion: 'What does Serial.available() check?', options: ['Number of unread bytes waiting', 'The LED brightness', 'Battery voltage'], correctIndex: 0, why: 'It returns how many incoming characters are sitting in the serial buffer.' },
      { question: 'Which function reads one character from the Serial buffer?', juniorQuestion: 'Which command reads the letter you typed?', options: ['Serial.read()', 'Serial.println()', 'analogRead()'], correctIndex: 0, why: 'Serial.read() pops the oldest byte from the receive buffer.' },
      { question: 'Which quotes represent a single char literal in C++?', juniorQuestion: 'Which quotes wrap one single letter?', options: ["Single quotes '1'", 'Double quotes "1"', 'No quotes'], correctIndex: 0, why: 'Single quotes indicate a char; double quotes create a string.' },
    ],
  }),
  buildLesson({
    number: 18,
    level: 2,
    title: 'Read Potentiometer',
    juniorTitle: 'Turn a Knob to Read Numbers!',
    summary: 'Measure smooth analog input from 0 to 1023 on pin A0 using analogRead().',
    aim: 'Wire a 10 kΩ potentiometer to 5V, A0, and GND, then stream live 10-bit ADC readings (0–1023) to the Serial Monitor.',
    juniorAim: 'Spin the knob and watch the magic numbers climb from 0 to 1023!',
    whatYouLearn: ['How a potentiometer forms a variable voltage divider', 'How analogRead() converts 0–5V into 0–1023', 'Reading live analog values in Serial Monitor'],
    circuit: potCircuit(18, false),
    code: `// Experiment 18: Read Potentiometer
const int POT_PIN = A0;

void setup() {
  Serial.begin(9600);
  Serial.println("Turn POT1 to see analog readings:");
}

void loop() {
  int raw = analogRead(POT_PIN);
  Serial.print("A0 value: ");
  Serial.println(raw);
  delay(250);
}`,
    codeLines: [
      { line: 'const int POT_PIN = A0;', explain: 'Selects analog input channel A0.' },
      { line: 'int raw = analogRead(POT_PIN);', explain: 'Samples voltage from 0V–5V as an integer from 0 to 1023.' },
      { line: 'Serial.println(raw);', explain: 'Logs the live reading every 250 ms.' },
    ],
    runExpectation: 'Serial Monitor prints live numbers from 0 (turned fully left) to 1023 (turned fully right) as you adjust POT1.',
    runWhy: 'Arduino Uno uses a 10-bit ADC (2^10 = 1024 levels) to measure the wiper voltage on A0.',
    tasks: [
      { title: 'Find the midpoint', changePrompt: 'Set POT1 to 50% while running.', juniorChangePrompt: 'Turn the knob halfway!', predictQuestion: 'What reading is roughly halfway between 0 and 1023?', predictOptions: ['About 512', 'About 100', 'About 999'], correctPredictionIndex: 0, explanation: 'Half of 1023 is ~511.5 (around 2.5V).' },
      { title: 'Faster updates', changePrompt: 'Change delay(250) to delay(100).', juniorChangePrompt: 'Make the Wait block shorter!', predictQuestion: 'How does the Serial Monitor update?', predictOptions: ['2.5× faster updates', 'It stops printing', 'Numbers double'], correctPredictionIndex: 0, explanation: 'Smaller delay means more readings printed per second.' },
      { title: 'Need pinMode for A0?', changePrompt: 'Notice setup() has no pinMode(A0, INPUT).', juniorChangePrompt: 'Look at setup()—is A0 listed?', predictQuestion: 'Do analog pins require pinMode() for analogRead()?', predictOptions: ['No, analogRead() configures it automatically', 'Yes, always OUTPUT', 'Yes, INPUT_PULLUP'], correctPredictionIndex: 0, explanation: 'analogRead() reads the ADC multiplexer directly without needing pinMode().' },
    ],
    quiz: [
      { question: 'What range does analogRead() return on an Arduino Uno?', juniorQuestion: 'What is the biggest number analogRead() gives?', options: ['0 to 1023', '0 to 255', '0 to 5'], correctIndex: 0, why: '10-bit ADC resolution produces 1024 steps: 0 through 1023.' },
      { question: 'Which potentiometer pin carries the variable output voltage?', juniorQuestion: 'Which knob leg sends the changing number?', options: ['Middle wiper (SIG)', 'GND', 'Only VCC'], correctIndex: 0, why: 'The wiper slides along the resistive track between 0V and 5V.' },
      { question: 'What voltage corresponds to an analogRead() value of 1023 on Uno?', juniorQuestion: 'What power level equals 1023?', options: ['5 V', '0 V', '12 V'], correctIndex: 0, why: 'The default analog reference on Uno is 5V.' },
    ],
  }),
  buildLesson({
    number: 19,
    level: 2,
    title: 'PWM Breathing LED',
    juniorTitle: 'Smooth Fading Glow!',
    summary: 'Fade an LED smoothly up and down using analogWrite() on PWM pin 9.',
    aim: 'Use a for loop and analogWrite(9, brightness) to smoothly ramp an LED between 0 (off) and 255 (full brightness).',
    juniorAim: 'Make your blue light breathe softly brighter and dimmer!',
    whatYouLearn: ['How Pulse Width Modulation (PWM) simulates dimming', 'Using for loops to ramp a variable up and down', 'Which Uno pins support PWM (~3, ~5, ~6, ~9, ~10, ~11)'],
    circuit: ledCircuit(19, 'D9', 'blue'),
    code: `// Experiment 19: PWM Breathing LED
const int LED_PIN = 9;

void setup() {
  pinMode(LED_PIN, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  for (int b = 0; b <= 255; b += 15) {
    analogWrite(LED_PIN, b);
    delay(40);
  }
  Serial.println("Peak brightness");
  for (int b = 255; b >= 0; b -= 15) {
    analogWrite(LED_PIN, b);
    delay(40);
  }
}`,
    codeLines: [
      { line: 'for (int b = 0; b <= 255; b += 15)', explain: 'Steps brightness up from 0 to 255 in increments of 15.' },
      { line: 'analogWrite(LED_PIN, b);', explain: 'Changes PWM duty cycle on pin 9 (0%–100%).' },
      { line: 'b -= 15', explain: 'Ramps brightness smoothly back down to 0.' },
    ],
    runExpectation: 'LED1 smoothly fades brighter, prints "Peak brightness", then fades back down in a breathing wave.',
    runWhy: 'PWM rapidly switches pin 9 ON/OFF; higher duty cycle values appear brighter to the human eye.',
    tasks: [
      { title: 'Faster breathing', changePrompt: 'Change delay(40) to delay(15).', juniorChangePrompt: 'Imagine making the wait time smaller!', predictQuestion: 'What happens to the fade cycle?', predictOptions: ['It breathes much faster', 'It stays at 50%', 'It turns off'], correctPredictionIndex: 0, explanation: 'Shorter pause per step completes the 0→255→0 cycle faster.' },
      { title: 'Half maximum brightness', changePrompt: 'Change 255 to 120 in both loops.', juniorChangePrompt: 'Think about stopping at half brightness.', predictQuestion: 'How bright does the LED peak?', predictOptions: ['Roughly half brightness', 'Twice as bright', 'Stays OFF'], correctPredictionIndex: 0, explanation: '120 / 255 is ~47% PWM duty cycle.' },
      { title: 'PWM pin check', changePrompt: 'Look at the Uno header for pins marked with PWM.', juniorChangePrompt: 'Notice pin 9 is used instead of pin 13.', predictQuestion: 'Does pin 13 support hardware analogWrite() on Arduino Uno?', predictOptions: ['No, use 3, 5, 6, 9, 10, or 11', 'Yes, every pin does', 'Only A0 does'], correctPredictionIndex: 0, explanation: 'Only the 6 timer-backed digital pins support hardware PWM on Uno.' },
    ],
    quiz: [
      { question: 'What does PWM stand for?', juniorQuestion: 'How does Arduino dim a light?', options: ['Pulse Width Modulation', 'Power Wire Mode', 'Pin Wait Memory'], correctIndex: 0, why: 'PWM modulates the fraction of time a fast digital pulse stays HIGH.' },
      { question: 'What is the maximum value accepted by analogWrite()?', juniorQuestion: 'What number gives full brightness?', options: ['255', '1023', '500'], correctIndex: 0, why: 'Arduino Uno PWM uses an 8-bit duty cycle from 0 to 255.' },
      { question: 'What happens when analogWrite(9, 0) is called?', juniorQuestion: 'What does 0 brightness do?', options: ['The LED turns completely OFF (0% duty cycle)', 'Full brightness', 'Half brightness'], correctIndex: 0, why: '0% duty cycle keeps the pin continuously LOW (0V).' },
    ],
  }),
  buildLesson({
    number: 20,
    level: 2,
    title: 'Potentiometer LED Dimmer',
    juniorTitle: 'Make a Real Dimmer Knob!',
    summary: 'Combine analogRead() and analogWrite() using map() to dim an LED smoothly.',
    aim: 'Read POT1 (0–1023) on A0, scale it down to 0–255 with map(), and drive LED1 brightness on PWM pin D9.',
    juniorAim: 'Turn the knob to make your yellow lamp glow softly or super bright!',
    whatYouLearn: ['Converting ranges with Arduino map()', 'Connecting analog input directly to PWM output', 'Scaling 10-bit inputs (0–1023) to 8-bit outputs (0–255)'],
    circuit: potCircuit(20, true, 'D9'),
    code: `// Experiment 20: Potentiometer LED Dimmer
const int POT_PIN = A0;
const int LED_PIN = 9;

void setup() {
  pinMode(LED_PIN, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int raw = analogRead(POT_PIN);
  int bright = map(raw, 0, 1023, 0, 255);
  analogWrite(LED_PIN, bright);
  Serial.print("Knob: ");
  Serial.print(raw);
  Serial.print(" -> PWM: ");
  Serial.println(bright);
  delay(120);
}`,
    codeLines: [
      { line: 'int bright = map(raw, 0, 1023, 0, 255);', explain: 'Scales 10-bit sensor reading down to 8-bit PWM.' },
      { line: 'analogWrite(LED_PIN, bright);', explain: 'Updates LED brightness live as you turn the knob.' },
    ],
    runExpectation: 'Rotating POT1 smoothly changes LED1 from completely OFF (0) to full bright (255) while showing both numbers in Serial Monitor.',
    runWhy: 'map() proportionally translates 0–1023 into 0–255 so full knob travel matches full LED dimming range.',
    tasks: [
      { title: 'Reverse the dimmer', changePrompt: 'Change map(raw, 0, 1023, 0, 255) to map(raw, 0, 1023, 255, 0).', juniorChangePrompt: 'Imagine swapping 0 and 255!', predictQuestion: 'What happens when POT1 is turned to 0?', predictOptions: ['LED shines at full brightness', 'LED is OFF', 'Arduino prints an error'], correctPredictionIndex: 0, explanation: 'Inverting the target range maps 0 input to 255 output.' },
      { title: 'Check division shortcut', changePrompt: 'Compare raw / 4 with map(raw, 0, 1023, 0, 255).', juniorChangePrompt: 'What is 1023 divided by 4?', predictQuestion: 'What is 1023 / 4 in integer math?', predictOptions: ['255', '512', '100'], correctPredictionIndex: 0, explanation: '1023 divided by 4 (integer division) equals 255.' },
      { title: 'Why map() is needed', changePrompt: 'Think about writing analogWrite(LED_PIN, 1023) without map().', juniorChangePrompt: 'What if we forgot to shrink 1023 down to 255?', predictQuestion: 'Why not pass raw directly to analogWrite()?', predictOptions: ['PWM wraps every 256, causing weird brightness jumps', 'It doubles the voltage to 10V', 'It compiles as zero'], correctPredictionIndex: 0, explanation: 'analogWrite() only uses the low 8 bits (0–255), so values above 255 wrap around.' },
    ],
    quiz: [
      { question: 'What does map(512, 0, 1023, 0, 255) return approximately?', juniorQuestion: 'If the knob is halfway, what brightness do we get?', options: ['~127', '~255', '~512'], correctIndex: 0, why: '512 is about 50% of 1023, so it maps to ~50% of 255.' },
      { question: 'Which pins read the potentiometer and drive the LED here?', juniorQuestion: 'Which pin reads the knob?', options: ['A0 reads pot, D9 drives LED', 'D2 reads pot, A0 drives LED', 'GND reads pot'], correctIndex: 0, why: 'A0 is an analog input; D9 is a PWM output.' },
      { question: 'What happens to brightness when POT1 is at 0%?', juniorQuestion: 'When the knob is at zero, what does the LED do?', options: ['OFF', 'Full bright', 'Blinking'], correctIndex: 0, why: 'map() outputs 0, giving 0% PWM duty cycle.' },
    ],
  }),
  buildLesson({
    number: 21,
    level: 2,
    title: 'RGB Mood Lamp Dial',
    juniorTitle: 'Rainbow Color Dial!',
    summary: 'Turn a potentiometer to sweep an RGB LED through Red, Yellow, Green, Cyan, Blue, and Purple.',
    aim: 'Divide POT1’s 0–1023 range into smooth color zones using if / else-if conditions and PWM outputs on D9, D10, and D11.',
    juniorAim: 'Spin the knob to pick your favorite mood lamp color!',
    whatYouLearn: ['Multi-zone threshold logic with if / else if', 'Combining analog input with 3 PWM channels', 'Designing interactive mood lighting'],
    circuit: potRgbCircuit(21),
    code: `// Experiment 21: RGB Mood Lamp Dial
const int POT = A0;
const int R = 9;
const int G = 10;
const int B = 11;

void setup() {
  pinMode(R, OUTPUT);
  pinMode(G, OUTPUT);
  pinMode(B, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int v = analogRead(POT);
  if (v < 256) {
    analogWrite(R, 255); analogWrite(G, 0); analogWrite(B, 0);
  } else if (v < 512) {
    analogWrite(R, 255); analogWrite(G, 200); analogWrite(B, 0);
  } else if (v < 768) {
    analogWrite(R, 0); analogWrite(G, 255); analogWrite(B, 100);
  } else {
    analogWrite(R, 80); analogWrite(G, 0); analogWrite(B, 255);
  }
  delay(100);
}`,
    codeLines: [
      { line: 'int v = analogRead(POT);', explain: 'Reads current knob position (0–1023).' },
      { line: 'if (v < 256) ... else if ...', explain: 'Splits the dial into 4 distinct color zones.' },
      { line: 'analogWrite(R/G/B, ...)', explain: 'Updates all three RGB channels simultaneously.' },
    ],
    runExpectation: 'As you drag POT1 across 0%→100%, RGB1 jumps between Red, Yellow, Mint Green, and Purple.',
    runWhy: 'Each 256-step quarter of the 0–1023 dial activates a different RGB color combination.',
    tasks: [
      { title: 'Predict quarter zone 3', changePrompt: 'Set POT1 to roughly 65% (~665).', juniorChangePrompt: 'Turn the knob a bit past halfway.', predictQuestion: 'Which branch matches v = 665?', predictOptions: ['Mint Green (512–767)', 'Red (<256)', 'Purple (768–1023)'], correctPredictionIndex: 0, explanation: '665 is greater than 512 and less than 768.' },
      { title: 'Add Cyan', changePrompt: 'Swap the last color to R=0, G=255, B=255.', juniorChangePrompt: 'Try the Cyan color block!', predictQuestion: 'Which two LEDs inside RGB1 light up for Cyan?', predictOptions: ['Green and Blue', 'Red and Green', 'Red and Blue'], correctPredictionIndex: 0, explanation: 'Green + Blue additive light makes Cyan.' },
      { title: 'Shared resistor count', changePrompt: 'Check why 3 resistors are required.', juniorChangePrompt: 'Count the resistors next to the rainbow light.', predictQuestion: 'Why does RGB1 need 3 separate 220 Ω resistors?', predictOptions: ['Red, Green, and Blue each need current limiting', 'To boost 5V to 12V', 'Only Blue needs one'], correctPredictionIndex: 0, explanation: 'Each internal diode conducts separately and needs its own resistor.' },
    ],
    quiz: [
      { question: 'How many PWM channels drive an RGB LED?', juniorQuestion: 'How many color pins does the rainbow light use?', options: ['3 (R, G, B)', '1', '6'], correctIndex: 0, why: 'Each color channel needs independent brightness control.' },
      { question: 'If v = 100 in the sketch, which color shows?', juniorQuestion: 'When the knob is near 0, what color glows?', options: ['Red', 'Yellow', 'Purple'], correctIndex: 0, why: '100 < 256 matches the first if branch (Red).' },
      { question: 'What connects to the longest common-cathode pin of RGB1?', juniorQuestion: 'Where does the shared leg connect?', options: ['GND', '5V', 'A0'], correctIndex: 0, why: 'Common cathode shares the negative ground return.' },
    ],
  }),
  buildLesson({
    number: 22,
    level: 2,
    title: 'Light Sensor (LDR)',
    juniorTitle: 'Measure Room Brightness!',
    summary: 'Build an LDR voltage divider on A0 and log light levels to the Serial Monitor.',
    aim: 'Wire a photoresistor (LDR) with a 10 kΩ pull-down resistor to create a light-sensing voltage divider feeding A0.',
    juniorAim: 'Learn how a light-eye sensor turns sunshine and shadows into numbers!',
    whatYouLearn: ['How a photoresistor (LDR) changes resistance with light', 'Building a voltage divider with a 10 kΩ resistor', 'Reading analog light values safely on A0'],
    circuit: ldrCircuit(22, false),
    simulatorStatus: 'supported',
    code: `// Experiment 22: Light Sensor (LDR)
const int LDR_PIN = A0;

void setup() {
  Serial.begin(9600);
  Serial.println("LDR Light Monitor Ready");
}

void loop() {
  int lightLevel = analogRead(LDR_PIN);
  Serial.print("Light reading: ");
  Serial.println(lightLevel);
  if (lightLevel < 400) {
    Serial.println("Status: DARK");
  } else {
    Serial.println("Status: BRIGHT");
  }
  delay(500);
}`,
    codeLines: [
      { line: 'int lightLevel = analogRead(LDR_PIN);', explain: 'Reads voltage across the 10 kΩ resistor in the LDR divider.' },
      { line: 'if (lightLevel < 400)', explain: 'Classifies the environment as dark vs bright using a threshold.' },
    ],
    runExpectation: 'Serial Monitor prints light readings and classifies them as DARK (< 400) or BRIGHT (>= 400). (Real hardware responds dynamically as you cover the LDR.)',
    runWhy: 'More light lowers LDR resistance, raising voltage on A0; darkness raises LDR resistance, lowering voltage on A0.',
    tasks: [
      { title: 'Why the 10 kΩ resistor?', changePrompt: 'Inspect R1 between LDR1 pin 2 and GND.', juniorChangePrompt: 'Look at the 10 kΩ resistor next to the light eye.', predictQuestion: 'What does R1 do in an LDR circuit?', predictOptions: ['Completes a voltage divider so A0 changes voltage', 'Makes the LDR glow', 'Acts as a battery'], correctPredictionIndex: 0, explanation: 'An LDR alone only changes resistance; pairing it with a fixed resistor converts resistance to measurable voltage.' },
      { title: 'Raise the threshold', changePrompt: 'Change 400 to 700 in the sketch.', juniorChangePrompt: 'Imagine making the cutoff number bigger (700).', predictQuestion: 'When the cutoff rises to 700, when does it print DARK?', predictOptions: ['Earlier, even in dim indoor light', 'Only in pitch blackness', 'Never'], correctPredictionIndex: 0, explanation: 'Any reading below 700 now triggers DARK.' },
      { title: 'Cover the LDR prediction', changePrompt: 'Imagine shading a real LDR with your hand.', juniorChangePrompt: 'Pretend you put your hand over the light eye!', predictQuestion: 'In our 5V-top divider, what happens when it gets dark?', predictOptions: ['LDR resistance rises, so A0 reading drops', 'A0 jumps to 1023', 'Voltage flips negative'], correctPredictionIndex: 0, explanation: 'Higher top resistance drops less voltage across the bottom 10 kΩ resistor.' },
    ],
    quiz: [
      { question: 'What happens to an LDR’s resistance when bright light hits it?', juniorQuestion: 'When sunlight hits an LDR, does resistance go up or down?', options: ['Resistance decreases', 'Resistance increases', 'Never changes'], correctIndex: 0, why: 'Photons free charge carriers in the cadmium sulfide surface, lowering resistance.' },
      { question: 'Which fixed resistor pairs nicely with a typical LDR?', juniorQuestion: 'Which helper resistor matches the light sensor?', options: ['10 kΩ', '1 Ω', '100 Ω'], correctIndex: 0, why: '10 kΩ sits right in the middle of a typical LDR’s dark/light resistance range.' },
      { question: 'Which Arduino pin type reads an LDR voltage divider?', juniorQuestion: 'What pin type listens to the LDR?', options: ['Analog input (A0)', 'GND', '5V'], correctIndex: 0, why: 'Analog pins measure continuous voltage levels between 0V and 5V.' },
    ],
  }),
  buildLesson({
    number: 23,
    level: 2,
    title: 'Auto Night Lamp',
    juniorTitle: 'Automatic Night Light!',
    summary: 'Switch on a PWM night-lamp LED automatically whenever the room gets dark.',
    aim: 'Combine the LDR voltage divider on A0 with a night-lamp LED on PWM pin D9 that turns ON automatically below a darkness threshold.',
    juniorAim: 'Build a smart lamp that wakes up by itself at bedtime!',
    whatYouLearn: ['Closed-loop sensor-to-actuator control', 'Threshold hysteresis concepts to prevent flicker', 'Driving an indicator lamp based on ambient light'],
    circuit: ldrCircuit(23, true),
    simulatorStatus: 'supported',
    code: `// Experiment 23: Auto Night Lamp
const int LDR_PIN = A0;
const int LAMP_PIN = 9;

void setup() {
  pinMode(LAMP_PIN, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int level = analogRead(LDR_PIN);
  if (level < 400) {
    analogWrite(LAMP_PIN, 220);
    Serial.println("Dark -> Lamp ON");
  } else {
    analogWrite(LAMP_PIN, 0);
    Serial.println("Bright -> Lamp OFF");
  }
  delay(300);
}`,
    codeLines: [
      { line: 'if (level < 400) analogWrite(LAMP_PIN, 220);', explain: 'Lights the lamp warmly whenever ambient light drops below 400.' },
      { line: 'else analogWrite(LAMP_PIN, 0);', explain: 'Saves power by turning the lamp OFF in daylight.' },
    ],
    runExpectation: 'Serial Monitor reports Dark/Bright status and drives pin D9 ON below 400 or OFF above 400.',
    runWhy: 'Combining a sensor input (A0) with an output actuator (D9) creates an automatic feedback system.',
    tasks: [
      { title: 'Add hysteresis', changePrompt: 'Think about turning ON below 350 and OFF above 450.', juniorChangePrompt: 'Why add a small gap between ON and OFF numbers?', predictQuestion: 'What problem does a gap (hysteresis) solve?', predictOptions: ['Prevents flickering right around the threshold', 'Makes light blue', 'Doubles battery voltage'], correctPredictionIndex: 0, explanation: 'Hysteresis stops tiny noise fluctuations from rapidly toggling the lamp.' },
      { title: 'Soft night-light mode', changePrompt: 'Change 220 to 80 for a gentle bedroom glow.', juniorChangePrompt: 'Lower 220 down to 80 for a sleepy light!', predictQuestion: 'How does the lamp brightness change?', predictOptions: ['Much dimmer warm glow', 'Blindingly bright', 'Blinks fast'], correctPredictionIndex: 0, explanation: '80 / 255 is roughly 31% duty cycle.' },
      { title: 'Invert for daytime sign', changePrompt: 'Think about swapping 220 and 0.', juniorChangePrompt: 'What if we switched ON and OFF?', predictQuestion: 'When would the LED glow after swapping?', predictOptions: ['When the room is bright', 'When the room is dark', 'Never'], correctPredictionIndex: 0, explanation: 'Swapping outputs activates the LED in the bright branch.' },
    ],
    quiz: [
      { question: 'What real-world device works just like Exp 23?', juniorQuestion: 'What outside uses a light sensor to turn ON at night?', options: ['Automatic streetlights', 'Keyboard spacebar', 'USB cable'], correctIndex: 0, why: 'Streetlights automatically illuminate when dusk lowers ambient light.' },
      { question: 'Why is pin 9 a great choice for LAMP_PIN?', juniorQuestion: 'Why put the night lamp on pin 9?', options: ['It supports PWM dimming with analogWrite()', 'It is only a ground pin', 'It outputs 12V'], correctIndex: 0, why: 'Pin 9 lets you adjust night-lamp brightness smoothly.' },
      { question: 'What happens if the LDR disconnects from 5V?', juniorQuestion: 'If the LDR loses 5V, what does the lamp do?', options: ['A0 pulls to 0 via 10 kΩ, keeping lamp ON', 'Lamp explodes', 'A0 jumps to 1023'], correctIndex: 0, why: 'The pull-down resistor drags A0 to 0V, which is < 400.' },
    ],
  }),
  buildLesson({
    number: 24,
    level: 2,
    title: 'Temperature Sensor (DHT22)',
    juniorTitle: 'Read Room Temperature!',
    summary: 'Learn DHT22 wiring and how Arduino reads temperature (°C) and humidity (%) over one digital wire.',
    aim: 'Wire a DHT22 sensor to 5V, D4, and GND plus a status LED on D13, and study the DHT22 reading sketch.',
    juniorAim: 'Connect a weather sensor to measure how warm the room is!',
    whatYouLearn: ['Wiring 3-pin digital climate sensors (VCC, DATA, GND)', 'Understanding °C and relative humidity (%)', 'Why digital sensors use libraries instead of analogRead()'],
    circuit: dhtCircuit(24, false),
    simulatorStatus: 'supported',
    code: `// Experiment 24: DHT22 Temperature Sensor (Hardware Preview)
// Real hardware uses: #include <DHT.h>
const int DHT_PIN = 4;
const int LED_PIN = 13;

void setup() {
  pinMode(LED_PIN, OUTPUT);
  Serial.begin(9600);
  Serial.println("DHT22 ready on D4 (needs DHT library on real Uno)");
}

void loop() {
  // Simulated sample reading for preview:
  int tempC = 24;
  int humPct = 55;
  Serial.print("Temp: ");
  Serial.print(tempC);
  Serial.print(" C | Humidity: ");
  Serial.print(humPct);
  Serial.println(" %");
  digitalWrite(LED_PIN, HIGH);
  delay(500);
  digitalWrite(LED_PIN, LOW);
  delay(1500);
}`,
    codeLines: [
      { line: 'const int DHT_PIN = 4;', explain: 'Digital pin carrying the single-wire DHT22 data stream.' },
      { line: 'Serial.print("Temp: "); ...', explain: 'Prints structured temperature and humidity values.' },
      { line: 'delay(1500);', explain: 'DHT22 can only be sampled once every ~2 seconds.' },
    ],
    runExpectation: 'Preview sketch prints sample temperature (24 °C) and humidity (55 %) every 2 seconds while blinking status LED1.',
    runWhy: 'On real hardware, the DHT library decodes timed microsecond pulses on D4 into real temperature and humidity.',
    tasks: [
      { title: 'Why 2-second interval?', changePrompt: 'Look at the total delay (500 + 1500 = 2000 ms).', juniorChangePrompt: 'Count the total wait time inside loop().', predictQuestion: 'Why wait 2 seconds between DHT22 reads?', predictOptions: ['The DHT22 hardware needs ~2s between measurements', 'Arduino is slow', 'LED gets tired'], correctPredictionIndex: 0, explanation: 'Polling a DHT22 faster than 0.5 Hz returns stale or NaN readings.' },
      { title: 'Check pin count', changePrompt: 'Inspect DHT1 pins on the reference diagram.', juniorChangePrompt: 'Count the pins on DHT1!', predictQuestion: 'Which pin sends temperature data to the Arduino?', predictOptions: ['DATA (to D4)', 'GND', 'VCC'], correctPredictionIndex: 0, explanation: 'DATA transmits serial digital packets to D4.' },
      { title: 'Convert °C to °F mentally', changePrompt: 'Use F = C * 9 / 5 + 32 for 25 °C.', juniorChangePrompt: 'Learn that 25 °C is a warm sunny room!', predictQuestion: 'What is 25 °C in Fahrenheit?', predictOptions: ['77 °F', '32 °F', '100 °F'], correctPredictionIndex: 0, explanation: '(25 × 9 / 5) + 32 = 45 + 32 = 77 °F.' },
    ],
    quiz: [
      { question: 'What two environmental values does a DHT22 measure?', juniorQuestion: 'What does the DHT22 weather sensor measure?', options: ['Temperature and Humidity', 'Distance and Light', 'Sound and Voltage'], correctIndex: 0, why: 'DHT stands for Digital Humidity and Temperature.' },
      { question: 'Which Arduino pin reads DHT1 DATA in this circuit?', juniorQuestion: 'Where is DHT1 DATA wired?', options: ['D4', 'A5', 'GND'], correctIndex: 0, why: 'DHT22 uses digital single-wire communication on D4.' },
      { question: 'What is the maximum recommended polling rate for DHT22?', juniorQuestion: 'How often should you ask DHT22 for a new reading?', options: ['About once every 2 seconds', '100 times per second', 'Once an hour'], correctIndex: 0, why: 'The internal ADC and sensor element refresh every ~2 seconds.' },
    ],
  }),
  buildLesson({
    number: 25,
    level: 2,
    title: 'Temp Threshold Alarm',
    juniorTitle: 'Overheat Warning Alarm!',
    summary: 'Trigger a red warning LED and piezo buzzer whenever temperature exceeds a safe limit.',
    aim: 'Combine DHT22 wiring (D4) with an alert LED (D13) and buzzer (D8) controlled by an overheat threshold.',
    juniorAim: 'Make a loud beep and red light turn ON if the room gets too hot!',
    whatYouLearn: ['Building safety threshold alarms with if/else', 'Driving dual alert outputs (visual + audio)', 'Designing clear overheat warning messages'],
    circuit: dhtCircuit(25, true),
    simulatorStatus: 'supported',
    code: `// Experiment 25: Temp Threshold Alarm (Preview)
const int LED_PIN = 13;
const int BZ_PIN = 8;
const int THRESHOLD_C = 30;

void setup() {
  pinMode(LED_PIN, OUTPUT);
  pinMode(BZ_PIN, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int tempC = 32; // Try changing below 30!
  if (tempC >= THRESHOLD_C) {
    digitalWrite(LED_PIN, HIGH);
    tone(BZ_PIN, 1000);
    Serial.println("ALARM: Over temperature!");
  } else {
    digitalWrite(LED_PIN, LOW);
    noTone(BZ_PIN);
    Serial.println("Normal temperature");
  }
  delay(800);
}`,
    codeLines: [
      { line: 'const int THRESHOLD_C = 30;', explain: 'Defines the safe upper temperature limit in Celsius.' },
      { line: 'if (tempC >= THRESHOLD_C)', explain: 'Triggers both LED1 and buzzer BZ1 when limit is reached.' },
      { line: 'noTone(BZ_PIN);', explain: 'Silences the alarm once temperature returns to normal.' },
    ],
    runExpectation: 'Because tempC is 32 (>= 30), LED1 lights up, BZ1 beeps at 1000 Hz, and Serial prints "ALARM: Over temperature!".',
    runWhy: 'Combining >= comparison with dual outputs guarantees immediate visual and audio warning.',
    tasks: [
      { title: 'Cool it down', changePrompt: 'Change int tempC = 32; to int tempC = 22; and re-run.', juniorChangePrompt: 'Lower tempC below 30 and check what happens!', predictQuestion: 'What happens to the LED and buzzer?', predictOptions: ['Both turn OFF and Serial prints Normal', 'Buzzer gets louder', 'LED blinks red'], correctPredictionIndex: 0, explanation: '22 < 30 enters the else branch, silencing the alarm.' },
      { title: 'Raise alarm threshold', changePrompt: 'Set THRESHOLD_C to 35 while keeping tempC at 32.', juniorChangePrompt: 'Make the alarm limit higher than 32.', predictQuestion: 'Does the alarm sound?', predictOptions: ['No, 32 is below 35', 'Yes, always', 'Only LED turns on'], correctPredictionIndex: 0, explanation: 'Comparison compares live temp against the configured limit.' },
      { title: 'Why both LED and buzzer?', changePrompt: 'Consider noisy rooms or users with hearing loss.', juniorChangePrompt: 'Think about why fire alarms flash AND beep.', predictQuestion: 'Why use both light and sound for warnings?', predictOptions: ['Redundant alerts are safer and more accessible', 'Buzzers need LEDs to run', 'Arduino requires both'], correctPredictionIndex: 0, explanation: 'Combining visual and audio alerts ensures no one misses the warning.' },
    ],
    quiz: [
      { question: 'Which operator checks "greater than or equal to"?', juniorQuestion: 'Which symbol means "same or bigger"?', options: ['>=', '<=', '=='], correctIndex: 0, why: '>= evaluates true when the left value is greater than or equal to the right.' },
      { question: 'Which command stops a buzzer started with tone()?', juniorQuestion: 'How do we stop the buzzer beep?', options: ['noTone(pin)', 'analogWrite(0)', 'stopSound()'], correctIndex: 0, why: 'noTone(pin) disconnects the hardware timer tone from that pin.' },
      { question: 'What real device uses a temp threshold alarm?', juniorQuestion: 'Where do we find temperature alarms in daily life?', options: ['Server racks and incubators', 'Wooden rulers', 'Scissors'], correctIndex: 0, why: 'Equipment monitors trigger alarms when overheating risks damage.' },
    ],
  }),
  buildLesson({
    number: 26,
    level: 2,
    title: 'Musical Tone Scale',
    juniorTitle: 'Play a Musical Scale!',
    summary: 'Play C-D-E-F-G-A-B-C notes on a piezo buzzer using tone() frequencies.',
    aim: 'Store note frequencies (Hz) in an array and step through a classic C major musical scale on pin D8.',
    juniorAim: 'Turn your Arduino and buzzer into a mini musical keyboard!',
    whatYouLearn: ['Storing frequencies in an integer array', 'Generating exact musical pitches with tone(pin, freq)', 'Looping through array elements with a for loop'],
    circuit: buzzerCircuit(26, 'D8'),
    code: `// Experiment 26: Musical Tone Scale
const int BZ_PIN = 8;
int notes[8] = {262, 294, 330, 349, 392, 440, 494, 523};

void setup() {
  Serial.begin(9600);
}

void loop() {
  for (int i = 0; i < 8; i++) {
    tone(BZ_PIN, notes[i]);
    Serial.print("Note Hz: ");
    Serial.println(notes[i]);
    delay(350);
  }
  noTone(BZ_PIN);
  delay(600);
}`,
    codeLines: [
      { line: 'int notes[8] = {262, ... 523};', explain: 'C4 to C5 frequencies measured in Hertz (cycles per second).' },
      { line: 'tone(BZ_PIN, notes[i]);', explain: 'Plays the i-th musical pitch from the array.' },
      { line: 'noTone(BZ_PIN); delay(600);', explain: 'Pauses briefly between each scale run.' },
    ],
    runExpectation: 'BZ1 plays an ascending musical scale (Do–Re–Mi–Fa–Sol–La–Ti–Do) while printing each note frequency in Hz.',
    runWhy: 'Sound pitch depends on frequency: higher Hz vibrates the piezo disc faster, making higher notes.',
    tasks: [
      { title: 'Double the tempo', changePrompt: 'Change delay(350) to delay(180).', juniorChangePrompt: 'Lower each Wait block to 180 ms!', predictQuestion: 'How does the melody sound?', predictOptions: ['Twice as fast', 'Lower pitched', 'Backwards'], correctPredictionIndex: 0, explanation: 'Delay changes rhythm/speed, not pitch frequency.' },
      { title: 'Higher pitch check', changePrompt: 'Compare 262 Hz (C4) and 523 Hz (C5).', juniorChangePrompt: 'Compare the low note 262 with the high note 523!', predictQuestion: 'What happens to pitch when you double a note’s Hz?', predictOptions: ['It jumps up one full octave', 'It gets quieter', 'It stops'], correctPredictionIndex: 0, explanation: 'Doubling frequency raises any musical note by exactly one octave.' },
      { title: 'Array indexing', changePrompt: 'Check the first element notes[0].', juniorChangePrompt: 'Find the very first number in notes[].', predictQuestion: 'In C++, what is the index of the first item in an array?', predictOptions: ['0', '1', '8'], correctPredictionIndex: 0, explanation: 'C++ arrays are zero-indexed, so 8 items live at indexes 0 through 7.' },
    ],
    quiz: [
      { question: 'What unit measures sound frequency in tone()?', juniorQuestion: 'What do the letters Hz stand for?', options: ['Hertz (cycles per second)', 'Volts', 'Ohms'], correctIndex: 0, why: 'Hertz counts how many wave cycles occur every second.' },
      { question: 'Which frequency is concert A4?', juniorQuestion: 'Which note number is famous A4?', options: ['440 Hz', '100 Hz', '9600 Hz'], correctIndex: 0, why: 'Standard tuning defines A4 as 440 Hz.' },
      { question: 'Does a longer delay() change pitch or note length?', juniorQuestion: 'What does Wait change in a song?', options: ['Note duration (rhythm)', 'Pitch', 'Volume'], correctIndex: 0, why: 'Pitch comes from Hz; delay() sets how long each note plays.' },
    ],
  }),
  buildLesson({
    number: 27,
    level: 2,
    title: 'Siren Frequency Sweep',
    juniorTitle: 'Build a Police Siren!',
    summary: 'Sweep buzzer pitch smoothly up and down using nested for loops.',
    aim: 'Ramp tone() continuously between 500 Hz and 1200 Hz and back down to synthesize a smooth siren alert.',
    juniorAim: 'Make your buzzer sweep up and down like a rescue truck siren!',
    whatYouLearn: ['Continuous frequency sweeping with for loops', 'Combining smooth steps with short delays', 'Creating recognizable audio alerts'],
    circuit: buzzerCircuit(27, 'D8'),
    code: `// Experiment 27: Siren Frequency Sweep
const int BZ_PIN = 8;

void setup() {
  Serial.begin(9600);
  Serial.println("Siren sweep running...");
}

void loop() {
  for (int f = 500; f <= 1200; f += 35) {
    tone(BZ_PIN, f);
    delay(25);
  }
  for (int f = 1200; f >= 500; f -= 35) {
    tone(BZ_PIN, f);
    delay(25);
  }
}`,
    codeLines: [
      { line: 'for (int f = 500; f <= 1200; f += 35)', explain: 'Rises smoothly from 500 Hz to 1200 Hz.' },
      { line: 'for (int f = 1200; f >= 500; f -= 35)', explain: 'Drops smoothly back to 500 Hz.' },
    ],
    runExpectation: 'BZ1 produces a rising-and-falling siren sound continuously.',
    runWhy: 'Small 35 Hz frequency jumps every 25 ms blend together into a smooth glissando.',
    tasks: [
      { title: 'Wider siren range', changePrompt: 'Change 1200 to 1800 in both loops.', juniorChangePrompt: 'Try a higher beep tone block!', predictQuestion: 'How does the top of the siren sound?', predictOptions: ['Much higher pitched', 'Lower pitched', 'Silent'], correctPredictionIndex: 0, explanation: '1800 Hz is noticeably shriller than 1200 Hz.' },
      { title: 'Make it stepped', changePrompt: 'Change step 35 to 175 and delay(25) to delay(120).', juniorChangePrompt: 'Use bigger waits between tones.', predictQuestion: 'How does the sweep change?', predictOptions: ['Discrete stair-step beeps instead of smooth', 'Completely silent', 'Single flat note'], correctPredictionIndex: 0, explanation: 'Larger steps and slower pauses make individual tones audible.' },
      { title: 'Quiet button idea', changePrompt: 'Think about gating the siren with a button.', juniorChangePrompt: 'Imagine only playing the siren when needed!', predictQuestion: 'Which function turns the siren off completely?', predictOptions: ['noTone(BZ_PIN)', 'Serial.end()', 'pinMode(8, INPUT)'], correctPredictionIndex: 0, explanation: 'noTone() immediately stops the square wave output.' },
    ],
    quiz: [
      { question: 'What makes a siren sound smooth rather than choppy?', juniorQuestion: 'How do we make a siren glide smoothly?', options: ['Small frequency steps with short delays', 'Huge delays', 'One single frequency'], correctIndex: 0, why: 'Tiny Hz increments every few milliseconds glide smoothly to the ear.' },
      { question: 'In the loop f += 35, what does += mean?', juniorQuestion: 'What does f += 35 do?', options: ['Add 35 to f each time', 'Multiply f by 35', 'Set f equal to 35'], correctIndex: 0, why: '+= is shorthand for f = f + 35.' },
      { question: 'What is the lowest frequency played by this siren?', juniorQuestion: 'What is the lowest beep number in the code?', options: ['500 Hz', '0 Hz', '1200 Hz'], correctIndex: 0, why: 'The sweep starts at 500 Hz and returns down to 500 Hz.' },
    ],
  }),
  buildLesson({
    number: 28,
    level: 2,
    title: 'Seven-Segment Counter',
    juniorTitle: 'Count Digits with Lights!',
    summary: 'Wire a real 7-segment LED display and drive segments A–G to count digits 0–9.',
    aim: 'Connect a common-cathode 7-segment display (SEG1) to D2–D8 and GND, then light segments A–G in patterns for digits 0–9.',
    juniorAim: 'Light up glowing bars on a real number display to count from 0 to 9!',
    whatYouLearn: ['How segments A–G form numerals 0–9', 'Common-cathode vs common-anode displays', 'Using bit masks to drive 7 segments cleanly'],
    circuit: sevenSegCircuit(28),
    simulatorStatus: 'supported',
    code: `// Experiment 28: Seven-Segment Counter (0-9 Live)
const int SEG_PINS[7] = {2, 3, 4, 5, 6, 7, 8}; // A..G
const int DIGITS[10] = {63, 6, 91, 79, 102, 109, 125, 7, 127, 111};
int digit = 0;

void setup() {
  for (int i = 0; i < 7; i++) pinMode(SEG_PINS[i], OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int mask = DIGITS[digit];
  for (int b = 0; b < 7; b++) {
    digitalWrite(SEG_PINS[b], ((mask >> b) & 1) ? HIGH : LOW);
  }
  Serial.print("Digit: ");
  Serial.println(digit);
  digit = (digit + 1) % 10;
  delay(700);
}`,
    codeLines: [
      { line: 'const int DIGITS[10] = {63, 6, 91, ...};', explain: 'Stores 7-bit segment patterns (bit 0 = A through bit 6 = G) for digits 0–9.' },
      { line: 'digit = (digit + 1) % 10;', explain: 'Wraps cleanly from 9 back to 0 using modulo (%).' },
    ],
    runExpectation: 'SEG1 lights up live digits 0 through 9 in sequence while Serial Monitor prints each decimal digit.',
    runWhy: 'Each bit in the mask turns one specific bar segment (A–G) ON or OFF.',
    tasks: [
      { title: 'Read digit 5', changePrompt: 'Compute binary for 5 (4 + 1).', juniorChangePrompt: 'Which two lights shine for number 5 (1 + 4)?', predictQuestion: 'Which bits are ON for digit 5?', predictOptions: ['Bit 0 (1) and Bit 2 (4)', 'All 4 LEDs', 'Only Bit 3 (8)'], correctPredictionIndex: 0, explanation: 'In binary, 5 = 0101 (4 + 1).' },
      { title: 'Modulo wrap', changePrompt: 'Check (9 + 1) % 10.', juniorChangePrompt: 'What number comes after 9 on a clock?', predictQuestion: 'What does 10 % 10 evaluate to?', predictOptions: ['0', '1', '10'], correctPredictionIndex: 0, explanation: 'The remainder when dividing 10 by 10 is 0.' },
      { title: 'Segment resistor rule', changePrompt: 'Count resistors on a real 7-segment display.', juniorChangePrompt: 'How many helper resistors does a real digit screen need?', predictQuestion: 'Why put resistors on each segment pin?', predictOptions: ['Each segment is an LED that needs current limiting', 'To store the number', 'Only decimal point needs one'], correctPredictionIndex: 0, explanation: 'Inside a 7-segment package are 7 (or 8) individual LEDs.' },
    ],
    quiz: [
      { question: 'How many LED bar segments form a standard 7-segment digit?', juniorQuestion: 'How many little light bars draw the number 8?', options: ['7 (labeled A–G)', '4', '12'], correctIndex: 0, why: 'Segments A through G draw all digits 0–9 (plus optional DP decimal dot).' },
      { question: 'Which digit lights ALL seven segments?', juniorQuestion: 'Which number turns ON every bar?', options: ['8', '1', '0'], correctIndex: 0, why: 'The numeral 8 uses top, middle, bottom, and all four side segments.' },
      { question: 'What does % (modulo) do in digit = (digit + 1) % 10?', juniorQuestion: 'What does % 10 do when we reach 10?', options: ['Wraps back to 0', 'Stops the program', 'Doubles the number'], correctIndex: 0, why: 'Modulo returns the remainder after division.' },
    ],
  }),
  buildLesson({
    number: 29,
    level: 2,
    title: 'Button Dice Display',
    juniorTitle: 'Electronic Dice Roller!',
    summary: 'Generate random dice rolls (1–6) and show the rolled value on Serial Monitor and output LEDs.',
    aim: 'Use random(1, 7) to roll a fair 6-sided digital die and display the pattern on indicator LEDs.',
    juniorAim: 'Roll a magic electronic die from 1 to 6!',
    whatYouLearn: ['Generating random numbers with random(min, max)', 'Seeding randomness with randomSeed(analogRead(A0))', 'Displaying numeric outcomes with LEDs and Serial'],
    circuit: multiLedCircuit(29, 3),
    simulatorStatus: 'supported',
    code: `// Experiment 29: Electronic Dice Roller (Preview)
const int LEDS[3] = {8, 9, 10};

void setup() {
  for (int i = 0; i < 3; i++) pinMode(LEDS[i], OUTPUT);
  Serial.begin(9600);
  randomSeed(analogRead(A0));
}

void loop() {
  int roll = random(1, 7);
  Serial.print("Dice rolled: ");
  Serial.println(roll);
  for (int b = 0; b < 3; b++) {
    digitalWrite(LEDS[b], ((roll >> b) & 1) ? HIGH : LOW);
  }
  delay(1200);
}`,
    codeLines: [
      { line: 'random(1, 7)', explain: 'Returns an integer from 1 up to (but not including) 7.' },
      { line: 'randomSeed(analogRead(A0));', explain: 'Seeds the random generator so each run differs.' },
    ],
    runExpectation: 'Every 1.2 seconds, Arduino rolls a number 1–6, prints it to Serial Monitor, and shows it in binary on D8–D10.',
    runWhy: 'In Arduino C++, random(min, max) has an inclusive lower bound and exclusive upper bound.',
    tasks: [
      { title: 'Check upper bound', changePrompt: 'Look at random(1, 7).', juniorChangePrompt: 'Why is the second number 7 instead of 6?', predictQuestion: 'Can random(1, 7) ever return 7?', predictOptions: ['No, 7 is exclusive so max is 6', 'Yes, rarely', 'Only on reset'], correctPredictionIndex: 0, explanation: 'Arduino random(min, max) returns values in [min, max - 1].' },
      { title: 'Roll a 10-sided die', changePrompt: 'Imagine changing random(1, 7) to random(1, 11).', juniorChangePrompt: 'What would random(1, 11) roll?', predictQuestion: 'What range does random(1, 11) produce?', predictOptions: ['1 through 10', '1 through 11', '0 through 10'], correctPredictionIndex: 0, explanation: 'Lower bound 1 inclusive, upper bound 11 exclusive.' },
      { title: 'Why 3 LEDs hold 6?', changePrompt: 'Calculate 2^3 - 1.', juniorChangePrompt: 'Count how many patterns 3 lights can make!', predictQuestion: 'What is the highest number 3 binary bits can represent?', predictOptions: ['7 (111)', '3', '10'], correctPredictionIndex: 0, explanation: '3 bits cover 0 through 7, easily holding dice rolls 1–6.' },
    ],
    quiz: [
      { question: 'Which call rolls numbers 1, 2, 3, 4, 5, or 6?', juniorQuestion: 'Which code rolls a fair 6-sided die?', options: ['random(1, 7)', 'random(1, 6)', 'random(0, 6)'], correctIndex: 0, why: 'The upper bound in random() is exclusive.' },
      { question: 'Why call randomSeed() inside setup()?', juniorQuestion: 'Why use randomSeed()?', options: ['To vary the roll sequence on each startup', 'To slow down LEDs', 'To clear Serial Monitor'], correctIndex: 0, why: 'Without seeding, pseudo-random numbers repeat the same sequence after reset.' },
      { question: 'How is 6 written in 3-bit binary?', juniorQuestion: 'Which two bits make 6 (4 + 2)?', options: ['110', '001', '011'], correctIndex: 0, why: '4 + 2 + 0 = 6 (binary 110).' },
    ],
  }),
  buildLesson({
    number: 30,
    level: 2,
    title: 'Analog Voltmeter',
    juniorTitle: 'Measure Real Voltage!',
    summary: 'Convert raw analogRead() values into exact 0.00V–5.00V readings on the Serial Monitor.',
    aim: 'Use floating-point math (raw * 5.0 / 1023.0) to transform potentiometer A0 readings into real DC voltage.',
    juniorAim: 'Turn your Arduino into a real voltage measuring tool!',
    whatYouLearn: ['Converting ADC counts to real volts using float math', 'Why 5.0 and 1023.0 avoid integer truncation', 'Building your first Arduino test instrument'],
    circuit: potCircuit(30, false),
    code: `// Experiment 30: Analog Voltmeter
const int VOLT_PIN = A0;

void setup() {
  Serial.begin(9600);
  Serial.println("Arduino DC Voltmeter (0-5V)");
}

void loop() {
  int raw = analogRead(VOLT_PIN);
  float volts = raw * (5.0 / 1023.0);
  Serial.print("Raw: ");
  Serial.print(raw);
  Serial.print("  |  Voltage: ");
  Serial.print(volts);
  Serial.println(" V");
  delay(300);
}`,
    codeLines: [
      { line: 'float volts = raw * (5.0 / 1023.0);', explain: 'Converts 10-bit count into decimal volts using floating-point math.' },
      { line: 'Serial.print(volts);', explain: 'Prints the measured voltage with decimal precision.' },
    ],
    runExpectation: 'Dragging POT1 from 0% to 100% smoothly prints voltages from 0.00 V up to 5.00 V.',
    runWhy: 'Each ADC step represents 5.0 V / 1023 ≈ 0.0049 V (4.9 mV).',
    tasks: [
      { title: 'Check half voltage', changePrompt: 'Set POT1 to 50%.', juniorChangePrompt: 'Turn the knob halfway!', predictQuestion: 'What voltage does the Serial Monitor show at 50%?', predictOptions: ['~2.50 V', '~5.00 V', '~0.50 V'], correctPredictionIndex: 0, explanation: 'Half of the 5.0 V reference is 2.50 V.' },
      { title: 'Avoid integer trap', changePrompt: 'Notice we wrote 5.0 / 1023.0 instead of 5 / 1023.', juniorChangePrompt: 'Notice the ".0" decimals in 5.0 / 1023.0!', predictQuestion: 'What would integer math 5 / 1023 give in C++?', predictOptions: ['0', '0.0049', '5'], correctPredictionIndex: 0, explanation: 'Integer division drops the fractional remainder, producing 0!' },
      { title: 'Safety limit', changePrompt: 'Remember Uno A0 accepts max 5V.', juniorChangePrompt: 'Never put a 9V battery straight into A0!', predictQuestion: 'What is the maximum safe voltage directly on Uno pin A0?', predictOptions: ['5 V', '9 V', '24 V'], correctPredictionIndex: 0, explanation: 'Exceeding 5V on an Uno pin can permanently damage the ATmega328P chip.' },
    ],
    quiz: [
      { question: 'What is the voltage per step (resolution) of Uno’s 10-bit 5V ADC?', juniorQuestion: 'How tiny a voltage change can Uno spot?', options: ['~4.9 mV (0.0049 V)', '1 V', '5 V'], correctIndex: 0, why: '5 V ÷ 1023 ≈ 0.00489 V per count.' },
      { question: 'Which variable type stores decimal values like 3.25?', juniorQuestion: 'Which word lets Arduino hold decimals?', options: ['float', 'int', 'bool'], correctIndex: 0, why: 'float stores floating-point decimal numbers.' },
      { question: 'What reading corresponds to 2.5 V on Arduino Uno?', juniorQuestion: 'What number equals 2.5 V?', options: ['~512', '~255', '~1023'], correctIndex: 0, why: '2.5 V is half of 5 V, so ~512 out of 1023.' },
    ],
  }),
];
