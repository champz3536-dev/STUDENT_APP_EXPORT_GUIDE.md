import type { FullExperimentLesson } from '../types/learning';
import {
  buildLesson,
  digitalSensorCircuit,
  keypadCircuit,
  keypadLockCircuit,
  lcdCircuit,
  shiftCounterCircuit,
  shiftRegisterCircuit,
  servoCircuit,
  ultrasonicCircuit,
} from './curriculumBuilders';

export const LEVEL_3_EXPERIMENTS: FullExperimentLesson[] = [
  buildLesson({
    number: 31,
    level: 3,
    title: 'Ultrasonic Distance Read',
    juniorTitle: 'Measure Distance with Echoes!',
    summary: 'Send a 10 µs ultrasonic pulse with HC-SR04 and calculate live distance in centimeters.',
    aim: 'Wire the HC-SR04 ultrasonic sensor to 5V, TRIG (D9), ECHO (D10), and GND, then read live cm values in Serial Monitor.',
    juniorAim: 'Use invisible sound waves (like a bat!) to measure how far away objects are.',
    whatYouLearn: ['How TRIG and ECHO pins measure time-of-flight', 'Using pulseIn() to capture echo duration (µs)', 'Converting echo time to centimeters (duration * 0.034 / 2)'],
    circuit: ultrasonicCircuit(31),
    code: `// Experiment 31: Ultrasonic Distance Read
const int TRIG = 9;
const int ECHO = 10;

void setup() {
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  Serial.begin(9600);
}

void loop() {
  digitalWrite(TRIG, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  long dur = pulseIn(ECHO, HIGH, 30000);
  long cm = dur / 58;
  Serial.print("Distance: ");
  Serial.print(cm);
  Serial.println(" cm");
  delay(250);
}`,
    codeLines: [
      { line: 'delayMicroseconds(10);', explain: 'Fires the 10 µs trigger burst on D9.' },
      { line: 'long dur = pulseIn(ECHO, HIGH, 30000);', explain: 'Times how long ECHO stays HIGH (round trip in µs).' },
      { line: 'long cm = dur / 58;', explain: 'Converts round-trip sound time into distance in cm.' },
    ],
    runExpectation: 'Drag the live Distance slider on US1 (or bottom sensor bar) and watch exact cm readings update in Serial Monitor!',
    runWhy: 'Sound travels ~340 m/s (~29 µs/cm). Round-trip (there and back) takes ~58 µs per cm.',
    tasks: [
      { title: 'Why divide by 2 (or 58)?', changePrompt: 'Slide US1 to 100 cm and observe the output.', juniorChangePrompt: 'Think about a sound wave bouncing to a wall and back!', predictQuestion: 'Why do we divide the echo distance in half?', predictOptions: ['The sound wave travels to the object AND back', 'Sound moves slower in water', 'ECHO pin runs twice'], correctPredictionIndex: 0, explanation: 'pulseIn() captures the full round-trip duration.' },
      { title: 'Test close range', changePrompt: 'Drag US1 distance slider down to 15 cm.', juniorChangePrompt: 'Move the distance bar very close!', predictQuestion: 'What happens to echo duration when an object moves closer?', predictOptions: ['Duration becomes shorter', 'Duration becomes longer', 'Stays the same'], correctPredictionIndex: 0, explanation: 'Closer objects bounce sound back sooner.' },
      { title: 'Timeout safety', changePrompt: 'Notice the third argument 30000 in pulseIn().', juniorChangePrompt: 'Look at the big number 30000 in pulseIn().', predictQuestion: 'Why pass a 30000 µs timeout to pulseIn()?', predictOptions: ['Prevents hanging forever if no echo returns', 'Boosts sound volume', 'Converts cm to inches'], correctPredictionIndex: 0, explanation: '30 ms corresponds to ~5 meters, well beyond HC-SR04 range.' },
    ],
    quiz: [
      { question: 'Which HC-SR04 pin sends the starting pulse from Arduino?', juniorQuestion: 'Which pin triggers the sound wave?', options: ['TRIG', 'ECHO', 'GND'], correctIndex: 0, why: 'Arduino pulses TRIG HIGH for 10 µs to start a measurement.' },
      { question: 'What does pulseIn(ECHO, HIGH) measure?', juniorQuestion: 'What does pulseIn() count?', options: ['Echo pulse width in microseconds', 'Temperature in °C', 'Resistance in Ohms'], correctIndex: 0, why: 'It returns how many microseconds ECHO stays HIGH.' },
      { question: 'Why is HC-SR04 often compared to a bat?', juniorQuestion: 'Which animal uses sound echoes just like HC-SR04?', options: ['Bats (echolocation)', 'Goldfish', 'Butterflies'], correctIndex: 0, why: 'Both emit high-frequency sound and time the returning echo.' },
    ],
  }),
  buildLesson({
    number: 32,
    level: 3,
    title: 'Proximity Buzzer Alert',
    juniorTitle: 'Car Parking Beep Alert!',
    summary: 'Trigger warning buzzer beeps faster as an obstacle gets closer to the ultrasonic sensor.',
    aim: 'Combine HC-SR04 distance measurement (D9/D10) with a piezo buzzer (D8) that alerts when objects come inside 50 cm.',
    juniorAim: 'Beep softly when far and beep fast when something gets too close!',
    whatYouLearn: ['Mapping sensor distance to alert urgency', 'Using tiered if / else-if conditions', 'Building real-world proximity feedback'],
    circuit: ultrasonicCircuit(32, { buzzer: true }),
    code: `// Experiment 32: Proximity Buzzer Alert
const int TRIG = 9;
const int ECHO = 10;
const int BZ = 8;

void setup() {
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  Serial.begin(9600);
}

void loop() {
  digitalWrite(TRIG, LOW); delayMicroseconds(2);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  long cm = pulseIn(ECHO, HIGH, 30000) / 58;
  Serial.println(cm);
  if (cm > 0 && cm < 25) {
    tone(BZ, 1200);
    delay(120);
  } else if (cm < 60) {
    tone(BZ, 700);
    delay(150);
    noTone(BZ);
    delay(250);
  } else {
    noTone(BZ);
    delay(250);
  }
}`,
    codeLines: [
      { line: 'if (cm > 0 && cm < 25)', explain: 'Continuous high-pitch warning when very close.' },
      { line: 'else if (cm < 60)', explain: 'Medium pulsing beep at moderate distance.' },
      { line: 'else noTone(BZ);', explain: 'Stays silent when the path ahead is clear.' },
    ],
    runExpectation: 'Drag US1 below 60 cm for pulsing beeps, below 25 cm for a steady high alarm, or above 60 cm for silence.',
    runWhy: 'Distance bands change both pitch and beep spacing just like a car reverse sensor.',
    tasks: [
      { title: 'Why check cm > 0?', changePrompt: 'Look at if (cm > 0 && cm < 25).', juniorChangePrompt: 'Why check that distance is bigger than 0?', predictQuestion: 'What does cm == 0 usually mean from pulseIn timeout?', predictOptions: ['No echo returned (out of range)', 'Wall is glued inside the sensor', 'Arduino restarted'], correctPredictionIndex: 0, explanation: 'pulseIn() returns 0 on timeout, which should not trigger a close-object alarm.' },
      { title: 'Wider warning zone', changePrompt: 'Change 60 to 100 in else if (cm < 60).', juniorChangePrompt: 'Think about changing 60 to 100 cm.', predictQuestion: 'When does pulsing start now?', predictOptions: ['Much earlier at 1 meter away', 'Only at 5 cm', 'Never'], correctPredictionIndex: 0, explanation: 'Raising the outer threshold widens the caution zone.' },
      { title: 'Silence when safe', changePrompt: 'Slide US1 to 150 cm while running.', juniorChangePrompt: 'Move the distance bar far away!', predictQuestion: 'What happens to BZ1 at 150 cm?', predictOptions: ['It stays quiet', 'Steady alarm', 'Faster beeps'], correctPredictionIndex: 0, explanation: '150 cm hits the else branch calling noTone(BZ).' },
    ],
    quiz: [
      { question: 'What happens when cm is 18 in this sketch?', juniorQuestion: 'If an object is 18 cm close, what does the buzzer do?', options: ['Plays steady 1200 Hz warning', 'Stays silent', 'Plays music'], correctIndex: 0, why: '18 is greater than 0 and less than 25.' },
      { question: 'Which pin drives the buzzer?', juniorQuestion: 'Which pin makes the sound?', options: ['D8', 'D9', 'D10'], correctIndex: 0, why: 'D9/D10 belong to HC-SR04; D8 drives BZ1.' },
      { question: 'What real device uses tiered distance beeps?', juniorQuestion: 'Where do you hear faster beeps when getting close?', options: ['Car parking sensors', 'Desk lamps', 'Battery chargers'], correctIndex: 0, why: 'Reverse parking systems warn drivers with escalating audio cues.' },
    ],
  }),
  buildLesson({
    number: 33,
    level: 3,
    title: 'PIR Motion Light',
    juniorTitle: 'Motion-Activated Light!',
    summary: 'Turn an LED ON automatically whenever a PIR sensor detects movement.',
    aim: 'Wire a PIR motion sensor (HC-SR501) to 5V, D2, and GND, and switch LED1 on D13 ON when motion is detected.',
    juniorAim: 'Make a smart hallway light that turns ON when someone walks by!',
    whatYouLearn: ['How passive infrared (PIR) sensors detect warm motion', 'Reading active-HIGH digital sensors', 'Automating corridor or closet lighting'],
    circuit: digitalSensorCircuit(33, 'pir', 'D2', false),
    code: `// Experiment 33: PIR Motion Light
const int PIR_PIN = 2;
const int LED_PIN = 13;

void setup() {
  pinMode(PIR_PIN, INPUT);
  pinMode(LED_PIN, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  if (digitalRead(PIR_PIN) == HIGH) {
    digitalWrite(LED_PIN, HIGH);
    Serial.println("Motion detected -> Light ON");
  } else {
    digitalWrite(LED_PIN, LOW);
  }
  delay(150);
}`,
    codeLines: [
      { line: 'pinMode(PIR_PIN, INPUT);', explain: 'PIR drives D2 actively HIGH or LOW, so plain INPUT works.' },
      { line: 'if (digitalRead(PIR_PIN) == HIGH)', explain: 'Lights LED1 whenever warm movement triggers the sensor.' },
    ],
    runExpectation: 'Toggle the PIR1 Motion button while running to switch LED1 ON immediately and log "Motion detected -> Light ON".',
    runWhy: 'Unlike a button wired to GND, PIR modules output 3.3V/5V (HIGH) actively when detecting motion.',
    tasks: [
      { title: 'Add hold-on timer', changePrompt: 'Add delay(2000); inside the if branch.', juniorChangePrompt: 'Put a 2 second wait after turning the light ON!', predictQuestion: 'What happens after someone walks past quickly?', predictOptions: ['Light stays ON for 2 extra seconds', 'Light turns OFF immediately', 'Sensor breaks'], correctPredictionIndex: 0, explanation: 'Real motion lights keep shining for a hold time after movement stops.' },
      { title: 'Active-HIGH vs button', changePrompt: 'Compare PIR OUT with Exp 4 button.', juniorChangePrompt: 'Remember our button read LOW when pushed.', predictQuestion: 'Why use INPUT instead of INPUT_PULLUP for PIR?', predictOptions: ['PIR module drives both HIGH and LOW signals itself', 'PIR uses analog voltage', 'D2 cannot use pull-up'], correctPredictionIndex: 0, explanation: 'The HC-SR501 output pin is powered push-pull logic.' },
      { title: 'What triggers PIR?', changePrompt: 'Think about how PIR senses motion.', juniorChangePrompt: 'Does a PIR sensor use cameras?', predictQuestion: 'What physical energy does a PIR sensor detect?', predictOptions: ['Changes in infrared heat (body warmth)', 'Sound waves', 'Magnetism'], correctPredictionIndex: 0, explanation: 'Passive Infrared sensors spot shifting thermal radiation.' },
    ],
    quiz: [
      { question: 'What does PIR stand for?', juniorQuestion: 'What do the letters PIR mean?', options: ['Passive Infrared', 'Power Input Relay', 'Pin Index Read'], correctIndex: 0, why: 'PIR passively detects infrared heat changes without emitting beams.' },
      { question: 'What logic level does HC-SR501 output on motion?', juniorQuestion: 'What signal means "I saw motion!"?', options: ['HIGH', 'LOW', 'Analog 512'], correctIndex: 0, why: 'Motion pulls the OUT pin HIGH.' },
      { question: 'Which pin connects to PIR1 OUT in this experiment?', juniorQuestion: 'Where does the PIR signal wire go?', options: ['D2', 'A5', '5V'], correctIndex: 0, why: 'D2 reads the digital motion signal.' },
    ],
  }),
  buildLesson({
    number: 34,
    level: 3,
    title: 'PIR Security Alarm',
    juniorTitle: 'Room Motion Alarm!',
    summary: 'Add an audible siren beep and flashing LED when motion is detected.',
    aim: 'Expand the PIR motion sensor circuit with a piezo buzzer (D8) so intruders trigger both flashing light and alarm tone.',
    juniorAim: 'Build a cool secret-room alarm that flashes and beeps when triggered!',
    whatYouLearn: ['Coordinating multiple alarm outputs from one trigger', 'Using alternating tones for clear alarms', 'Logging security events to Serial Monitor'],
    circuit: digitalSensorCircuit(34, 'pir', 'D2', true),
    code: `// Experiment 34: PIR Security Alarm
const int PIR_PIN = 2;
const int LED_PIN = 13;
const int BZ_PIN = 8;

void setup() {
  pinMode(PIR_PIN, INPUT);
  pinMode(LED_PIN, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  if (digitalRead(PIR_PIN) == HIGH) {
    Serial.println("ALERT: Motion!");
    digitalWrite(LED_PIN, HIGH);
    tone(BZ_PIN, 1000);
    delay(200);
    digitalWrite(LED_PIN, LOW);
    tone(BZ_PIN, 700);
    delay(200);
  } else {
    digitalWrite(LED_PIN, LOW);
    noTone(BZ_PIN);
    delay(100);
  }
}`,
    codeLines: [
      { line: 'tone(BZ_PIN, 1000); ... tone(BZ_PIN, 700);', explain: 'Alternates high/low pitches for a classic alarm siren.' },
      { line: 'else { digitalWrite(LED_PIN, LOW); noTone(BZ_PIN); }', explain: 'Silences alarm cleanly when motion clears.' },
    ],
    runExpectation: 'When PIR1 detects motion, LED1 flashes and BZ1 alternates 1000 Hz / 700 Hz while Serial logs "ALERT: Motion!".',
    runWhy: 'Both visual and audio signals toggle together inside the HIGH motion branch.',
    tasks: [
      { title: 'Faster alarm flash', changePrompt: 'Change both delay(200) inside the alarm to delay(80).', juniorChangePrompt: 'Make the siren waits shorter!', predictQuestion: 'How does the alarm change?', predictOptions: ['Flashes and alternates tones much faster', 'Gets quieter', 'Stops working'], correctPredictionIndex: 0, explanation: 'Shorter delays accelerate the siren cadence.' },
      { title: 'Silent mode', changePrompt: 'Comment out both tone() lines.', juniorChangePrompt: 'Imagine muting the speaker for quiet mode.', predictQuestion: 'What still warns you during motion?', predictOptions: ['Flashing LED1 and Serial alert log', 'Nothing at all', 'Buzzer gets louder'], correctPredictionIndex: 0, explanation: 'Visual LED and Serial logs still execute.' },
      { title: 'Check pin conflicts', changePrompt: 'Verify all three parts use separate pins.', juniorChangePrompt: 'Check pins 2, 8, and 13.', predictQuestion: 'Can PIR, LED, and buzzer share pin D8?', predictOptions: ['No, each needs its own digital pin', 'Yes, always', 'Only LED and PIR'], correctPredictionIndex: 0, explanation: 'Inputs and independent outputs must not fight on the same pin.' },
    ],
    quiz: [
      { question: 'Why alternate 1000 Hz and 700 Hz?', juniorQuestion: 'Why play two different beep tones?', options: ['A two-tone siren grabs attention faster', 'To save electricity', 'Required by PIR'], correctIndex: 0, why: 'Changing pitch is much easier to notice than a steady drone.' },
      { question: 'Which statement stops the buzzer when motion ends?', juniorQuestion: 'What turns off the alarm sound?', options: ['noTone(BZ_PIN)', 'digitalRead(BZ_PIN)', 'delay(0)'], correctIndex: 0, why: 'noTone() halts timer output to D8.' },
      { question: 'What happens if PIR1 stays LOW?', juniorQuestion: 'When nobody moves, what does the alarm do?', options: ['LED OFF and buzzer silent', 'Alarm keeps ringing forever', 'Resets Arduino'], correctIndex: 0, why: 'The else branch keeps both outputs off.' },
    ],
  }),
  buildLesson({
    number: 35,
    level: 3,
    title: 'IR Obstacle Counter',
    juniorTitle: 'Count Passing Objects!',
    summary: 'Count how many objects pass in front of an IR obstacle sensor using edge detection.',
    aim: 'Detect falling edges (HIGH → LOW) on an IR obstacle sensor (D3) so each passing hand adds exactly 1 to the counter.',
    juniorAim: 'Wave your hand past the sensor to count 1, 2, 3 like a race finish line!',
    whatYouLearn: ['Why active-LOW IR sensors output LOW on detection', 'Edge detection using prevState vs currentState', 'Avoiding double-counting a stationary object'],
    circuit: digitalSensorCircuit(35, 'ir-sensor', 'D3', false),
    code: `// Experiment 35: IR Obstacle Counter
const int IR_PIN = 3;
const int LED_PIN = 13;
int count = 0;
int lastState = HIGH;

void setup() {
  pinMode(IR_PIN, INPUT);
  pinMode(LED_PIN, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int cur = digitalRead(IR_PIN);
  if (cur == LOW && lastState == HIGH) {
    count++;
    digitalWrite(LED_PIN, HIGH);
    Serial.print("Object count: ");
    Serial.println(count);
  } else if (cur == HIGH) {
    digitalWrite(LED_PIN, LOW);
  }
  lastState = cur;
  delay(80);
}`,
    codeLines: [
      { line: 'if (cur == LOW && lastState == HIGH)', explain: 'Detects only the moment an object arrives (falling edge).' },
      { line: 'lastState = cur;', explain: 'Remembers the previous reading for the next loop.' },
    ],
    runExpectation: 'Each time you toggle IR1 to Detected, LED1 lights up and Serial increments Object count by exactly 1.',
    runWhy: 'Comparing cur to lastState ensures holding an object in front of IR1 counts only once.',
    tasks: [
      { title: 'Why edge detection?', changePrompt: 'Imagine removing && lastState == HIGH.', juniorChangePrompt: 'What if we kept counting while your hand stayed still?', predictQuestion: 'What happens without lastState == HIGH?', predictOptions: ['Count skyrockets continuously while object stays', 'Stops at 1 forever', 'Never counts'], correctPredictionIndex: 0, explanation: 'Every 80 ms loop would keep adding +1.' },
      { title: 'Active-LOW logic', changePrompt: 'Look at cur == LOW.', juniorChangePrompt: 'Notice IR says LOW when something is close!', predictQuestion: 'What does an IR module output when NO object is present?', predictOptions: ['HIGH', 'LOW', '512'], correctPredictionIndex: 0, explanation: 'Standard IR obstacle boards idle HIGH and pull LOW on reflection.' },
      { title: 'Conveyor belt use', changePrompt: 'Think of factories using IR counters.', juniorChangePrompt: 'Where do machines count items passing by?', predictQuestion: 'What can this circuit count in real life?', predictOptions: ['Boxes passing on a conveyor belt', 'Room temperature', 'Wi-Fi speed'], correctPredictionIndex: 0, explanation: 'Photo-interrupters and IR sensors count parts on assembly lines.' },
    ],
    quiz: [
      { question: 'What is a HIGH → LOW transition called?', juniorQuestion: 'When a signal drops from HIGH to LOW, it is a...', options: ['Falling edge', 'Rising edge', 'PWM wave'], correctIndex: 0, why: 'Dropping from HIGH to LOW is a falling edge.' },
      { question: 'Why save lastState = cur at the bottom of loop()?', juniorQuestion: 'Why remember the last reading?', options: ['To compare old vs new state next loop', 'To erase count', 'To save battery'], correctIndex: 0, why: 'Edge detection always compares the current read with the previous read.' },
      { question: 'Which pin reads IR1 OUT here?', juniorQuestion: 'Which pin connects to IR1 OUT?', options: ['D3', 'D13', 'A0'], correctIndex: 0, why: 'D3 reads the IR sensor output.' },
    ],
  }),
  buildLesson({
    number: 36,
    level: 3,
    title: 'IR + Buzzer Trigger',
    juniorTitle: 'Hand-Wave Beep Trigger!',
    summary: 'Sound a crisp confirmation beep and flash an LED whenever an IR sensor detects an object.',
    aim: 'Combine an IR obstacle sensor (D3) with a piezo buzzer (D8) and indicator LED (D13) for touchless triggering.',
    juniorAim: 'Wave your hand near the sensor to trigger a beep and light!',
    whatYouLearn: ['Building touchless triggers with IR reflection', 'Combining short feedback beeps with LED flashes', 'Handling rapid re-triggers cleanly'],
    circuit: digitalSensorCircuit(36, 'ir-sensor', 'D3', true),
    code: `// Experiment 36: IR + Buzzer Trigger
const int IR_PIN = 3;
const int LED_PIN = 13;
const int BZ_PIN = 8;

void setup() {
  pinMode(IR_PIN, INPUT);
  pinMode(LED_PIN, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  if (digitalRead(IR_PIN) == LOW) {
    digitalWrite(LED_PIN, HIGH);
    tone(BZ_PIN, 900);
    Serial.println("Obstacle detected!");
    delay(200);
  } else {
    digitalWrite(LED_PIN, LOW);
    noTone(BZ_PIN);
    delay(80);
  }
}`,
    codeLines: [
      { line: 'if (digitalRead(IR_PIN) == LOW)', explain: 'Active-LOW trigger fires when an object reflects IR light.' },
      { line: 'tone(BZ_PIN, 900);', explain: 'Sounds a clear 900 Hz confirmation tone.' },
    ],
    runExpectation: 'Toggling IR1 Detected lights LED1, beeps BZ1 at 900 Hz, and prints "Obstacle detected!".',
    runWhy: 'Reflected infrared triggers the comparator on the IR module, pulling OUT LOW.',
    tasks: [
      { title: 'Higher confirmation beep', changePrompt: 'Change 900 to 1500.', juniorChangePrompt: 'Pick a higher beep sound block!', predictQuestion: 'How does the beep sound?', predictOptions: ['Higher and crisper', 'Lower bass tone', 'Silent'], correctPredictionIndex: 0, explanation: '1500 Hz produces a higher frequency chirp.' },
      { title: 'Compare IR vs Ultrasonic', changePrompt: 'Compare Exp 32 and Exp 36.', juniorChangePrompt: 'Which sensor tells exact cm distance?', predictQuestion: 'What can HC-SR04 do that a basic IR obstacle module cannot?', predictOptions: ['Report exact distance in centimeters', 'Run on 5V', 'Output digital signals'], correctPredictionIndex: 0, explanation: 'Simple IR modules give a yes/no threshold; ultrasonic measures distance.' },
      { title: 'Sunlight effect', changePrompt: 'Think about using IR outdoors in bright sun.', juniorChangePrompt: 'Guess why sunlight can confuse an IR eye!', predictQuestion: 'Why can strong sunlight disturb IR obstacle sensors?', predictOptions: ['Sunlight contains lots of infrared light', 'Sun freezes the pins', 'Sound blocks IR'], correctPredictionIndex: 0, explanation: 'Ambient solar IR can flood the phototransistor receiver.' },
    ],
    quiz: [
      { question: 'What kind of light does an IR obstacle sensor use?', juniorQuestion: 'What invisible beam does the IR sensor shine?', options: ['Infrared light', 'Ultrasound', 'Radio waves'], correctIndex: 0, why: 'An IR LED emits invisible infrared light detected by a photodiode.' },
      { question: 'Does a black matte surface reflect IR better or worse than white?', juniorQuestion: 'Which color bounces light better: white or black?', options: ['Worse (absorbs more IR)', 'Better', 'Exactly the same'], correctIndex: 0, why: 'Dark matte surfaces absorb infrared, reducing detection range.' },
      { question: 'What turns off the buzzer once the hand moves away?', juniorQuestion: 'How do we stop the beep when clear?', options: ['noTone(BZ_PIN)', 'digitalWrite(IR_PIN, HIGH)', 'Serial.println()'], correctIndex: 0, why: 'noTone() silences D8 inside the else branch.' },
    ],
  }),
  buildLesson({
    number: 37,
    level: 3,
    title: 'Servo Sweep 0–180°',
    juniorTitle: 'Make a Robot Arm Wave!',
    summary: 'Sweep a micro servo motor smoothly from 0° to 180° and back using Servo.h.',
    aim: 'Attach a Micro Servo (SG90) signal pin to D9 and sweep its horn back and forth smoothly across its full 180° arc.',
    juniorAim: 'Make your little robot arm wave hello back and forth!',
    whatYouLearn: ['Controlling hobby servos with Servo.h', 'Connecting 5V, GND, and SIG correctly', 'Using myServo.write(angle) from 0° to 180°'],
    circuit: servoCircuit(37, false),
    code: `// Experiment 37: Servo Sweep 0-180
#include <Servo.h>
Servo arm;

void setup() {
  arm.attach(9);
  Serial.begin(9600);
}

void loop() {
  for (int a = 0; a <= 180; a += 15) {
    arm.write(a);
    Serial.print("Angle: ");
    Serial.println(a);
    delay(120);
  }
  for (int a = 180; a >= 0; a -= 15) {
    arm.write(a);
    delay(120);
  }
}`,
    codeLines: [
      { line: '#include <Servo.h>', explain: 'Loads the standard Arduino Servo control library.' },
      { line: 'arm.attach(9);', explain: 'Assigns servo control pulses to pin D9.' },
      { line: 'arm.write(a);', explain: 'Commands the servo horn to move to angle a degrees.' },
    ],
    runExpectation: 'SRV1 horn visibly sweeps back and forth from 0° to 180° while logging angles in Serial Monitor.',
    runWhy: 'Servos interpret 1 ms–2 ms pulses every 20 ms as target angular positions.',
    tasks: [
      { title: 'Limit sweep to 90°', changePrompt: 'Change 180 to 90 in both loops.', juniorChangePrompt: 'Imagine stopping halfway like a door!', predictQuestion: 'What arc does the servo cover now?', predictOptions: ['0° to 90° (quarter circle)', 'Full 360° spin', 'Stays at 180°'], correctPredictionIndex: 0, explanation: 'Standard SG90 servos position accurately anywhere within 0–180°.' },
      { title: 'Double speed wave', changePrompt: 'Change delay(120) to delay(50).', juniorChangePrompt: 'Make the wait shorter so the arm waves faster!', predictQuestion: 'How does the motion change?', predictOptions: ['Sweeps much faster', 'Turns half as far', 'Stops moving'], correctPredictionIndex: 0, explanation: 'Waiting less per step speeds up the sweep.' },
      { title: 'Wire color check', changePrompt: 'Remember real SG90 wire colors.', juniorChangePrompt: 'Check the 3 servo wires: Brown/Black, Red, Orange.', predictQuestion: 'Which wire carries the Arduino control signal?', predictOptions: ['Orange / Yellow (SIG)', 'Brown (GND)', 'Red (5V)'], correctPredictionIndex: 0, explanation: 'Standard RC servo plugs place Signal on Orange/Yellow/White.' },
    ],
    quiz: [
      { question: 'What angle range does a standard SG90 micro servo rotate?', juniorQuestion: 'How far can a mini servo turn?', options: ['0° to 180°', '0° to 3600°', 'Only 0° or 45°'], correctIndex: 0, why: 'Positional micro servos span roughly 180 degrees.' },
      { question: 'Which method links a Servo object to an Arduino pin?', juniorQuestion: 'Which command connects the servo to pin 9?', options: ['arm.attach(9)', 'pinMode(9, SERVO)', 'arm.start(9)'], correctIndex: 0, why: 'Servo::attach(pin) enables timer pulses on that pin.' },
      { question: 'What powers an SG90 servo?', juniorQuestion: 'What voltage does the servo plug into?', options: ['5 V and GND', 'A0 only', '12 V'], correctIndex: 0, why: 'Small hobby servos run cleanly on 5V (use external 5V for multiple servos).' },
    ],
  }),
  buildLesson({
    number: 38,
    level: 3,
    title: 'Potentiometer Servo Gauge',
    juniorTitle: 'Steer a Robot Arm with a Knob!',
    summary: 'Turn a potentiometer to point a micro servo directly to any angle 0°–180°.',
    aim: 'Map POT1 readings (0–1023) on A0 into servo degrees (0–180°) on D9 for live manual steering.',
    juniorAim: 'Spin the turn knob to steer your robot arm exactly where you want!',
    whatYouLearn: ['Mapping 0–1023 analog input to 0–180° servo angles', 'Live manual actuation and dial gauges', 'Combining analogRead() with Servo.write()'],
    circuit: servoCircuit(38, true),
    code: `// Experiment 38: Potentiometer Servo Gauge
#include <Servo.h>
Servo gauge;
const int POT = A0;

void setup() {
  gauge.attach(9);
  Serial.begin(9600);
}

void loop() {
  int raw = analogRead(POT);
  int angle = map(raw, 0, 1023, 0, 180);
  gauge.write(angle);
  Serial.print("Angle: ");
  Serial.println(angle);
  delay(80);
}`,
    codeLines: [
      { line: 'int angle = map(raw, 0, 1023, 0, 180);', explain: 'Scales full knob turn linearly to full servo arc.' },
      { line: 'gauge.write(angle);', explain: 'Moves the servo horn smoothly to match the knob.' },
    ],
    runExpectation: 'Drag the POT1 knob slider and watch SRV1 rotate smoothly in real time from 0° to 180°.',
    runWhy: 'map() converts the 10-bit ADC range directly into angular degrees.',
    tasks: [
      { title: 'Center the servo', changePrompt: 'Set POT1 to 50%.', juniorChangePrompt: 'Turn the knob halfway!', predictQuestion: 'What angle does the servo point to at 50%?', predictOptions: ['~90° (straight center)', '0°', '180°'], correctPredictionIndex: 0, explanation: 'Half of 180° is 90°.' },
      { title: 'Reverse steering', changePrompt: 'Swap 0, 180 to 180, 0 inside map().', juniorChangePrompt: 'Imagine swapping the knob direction!', predictQuestion: 'Which way does the arm point at 0% knob?', predictOptions: ['180°', '0°', '45°'], correctPredictionIndex: 0, explanation: 'Reversing output bounds mirrors the motion.' },
      { title: 'Add small delay', changePrompt: 'Note delay(80) between updates.', juniorChangePrompt: 'Look at the short wait at the end of loop().', predictQuestion: 'Why keep a small delay when driving a servo?', predictOptions: ['Gives servo time to move smoothly and keeps Serial readable', 'Makes it spin 360°', 'Turns off 5V'], correctPredictionIndex: 0, explanation: 'Servos update at 50 Hz (every 20 ms); flooding prints slows Serial.' },
    ],
    quiz: [
      { question: 'What does map(0, 0, 1023, 0, 180) return?', juniorQuestion: 'When the knob is at 0, what angle do we get?', options: ['0°', '90°', '180°'], correctIndex: 0, why: 'Minimum input maps to minimum output.' },
      { question: 'Which pin reads the knob in this project?', juniorQuestion: 'Which pin reads the potentiometer?', options: ['A0', 'D9', '5V'], correctIndex: 0, why: 'POT1 SIG connects to analog input A0.' },
      { question: 'What real device uses a knob-to-servo style gauge?', juniorQuestion: 'What looks like a turning arrow dial?', options: ['Analog car speedometers and fuel gauges', 'Resistors', 'USB ports'], correctIndex: 0, why: 'Needle gauges translate numeric measurements into angular rotation.' },
    ],
  }),
  buildLesson({
    number: 39,
    level: 3,
    title: '16×2 I2C LCD Text',
    juniorTitle: 'Write Messages on an LCD Screen!',
    summary: 'Display two custom lines of text on a 16×2 I2C LCD using only A4 (SDA) and A5 (SCL).',
    aim: 'Wire a 16×2 I2C LCD module to GND, 5V, A4 (SDA), and A5 (SCL), and print text on both rows.',
    juniorAim: 'Make your own tiny glowing sign say Hello World!',
    whatYouLearn: ['How I2C saves wires (2 data wires instead of 6–10)', 'Using lcd.setCursor(col, row) for 16×2 positioning', 'Standard I2C address 0x27'],
    circuit: lcdCircuit(39, false),
    code: `// Experiment 39: 16x2 I2C LCD Text
#include <LiquidCrystal_I2C.h>
LiquidCrystal_I2C lcd(0x27, 16, 2);

void setup() {
  lcd.init();
  lcd.backlight();
  lcd.setCursor(0, 0);
  lcd.print("ElectroLab 360!");
  lcd.setCursor(0, 1);
  lcd.print("I2C LCD Ready");
  Serial.begin(9600);
}

void loop() {
  delay(500);
}`,
    codeLines: [
      { line: 'LiquidCrystal_I2C lcd(0x27, 16, 2);', explain: 'Creates a 16-column, 2-row screen at I2C address 0x27.' },
      { line: 'lcd.setCursor(0, 1);', explain: 'Moves cursor to column 0, second row (0-indexed!).' },
    ],
    runExpectation: 'LCD1 lights up and displays "ElectroLab 360!" on row 1 and "I2C LCD Ready" on row 2.',
    runWhy: 'Arduino communicates over A4 (SDA) and A5 (SCL) to update the I2C backpack.',
    tasks: [
      { title: 'Print on row 2', changePrompt: 'Change "I2C LCD Ready" to your own message (max 16 chars).', juniorChangePrompt: 'Imagine typing your name on the green screen!', predictQuestion: 'What are the row indexes on a 16×2 LCD?', predictOptions: ['0 (top) and 1 (bottom)', '1 and 2', '0 and 2'], correctPredictionIndex: 0, explanation: 'Both columns (0–15) and rows (0–1) start at zero.' },
      { title: 'Text too long', changePrompt: 'Think about printing 25 characters on one row.', juniorChangePrompt: 'What happens if a word is longer than 16 letters?', predictQuestion: 'How many characters fit per row on a 16×2 LCD?', predictOptions: ['16 characters', '32 characters', '8 characters'], correctPredictionIndex: 0, explanation: '16×2 literally means 16 columns by 2 rows.' },
      { title: 'Why I2C?', changePrompt: 'Notice only 4 total wires connect LCD1.', juniorChangePrompt: 'Count the wires connected to LCD1!', predictQuestion: 'Which two Uno pins carry I2C data and clock?', predictOptions: ['A4 (SDA) and A5 (SCL)', 'D2 and D3', 'D10 and D11'], correctPredictionIndex: 0, explanation: 'On ATmega328P (Uno), hardware I2C lives on A4 and A5.' },
    ],
    quiz: [
      { question: 'What is the typical default I2C address for a 16×2 backpack?', juniorQuestion: 'What address number does our LCD use?', options: ['0x27', '0x99', '9600'], correctIndex: 0, why: 'PCF8574 backpacks most commonly ship at 0x27 (or 0x3F).' },
      { question: 'Which pin is SDA on an Arduino Uno?', juniorQuestion: 'Which pin is the blue SDA wire?', options: ['A4', 'A5', 'D13'], correctIndex: 0, why: 'A4 is Serial Data (SDA); A5 is Serial Clock (SCL).' },
      { question: 'What does lcd.setCursor(0, 1) do?', juniorQuestion: 'Where does (0, 1) put the cursor?', options: ['Start of bottom row', 'End of top row', 'Clears the screen'], correctIndex: 0, why: 'Column 0, row 1 is the leftmost character of the bottom line.' },
    ],
  }),
  buildLesson({
    number: 40,
    level: 3,
    title: 'LCD Live Sensor Meter',
    juniorTitle: 'Live Number Screen!',
    summary: 'Display live potentiometer readings and percentage right on the 16×2 I2C LCD.',
    aim: 'Read POT1 (A0), compute percentage 0–100%, and refresh both rows of the 16×2 LCD continuously.',
    juniorAim: 'Build a real dashboard screen that updates as you turn the knob!',
    whatYouLearn: ['Refreshing dynamic values cleanly on an LCD', 'Avoiding leftover trailing digits with spaces', 'Combining analog sensors with I2C displays'],
    circuit: lcdCircuit(40, true),
    code: `// Experiment 40: LCD Live Sensor Meter
#include <LiquidCrystal_I2C.h>
LiquidCrystal_I2C lcd(0x27, 16, 2);
const int POT = A0;

void setup() {
  lcd.init();
  lcd.backlight();
  Serial.begin(9600);
}

void loop() {
  int raw = analogRead(POT);
  int pct = map(raw, 0, 1023, 0, 100);
  lcd.setCursor(0, 0);
  lcd.print("Pot: ");
  lcd.print(raw);
  lcd.print("    ");
  lcd.setCursor(0, 1);
  lcd.print("Level: ");
  lcd.print(pct);
  lcd.print("%   ");
  delay(200);
}`,
    codeLines: [
      { line: 'int pct = map(raw, 0, 1023, 0, 100);', explain: 'Converts raw ADC value to user-friendly percentage.' },
      { line: 'lcd.print("    ");', explain: 'Overwrites stale digits when numbers shrink (e.g., 1023 → 50).' },
    ],
    runExpectation: 'Drag POT1 and watch both the raw reading (0–1023) and percentage (0–100%) update live on LCD1.',
    runWhy: 'Appending trailing spaces avoids flickering caused by calling lcd.clear() every loop.',
    tasks: [
      { title: 'Why trailing spaces?', changePrompt: 'Think about showing 100% followed by 9%.', juniorChangePrompt: 'Imagine erasing leftover letters on a chalkboard!', predictQuestion: 'What appears if you print "9%" right over "100%" without spaces?', predictOptions: ['"9%0%" leftover garbage', '"9%" cleanly', 'Blank screen'], correctPredictionIndex: 0, explanation: 'Old characters stay on the LCD until overwritten or cleared.' },
      { title: 'Show 5V voltage idea', changePrompt: 'Remember raw * 5.0 / 1023.0 from Exp 30.', juniorChangePrompt: 'Think about displaying volts on line 2!', predictQuestion: 'What is Level% when POT1 is at 512?', predictOptions: ['About 50%', 'About 10%', '100%'], correctPredictionIndex: 0, explanation: '512 is roughly half of 1023.' },
      { title: 'Avoid flicker', changePrompt: 'Compare trailing spaces vs lcd.clear().', juniorChangePrompt: 'Why not erase the whole screen every blink?', predictQuestion: 'Why prefer overwriting with spaces over lcd.clear() in a fast loop?', predictOptions: ['Prevents noticeable screen flicker', 'Uses fewer wires', 'Changes LCD color'], correctPredictionIndex: 0, explanation: 'Clearing the entire screen takes extra ms and blinks the text.' },
    ],
    quiz: [
      { question: 'How many wires connect BOTH the LCD and the potentiometer signals?', juniorQuestion: 'Which pin reads the knob while LCD uses A4/A5?', options: ['A0 for pot, A4/A5 for LCD', 'All three share A0', 'D13 only'], correctIndex: 0, why: 'A0 reads analog voltage independently from the I2C bus on A4/A5.' },
      { question: 'What does map(raw, 0, 1023, 0, 100) calculate?', juniorQuestion: 'What do we get from 0 to 100?', options: ['Percentage', 'Degrees', 'Volts'], correctIndex: 0, why: 'It scales the full travel into 0%–100%.' },
      { question: 'Why print extra spaces after a number on an LCD?', juniorQuestion: 'Why add spaces after printing a number?', options: ['To erase leftover digits from wider previous numbers', 'To change font size', 'To slow down loop()'], correctIndex: 0, why: 'Trailing spaces clear old digits without full-screen flicker.' },
    ],
  }),
  buildLesson({
    number: 41,
    level: 3,
    title: 'Ultrasonic + Servo Gate',
    juniorTitle: 'Automatic Smart Gate!',
    summary: 'Open a servo barrier automatically when HC-SR04 detects an approaching object.',
    aim: 'Combine ultrasonic distance sensing (D9/D10) with a servo gate (D6) that swings open to 90° when an object comes within 40 cm.',
    juniorAim: 'Build a robot gate (just like a smart dustbin!) that opens automatically!',
    whatYouLearn: ['Combining sensing and mechanical actuation', 'Preventing jitter with clear open/close thresholds', 'Foundation for Smart Dustbin & Parking Gate projects'],
    circuit: ultrasonicCircuit(41, { servo: true }),
    code: `// Experiment 41: Ultrasonic + Servo Gate
#include <Servo.h>
const int TRIG = 9;
const int ECHO = 10;
Servo gate;

void setup() {
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  gate.attach(6);
  gate.write(0);
  Serial.begin(9600);
}

void loop() {
  digitalWrite(TRIG, LOW); delayMicroseconds(2);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  long cm = pulseIn(ECHO, HIGH, 30000) / 58;
  if (cm > 0 && cm < 40) {
    gate.write(90);
    Serial.println("Gate OPEN");
  } else {
    gate.write(0);
    Serial.println("Gate CLOSED");
  }
  delay(250);
}`,
    codeLines: [
      { line: 'gate.attach(6); gate.write(0);', explain: 'Starts with the barrier gate closed at 0°.' },
      { line: 'if (cm > 0 && cm < 40) gate.write(90);', explain: 'Opens the lid/gate smoothly whenever an object approaches.' },
    ],
    runExpectation: 'Drag US1 below 40 cm and SRV1 swings OPEN to 90°; move it past 40 cm and it closes back to 0°.',
    runWhy: 'This exact pattern powers contactless smart dustbins and automated toll barriers.',
    tasks: [
      { title: 'Wider lid angle', changePrompt: 'Change gate.write(90) to gate.write(120).', juniorChangePrompt: 'Think about opening the lid even wider!', predictQuestion: 'What happens when your hand comes within 40 cm?', predictOptions: ['Servo swings wider to 120°', 'Gate stays shut', 'Sensor disconnects'], correctPredictionIndex: 0, explanation: '120° gives a wider mechanical opening.' },
      { title: 'Keep lid open longer', changePrompt: 'Add delay(1500); right after gate.write(90);.', juniorChangePrompt: 'Give yourself extra time to drop trash in!', predictQuestion: 'Why keep the lid open for 1.5 s after opening?', predictOptions: ['So it does not slam shut immediately', 'To cool the Arduino', 'To silence the buzzer'], correctPredictionIndex: 0, explanation: 'A hold timer keeps automated doors and lids user-friendly.' },
      { title: 'Why D6 for servo?', changePrompt: 'Notice D9 and D10 are already used by US1.', juniorChangePrompt: 'Check which pins are already busy!', predictQuestion: 'Why attach the servo to D6 instead of D9?', predictOptions: ['D9 is already wired to US1 TRIG', 'D9 cannot move servos', 'D6 is power'], correctPredictionIndex: 0, explanation: 'Always assign unique pins when combining multiple modules.' },
    ],
    quiz: [
      { question: 'What happens when cm is 85?', juniorQuestion: 'When nothing is close (85 cm), is the gate open or closed?', options: ['Gate CLOSED (0°)', 'Gate OPEN (90°)', 'Sweeps forever'], correctIndex: 0, why: '85 is not less than 40, so the else branch closes the gate.' },
      { question: 'Which project uses this exact sensor + servo combo?', juniorQuestion: 'Which cool project works just like this?', options: ['Smart Dustbin', 'Manual Flashlight', 'Copper Wire'], correctIndex: 0, why: 'Smart dustbins open the lid automatically when a hand approaches.' },
      { question: 'Where do HC-SR04 and Servo both connect their negative wires?', juniorQuestion: 'What common pin do both parts share?', options: ['GND', 'D6', 'A0'], correctIndex: 0, why: 'Shared GND establishes a common voltage reference.' },
    ],
  }),
  buildLesson({
    number: 42,
    level: 3,
    title: '4×4 Matrix Keypad',
    juniorTitle: 'How Keypads Read 16 Buttons!',
    summary: 'Wire a real 4×4 matrix keypad (8 pins) and read every clicked key live in the simulator.',
    aim: 'Connect keypad rows R1–R4 to D2–D5 and columns C1–C4 to D6–D9, then click keys during simulation to read them.',
    juniorAim: 'Connect a real 16-button number pad and watch every key you click show up!',
    whatYouLearn: ['Why a 4×4 matrix uses 8 pins instead of 16', 'Row output / column input scanning logic', 'Reading live keypad presses with getKey()'],
    circuit: keypadCircuit(42),
    simulatorStatus: 'supported',
    code: `// Experiment 42: 4x4 Matrix Keypad (Live!)
#include <Keypad.h>
Keypad keypad;

void setup() {
  Serial.begin(9600);
  Serial.println("Click any key on KP1 (4 rows x 4 cols)...");
}

void loop() {
  int key = keypad.getKey();
  if (key != 0) {
    Serial.print("Key pressed: ");
    Serial.println(key);
  }
  delay(60);
}`,
    codeLines: [
      { line: 'int key = keypad.getKey();', explain: 'Returns the clicked key from KP1, or 0 when no key is pressed.' },
      { line: 'delay(60);', explain: 'Short scan pause keeps Serial clean and debounces presses.' },
    ],
    runExpectation: 'Click any button on the KP1 keypad while running to see that exact key printed in Serial Monitor.',
    runWhy: 'A matrix keypad connects each button between one row wire (D2–D5) and one column wire (D6–D9).',
    tasks: [
      { title: 'Pin math', changePrompt: 'Add 4 rows + 4 columns.', juniorChangePrompt: 'How many wires does 4 + 4 take?', predictQuestion: 'How many Arduino pins does a 4×4 keypad need?', predictOptions: ['8 pins', '16 pins', '2 pins'], correctPredictionIndex: 0, explanation: '4 row pins + 4 column pins = 8 total pins for 16 buttons.' },
      { title: 'Why debounce?', changePrompt: 'Think about mechanical switch bounce.', juniorChangePrompt: 'Ever press a button once and get two letters?', predictQuestion: 'Why wait briefly after detecting a key press?', predictOptions: ['Prevents electrical chatter from reading double taps', 'Makes LED blue', 'Resets Arduino'], correctPredictionIndex: 0, explanation: 'Metal contacts vibrate for a few ms when closing.' },
      { title: 'Identify coordinates', changePrompt: 'Locate Row 1, Col 3 on a phone keypad.', juniorChangePrompt: 'Look at the top row: 1, 2, 3!', predictQuestion: 'Which digit sits at Row 1, Col 3 on a standard keypad?', predictOptions: ['3', '9', '*'], correctPredictionIndex: 0, explanation: 'Top row reads 1, 2, 3 left to right.' },
    ],
    quiz: [
      { question: 'How many buttons are on a 4×4 matrix keypad?', juniorQuestion: 'How many buttons are in 4 rows of 4?', options: ['16', '8', '12'], correctIndex: 0, why: '4 × 4 = 16 keys.' },
      { question: 'How does the Arduino know which key was pressed?', juniorQuestion: 'How does a keypad find the exact button?', options: ['Finds which row and column cross together', 'Reads analog voltage on 16 pins', 'Uses sound'], correctIndex: 0, why: 'Pressing bridges one active row with one sensed column.' },
      { question: 'What real device uses a matrix keypad?', juniorQuestion: 'Where do you see a grid of number buttons?', options: ['Door PIN locks & microwaves', 'LED bulbs', 'DC motors'], correctIndex: 0, why: 'Calculators, ATMs, and PIN locks all rely on button matrices.' },
    ],
  }),
  buildLesson({
    number: 43,
    level: 3,
    title: 'Keypad PIN Lock',
    juniorTitle: 'Build a Secret PIN Lock!',
    summary: 'Enter a 4-digit PIN on the 4×4 keypad to unlock the green LED and chime the buzzer.',
    aim: 'Wire KP1 (D2–D9), unlock LED (D13), and buzzer (D10), then compare typed keypad digits against the secret code "1234".',
    juniorAim: 'Tap the secret code 1-2-3-4 on the keypad to unlock the light and hear a beep!',
    whatYouLearn: ['Building a PIN string from live keypad presses', 'Audio/visual feedback for granted vs denied access', 'Resetting entry buffers with the * or # key'],
    circuit: keypadLockCircuit(43),
    simulatorStatus: 'supported',
    code: `// Experiment 43: Keypad PIN Lock (Live!)
#include <Keypad.h>
Keypad keypad;
const int LED_PIN = 13;
const int BZ_PIN = 10;
String entry = "";

void setup() {
  pinMode(LED_PIN, OUTPUT);
  pinMode(BZ_PIN, OUTPUT);
  Serial.begin(9600);
  Serial.println("Type 1234 on KP1 then press # (* clears)");
}

void loop() {
  int key = keypad.getKey();
  if (key != 0) {
    if (key == "*") {
      entry = "";
      digitalWrite(LED_PIN, LOW);
      Serial.println("Cleared.");
    } else if (key == "#") {
      if (entry == "1234") {
        digitalWrite(LED_PIN, HIGH);
        tone(BZ_PIN, 1200, 180);
        Serial.println("UNLOCKED!");
      } else {
        digitalWrite(LED_PIN, LOW);
        tone(BZ_PIN, 260, 260);
        Serial.println("WRONG PIN - LOCKED");
      }
      entry = "";
    } else {
      entry = entry + key;
      tone(BZ_PIN, 700, 60);
      Serial.print("Entered: ");
      Serial.println(entry);
    }
  }
  delay(60);
}`,
    codeLines: [
      { line: 'entry = entry + key;', explain: 'Appends each clicked keypad digit until you press #.' },
      { line: 'if (entry == "1234")', explain: 'Unlocks LED1 and chimes high tone only when the code matches.' },
    ],
    runExpectation: 'Click 1, 2, 3, 4, # on KP1 to turn LED1 ON and play an unlock chime; any other PIN plays a low error beep.',
    runWhy: 'Collecting characters into a buffer and checking on submit is how real keypads authenticate PINs.',
    tasks: [
      { title: 'Why call trim()?', changePrompt: 'Look at entry.trim(); in the sketch.', juniorChangePrompt: 'Imagine a hidden space at the end of your password!', predictQuestion: 'What happens if you type "1234\\r" without trim()?', predictOptions: ['Comparison fails as WRONG PIN', 'Always unlocks', 'Deletes code'], correctPredictionIndex: 0, explanation: 'Serial terminals often append invisible newline/CR characters.' },
      { title: 'Change the secret PIN', changePrompt: 'Change "1234" to your own 4-digit PIN.', juniorChangePrompt: 'Pick a new secret 4-digit code!', predictQuestion: 'Does "1234" still unlock after changing it?', predictOptions: ['No, only the new PIN matches', 'Yes, always', 'Both work'], correctPredictionIndex: 0, explanation: 'Only the exact matching string enters the unlock branch.' },
      { title: 'Real lock actuator', changePrompt: 'Think about replacing LED1 with a servo or relay.', juniorChangePrompt: 'What part could slide a real door bolt?', predictQuestion: 'Which actuator is commonly used for a small model door lock?', predictOptions: ['Servo motor or solenoid via relay', 'LDR sensor', 'Potentiometer'], correctPredictionIndex: 0, explanation: 'A servo turns a latch; a relay switches a low-voltage solenoid.' },
    ],
    quiz: [
      { question: 'Why should real products hash or protect stored PINs?', juniorQuestion: 'Why keep secret PINs safe?', options: ['So anyone reading code cannot easily steal the password', 'To save LEDs', 'To double speed'], correctIndex: 0, why: 'Hardcoded plaintext passwords are easy to extract from firmware.' },
      { question: 'What does entry.trim() remove?', juniorQuestion: 'What does trim() clean up?', options: ['Leading/trailing whitespace & line breaks', 'Digits 0–9', 'All letters'], correctIndex: 0, why: 'trim() cleans stray spaces, \\r, and \\n.' },
      { question: 'If wrong PIN is entered, what happens to LED1?', juniorQuestion: 'What does the green light do on a wrong code?', options: ['Stays/turns OFF', 'Blinks green', 'Turns on permanently'], correctIndex: 0, why: 'The else branch keeps D13 LOW.' },
    ],
  }),
  buildLesson({
    number: 44,
    level: 3,
    title: 'Shift Register 74HC595',
    juniorTitle: 'Expand Your Output Pins!',
    summary: 'Wire a real 74HC595 shift register and control 8 outputs (Q0–Q7) with just 3 Arduino pins.',
    aim: 'Connect DS (D11), STCP/Latch (D8), and SHCP/Clock (D12) to SR1 and shift an 8-bit chaser pattern with shiftOut().',
    juniorAim: 'Control 8 blinking outputs using only 3 wires to a pin-stretcher chip!',
    whatYouLearn: ['How shiftOut() sends 8 bits serially one bit at a time', 'Role of Data (DS), Clock (SHCP), and Latch (STCP)', 'Expanding limited microcontroller I/O pins'],
    circuit: shiftRegisterCircuit(44),
    simulatorStatus: 'supported',
    code: `// Experiment 44: Shift Register 74HC595 (Live!)
const int DATA_PIN = 11;
const int LATCH_PIN = 8;
const int CLOCK_PIN = 12;
int pos = 0;

void setup() {
  pinMode(DATA_PIN, OUTPUT);
  pinMode(LATCH_PIN, OUTPUT);
  pinMode(CLOCK_PIN, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int pattern = 1 << pos;
  digitalWrite(LATCH_PIN, LOW);
  shiftOut(DATA_PIN, CLOCK_PIN, MSBFIRST, pattern);
  digitalWrite(LATCH_PIN, HIGH);
  Serial.print("Shifted Q");
  Serial.print(pos);
  Serial.print(" -> byte ");
  Serial.println(pattern);
  pos = (pos + 1) % 8;
  delay(250);
}`,
    codeLines: [
      { line: 'shiftOut(DATA_PIN, CLOCK_PIN, MSBFIRST, pattern);', explain: 'Clocks all 8 bits out sequentially on one data wire.' },
      { line: 'digitalWrite(LATCH_PIN, HIGH);', explain: 'Reveals all 8 outputs (Q0–Q7) simultaneously without flicker.' },
    ],
    runExpectation: 'Outputs Q0–Q7 on the SR1 chip light up one by one in a smooth 8-bit chase using only 3 Arduino pins.',
    runWhy: 'A real 74HC595 stores shifted bits internally and updates outputs together when Latch pulses HIGH.',
    tasks: [
      { title: 'Pin savings', changePrompt: 'Compare 3 pins (Data/Clock/Latch) vs 8 direct pins.', juniorChangePrompt: 'Count how many pins you save with a shift chip!', predictQuestion: 'How many Arduino pins drive a 74HC595?', predictOptions: ['3 pins', '8 pins', '16 pins'], correctPredictionIndex: 0, explanation: 'Only DS, SH_CP, and ST_CP are needed for all 8 outputs.' },
      { title: 'Reverse direction', changePrompt: 'Change (pos + 1) % 4 to (pos + 3) % 4.', juniorChangePrompt: 'Imagine making the light run backwards!', predictQuestion: 'Which direction does the LED chase move?', predictOptions: ['Backwards (Q3 → Q2 → Q1 → Q0)', 'Stops', 'All stay ON'], correctPredictionIndex: 0, explanation: 'Adding 3 mod 4 subtracts 1 cleanly without negative numbers.' },
      { title: 'Purpose of Latch', changePrompt: 'Consider shifting bits before revealing them.', juniorChangePrompt: 'Why close the curtain before updating the stage?', predictQuestion: 'What does the Latch pin prevent on a 74HC595?', predictOptions: ['Visible flicker while bits shift into place', 'Short circuits', 'High voltage'], correctPredictionIndex: 0, explanation: 'Outputs update simultaneously only when Latch goes HIGH.' },
    ],
    quiz: [
      { question: 'How many outputs does a single 74HC595 chip provide?', juniorQuestion: 'How many lights can one 74HC595 control?', options: ['8 outputs', '2 outputs', '32 outputs'], correctIndex: 0, why: '74HC595 is an 8-bit serial-in, parallel-out shift register.' },
      { question: 'Which Arduino helper sends a byte serially to a shift register?', juniorQuestion: 'What Arduino command sends 8 bits in a row?', options: ['shiftOut()', 'analogRead()', 'tone()'], correctIndex: 0, why: 'shiftOut() clocks out 8 bits one by one.' },
      { question: 'Can two 74HC595 chips be daisy-chained for 16 LEDs?', juniorQuestion: 'Can you connect two shift chips together?', options: ['Yes, using the Q7\' overflow pin on 3 Arduino pins', 'No, never', 'Only on 12V'], correctIndex: 0, why: 'Daisy-chaining passes overflow bits straight to the next register.' },
    ],
  }),
  buildLesson({
    number: 45,
    level: 3,
    title: '8-LED Binary Counter',
    juniorTitle: 'Count in Computer Binary!',
    summary: 'Count from 0 to 255 in true 8-bit binary by pairing a 74HC595 shift register with a display.',
    aim: 'Wire SR1 (74HC595) + SEG1 (7-segment display) and use shiftOut() to display live 8-bit binary values 0–255.',
    juniorAim: 'Watch computers count all the way to 255 using 1s and 0s!',
    whatYouLearn: ['Reading full 8-bit binary place values (1 to 128)', 'Using shiftOut() for fast binary counting', 'Previewing shifted bytes on a live display'],
    circuit: shiftCounterCircuit(45),
    simulatorStatus: 'supported',
    code: `// Experiment 45: 8-Bit Binary Counter (0-255 Live!)
const int DATA_PIN = 11;
const int LATCH_PIN = 8;
const int CLOCK_PIN = 12;
int n = 0;

void setup() {
  pinMode(DATA_PIN, OUTPUT);
  pinMode(LATCH_PIN, OUTPUT);
  pinMode(CLOCK_PIN, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  digitalWrite(LATCH_PIN, LOW);
  shiftOut(DATA_PIN, CLOCK_PIN, MSBFIRST, n);
  digitalWrite(LATCH_PIN, HIGH);
  Serial.print("Decimal: ");
  Serial.println(n);
  n = (n + 1) % 256;
  delay(350);
}`,
    codeLines: [
      { line: 'shiftOut(DATA_PIN, CLOCK_PIN, MSBFIRST, n);', explain: 'Sends all 8 bits of n straight to the shift register outputs.' },
      { line: 'n = (n + 1) % 256;', explain: 'Cycles continuously through all 256 8-bit states (0–255).' },
    ],
    runExpectation: 'SR1 displays the live 8-bit binary pattern 0–255 while SEG1 mirrors the shifted byte and Serial prints decimal n.',
    runWhy: 'Each output pin Q0–Q7 represents a power of 2: 1, 2, 4, 8, 16, 32, 64, 128.',
    tasks: [
      { title: 'Decode binary 1010', changePrompt: 'Add the place values where bit = 1 (8 + 2).', juniorChangePrompt: 'Which number lights up the 8 light and the 2 light?', predictQuestion: 'What decimal number is binary 1010?', predictOptions: ['10', '6', '12'], correctPredictionIndex: 0, explanation: '8 + 0 + 2 + 0 = 10.' },
      { title: 'Check max 8-bit count', changePrompt: 'Compute 2^8 - 1 for a full 8-LED counter.', juniorChangePrompt: 'Remember 255 from PWM!', predictQuestion: 'What is the highest number 8 binary LEDs can show?', predictOptions: ['255', '15', '100'], correctPredictionIndex: 0, explanation: '8 bits represent 0 through 255 (256 total states).' },
      { title: 'Faster counting', changePrompt: 'Change delay(500) to delay(200).', juniorChangePrompt: 'Try a shorter Wait block!', predictQuestion: 'How long does a full 0–15 cycle take at 200 ms per count?', predictOptions: ['3.2 seconds', '16 seconds', '0.2 seconds'], correctPredictionIndex: 0, explanation: '16 × 0.2 s = 3.2 seconds.' },
    ],
    quiz: [
      { question: 'What is decimal 15 in 4-bit binary?', juniorQuestion: 'When all 4 lights are ON (8+4+2+1), what number is it?', options: ['1111', '1000', '0111'], correctIndex: 0, why: '8 + 4 + 2 + 1 = 15.' },
      { question: 'Which operator masks out just the lowest bit of a number?', juniorQuestion: 'Which symbol checks if the last bit is 1?', options: ['& 1', '+ 1', '* 2'], correctIndex: 0, why: 'Bitwise AND with 1 clears all higher bits.' },
      { question: 'How many states can 4 bits hold?', juniorQuestion: 'How many different patterns can 4 lights make?', options: ['16 (0–15)', '8', '4'], correctIndex: 0, why: '2^4 = 16 distinct binary patterns.' },
    ],
  }),
];
