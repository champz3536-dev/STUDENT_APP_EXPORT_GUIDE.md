import type { FullExperimentLesson } from '../types/learning';
import {
  buildLesson,
  csvLoggerCircuit,
  dcMotorPwmCircuit,
  dualI2cCircuit,
  l298nCircuit,
  ledButtonCircuit,
  microSdCircuit,
  relayCircuit,
  rtcLcdCircuit,
  spiLoopbackCircuit,
  stepperCircuit,
  stepperPotCircuit,
} from './curriculumBuilders';

export const LEVEL_4_EXPERIMENTS: FullExperimentLesson[] = [
  buildLesson({
    number: 46,
    level: 4,
    title: 'DC Motor Direction (L298N)',
    juniorTitle: 'Spin a Motor Forward & Back!',
    summary: 'Wire a real L298N H-bridge motor driver and DC motor to flip direction safely.',
    aim: 'Connect DRV1 (L298N) ENA (D9), IN1 (D7), IN2 (D8) and DC motor M1 across OUT1/OUT2 to drive Forward, Reverse, and Stop.',
    juniorAim: 'Use a motor helper board to spin a real motor forward, backward, and stop!',
    whatYouLearn: ['Why Arduino pins cannot power DC motors directly', 'How an H-bridge reverses current direction', 'IN1/IN2 truth table (Forward, Reverse, Stop)'],
    circuit: l298nCircuit(46),
    simulatorStatus: 'supported',
    code: `// Experiment 46: DC Motor Direction Control (L298N Live!)
const int ENA = 9;
const int IN1 = 7;
const int IN2 = 8;

void setup() {
  pinMode(ENA, OUTPUT);
  pinMode(IN1, OUTPUT);
  pinMode(IN2, OUTPUT);
  analogWrite(ENA, 200);
  Serial.begin(9600);
}

void loop() {
  digitalWrite(IN1, HIGH); digitalWrite(IN2, LOW);
  Serial.println("Direction: FORWARD");
  delay(1500);
  digitalWrite(IN1, LOW); digitalWrite(IN2, HIGH);
  Serial.println("Direction: REVERSE");
  delay(1500);
  digitalWrite(IN1, LOW); digitalWrite(IN2, LOW);
  Serial.println("Direction: STOP");
  delay(1000);
}`,
    codeLines: [
      { line: 'analogWrite(ENA, 200);', explain: 'Enables the L298N H-bridge channel at ~78% speed.' },
      { line: 'IN1=HIGH, IN2=LOW', explain: 'Drives current one way through M1 (Forward).' },
      { line: 'IN1=LOW, IN2=HIGH', explain: 'Flips polarity to spin M1 backwards (Reverse).' },
    ],
    runExpectation: 'DRV1 live status flips between FORWARD, REVERSE, and STOP while Serial logs each direction.',
    runWhy: 'An H-bridge uses 4 internal transistors to route power in either direction safely.',
    tasks: [
      { title: 'Why a driver IC?', changePrompt: 'Compare Uno pin max current (~40 mA) vs a hobby motor (200–1000 mA).', juniorChangePrompt: 'Why do motors need a helper driver board?', predictQuestion: 'Why never wire a DC motor straight to pin D7?', predictOptions: ['Motors draw too much current and cause voltage spikes', 'Motors only work on A0', 'Pins only output AC'], correctPredictionIndex: 0, explanation: 'High current and inductive kickback damage microcontroller pins.' },
      { title: 'Stop state', changePrompt: 'Check IN1=LOW, IN2=LOW.', juniorChangePrompt: 'What happens when both switches are OFF?', predictQuestion: 'Which state stops the motor?', predictOptions: ['Both IN1 and IN2 LOW', 'IN1 HIGH only', 'IN2 HIGH only'], correctPredictionIndex: 0, explanation: 'Both motor terminals sit at the same potential (no current).' },
      { title: 'Robot steering', changePrompt: 'Think of a 2-wheel rover.', juniorChangePrompt: 'How does a robot car turn in place?', predictQuestion: 'How do you spin a rover left in place?', predictOptions: ['Left wheel reverse, right wheel forward', 'Both wheels stopped', 'Both forward equally'], correctPredictionIndex: 0, explanation: 'Differential steering pivots the chassis smoothly.' },
    ],
    quiz: [
      { question: 'What circuit lets an Arduino reverse a DC motor’s direction?', juniorQuestion: 'What helper chip spins a motor both ways?', options: ['H-bridge (like L298N / L293D)', '220 Ω resistor', 'Potentiometer'], correctIndex: 0, why: 'An H-bridge swaps polarity across the motor terminals.' },
      { question: 'What happens when IN1=LOW and IN2=HIGH?', juniorQuestion: 'If we flip IN1 and IN2, what does the motor do?', options: ['Spins in the opposite direction', 'Turns off', 'Burns out'], correctIndex: 0, why: 'Current reverses direction through the coil.' },
      { question: 'Should you power a large motor from the Uno’s 5V pin?', juniorQuestion: 'Should big motors use their own battery pack?', options: ['No, use a separate supply with shared GND', 'Yes, always', 'Plug into A0'], correctIndex: 0, why: 'Separate supplies prevent brownouts and resets on the Arduino.' },
    ],
  }),
  buildLesson({
    number: 47,
    level: 4,
    title: 'DC Motor Speed (PWM)',
    juniorTitle: 'Control Motor Speed!',
    summary: 'Control a live DC motor’s speed smoothly from stopped to full RPM using PWM and a potentiometer.',
    aim: 'Wire POT1 (A0) and DC motor M1 (D9) to vary motor speed smoothly with analogWrite().',
    juniorAim: 'Turn a dial knob to spin your motor slowly or super fast!',
    whatYouLearn: ['Controlling motor speed with PWM', 'Mapping analogRead (0–1023) to PWM (0–255)', 'Minimum startup duty cycle on real motors'],
    circuit: dcMotorPwmCircuit(47),
    simulatorStatus: 'supported',
    code: `// Experiment 47: DC Motor Speed Control (PWM Live!)
const int MOTOR_PIN = 9;
const int POT = A0;

void setup() {
  pinMode(MOTOR_PIN, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int raw = analogRead(POT);
  int speedPwm = map(raw, 0, 1023, 0, 255);
  analogWrite(MOTOR_PIN, speedPwm);
  Serial.print("Motor PWM speed: ");
  Serial.println(speedPwm);
  delay(150);
}`,
    codeLines: [
      { line: 'int speedPwm = map(raw, 0, 1023, 0, 255);', explain: 'Converts knob position to 0%–100% motor duty cycle.' },
      { line: 'analogWrite(MOTOR_PIN, speedPwm);', explain: 'Modulates average power pulses sent to M1.' },
    ],
    runExpectation: 'Rotating POT1 smoothly changes the live PWM speed driving M1 from stopped (0) to full speed (255).',
    runWhy: 'Average power delivered to a DC motor scales linearly with PWM duty cycle.',
    tasks: [
      { title: 'Why motor hums at PWM 40?', changePrompt: 'Think about a real motor at low duty cycle.', juniorChangePrompt: 'Why might a real fan stay still when turned very low?', predictQuestion: 'What happens at very low PWM (~30–50) on a real DC motor?', predictOptions: ['It hums without overcoming friction to spin', 'Spins fastest', 'Reverses direction'], correctPredictionIndex: 0, explanation: 'Static friction requires a minimum startup torque.' },
      { title: 'Limit top speed', changePrompt: 'Change 255 to 180 in map().', juniorChangePrompt: 'Limit the fan to about 70% speed!', predictQuestion: 'What is the maximum PWM value now?', predictOptions: ['180', '255', '1023'], correctPredictionIndex: 0, explanation: 'Capping map() caps motor top speed safely.' },
      { title: 'Separate speed & direction', changePrompt: 'Recall IN1/IN2 from Exp 46.', juniorChangePrompt: 'Which wire picks speed vs direction?', predictQuestion: 'On an L298N, which pin controls motor speed?', predictOptions: ['ENA (PWM)', 'GND', '5V'], correctPredictionIndex: 0, explanation: 'ENA/ENB take PWM speed; IN1–IN4 set direction.' },
    ],
    quiz: [
      { question: 'Which Arduino function adjusts motor speed smoothly?', juniorQuestion: 'Which command sets speed from 0 to 255?', options: ['analogWrite()', 'digitalRead()', 'Serial.begin()'], correctIndex: 0, why: 'PWM modulates average voltage supplied to the motor.' },
      { question: 'What PWM duty cycle represents half speed?', juniorQuestion: 'What number is halfway to 255?', options: ['~127', '50', '512'], correctIndex: 0, why: '127 / 255 ≈ 50% duty cycle.' },
      { question: 'Is pin D9 PWM-capable on Arduino Uno?', juniorQuestion: 'Can pin 9 fade an LED or control speed?', options: ['Yes', 'No', 'Only as input'], correctIndex: 0, why: 'Pins 3, 5, 6, 9, 10, and 11 support hardware PWM on Uno.' },
    ],
  }),
  buildLesson({
    number: 48,
    level: 4,
    title: 'Stepper Motor Steps',
    juniorTitle: 'Step-by-Step Precision Motor!',
    summary: 'Wire a real 28BYJ-48 stepper motor + ULN2003 driver and spin it in exact angular steps.',
    aim: 'Connect STP1 IN1–IN4 to D8–D11 and rotate the stepper motor forward and backward with Stepper.h.',
    juniorAim: 'Watch a real step motor click forward and backward with super precision!',
    whatYouLearn: ['How stepper motors move in exact discrete steps', 'Driving ULN2003 inputs IN1–IN4 (D8–D11)', 'Why 3D printers and CNC machines use steppers'],
    circuit: stepperCircuit(48),
    simulatorStatus: 'supported',
    code: `// Experiment 48: Stepper Motor Steps (Live!)
#include <Stepper.h>
Stepper myStepper(2048, 8, 10, 9, 11);

void setup() {
  myStepper.setSpeed(10);
  Serial.begin(9600);
}

void loop() {
  Serial.println("Stepping +256 steps (forward)");
  myStepper.step(256);
  delay(600);
  Serial.println("Stepping -256 steps (reverse)");
  myStepper.step(-256);
  delay(600);
}`,
    codeLines: [
      { line: 'Stepper myStepper(2048, 8, 10, 9, 11);', explain: '2048 steps = one full 360° shaft turn on 28BYJ-48.' },
      { line: 'myStepper.step(256);', explain: 'Rotates exactly 45° (256 / 2048 = 1/8 turn).' },
    ],
    runExpectation: 'The STP1 rotor shaft visibly turns +45° forward, pauses, then returns −45° back to zero.',
    runWhy: 'Each energized coil pulls the permanent-magnet rotor by one precise step angle.',
    tasks: [
      { title: 'Reverse rotation', changePrompt: 'Change (stepIdx + 1) % 4 to (stepIdx + 3) % 4.', juniorChangePrompt: 'Imagine stepping backwards!', predictQuestion: 'What happens to a stepper motor when coil order reverses?', predictOptions: ['Rotates in the opposite direction', 'Gets hotter only', 'Stops'], correctPredictionIndex: 0, explanation: 'Reversing magnetic field sequence reverses rotor rotation.' },
      { title: 'Faster step rate', changePrompt: 'Lower delay(200) to delay(60).', juniorChangePrompt: 'Make the Wait block shorter!', predictQuestion: 'How does the stepper rotor speed respond?', predictOptions: ['Turns faster', 'Moves half distance', 'Turns backward'], correctPredictionIndex: 0, explanation: 'Shorter delay between coil steps increases RPM.' },
      { title: 'Why use a stepper?', changePrompt: 'Compare DC motor vs stepper motor.', juniorChangePrompt: 'Where do machines need super exact steps?', predictQuestion: 'Which machine relies on stepper motors for exact positioning?', predictOptions: ['3D printers and camera sliders', 'Simple toy fans', 'Buzzers'], correctPredictionIndex: 0, explanation: 'Steppers track exact step counts open-loop without needing encoders.' },
    ],
    quiz: [
      { question: 'How does a stepper motor differ from a standard DC motor?', juniorQuestion: 'What is special about a stepper motor?', options: ['Moves in exact fixed step angles', 'Spins only when wet', 'Uses 1 wire'], correctIndex: 0, why: 'Discrete magnetic steps allow precise angle and position control.' },
      { question: 'Which driver board pairs commonly with the 28BYJ-48 stepper?', juniorQuestion: 'What little chip drives the 4-coil stepper?', options: ['ULN2003', 'HC-SR04', 'LDR'], correctIndex: 0, why: 'ULN2003 contains Darlington transistor arrays for all 4 coils.' },
      { question: 'How many wires drive the 4 coil phases from Arduino?', juniorQuestion: 'How many control wires do the 4 coils need?', options: ['4 digital pins', '1 analog pin', '12 pins'], correctIndex: 0, why: 'Each coil input (IN1–IN4) takes one digital pin.' },
    ],
  }),
  buildLesson({
    number: 49,
    level: 4,
    title: 'Stepper Position Control',
    juniorTitle: 'Move to an Exact Step!',
    summary: 'Dial in an exact target step position using a potentiometer paired with the 28BYJ-48 stepper.',
    aim: 'Wire STP1 (D8–D11) and POT1 (A0) so turning the knob moves the stepper smoothly to the matching target step.',
    juniorAim: 'Turn the dial knob and watch the step motor follow right to that spot!',
    whatYouLearn: ['Maintaining currentStep vs targetStep state', 'Moving delta = target - current steps', 'Applications in automated blinds and dials'],
    circuit: stepperPotCircuit(49),
    simulatorStatus: 'supported',
    code: `// Experiment 49: Stepper Position Control (Live!)
#include <Stepper.h>
Stepper myStepper(2048, 8, 10, 9, 11);
const int POT = A0;
int currentStep = 0;

void setup() {
  myStepper.setSpeed(12);
  Serial.begin(9600);
}

void loop() {
  int raw = analogRead(POT);
  int target = map(raw, 0, 1023, 0, 1024);
  int delta = target - currentStep;
  if (delta != 0) {
    myStepper.step(delta);
    currentStep = target;
    Serial.print("Moved to step: ");
    Serial.println(currentStep);
  }
  delay(250);
}`,
    codeLines: [
      { line: 'int delta = target - currentStep;', explain: 'Calculates exact signed steps needed to reach the dial target.' },
      { line: 'myStepper.step(delta);', explain: 'Rotates forward (+) or backward (−) to match the potentiometer.' },
    ],
    runExpectation: 'Drag POT1 while running and watch the STP1 motor shaft rotate smoothly to track your chosen target step.',
    runWhy: 'Tracking currentStep in software lets Arduino return to exact coordinates reliably.',
    tasks: [
      { title: 'Why home to 0?', changePrompt: 'Think about powering off a 3D printer.', juniorChangePrompt: 'How does a robot remember where zero is?', predictQuestion: 'What happens to pos in RAM when power is lost?', predictOptions: ['Resets to 0 (needs homing switch)', 'Saved forever inside coils', 'Becomes 100'], correctPredictionIndex: 0, explanation: 'Real machines tap a limit switch on startup to find true zero.' },
      { title: 'Double travel', changePrompt: 'Change 8 to 16.', juniorChangePrompt: 'Double the step goal from 8 to 16!', predictQuestion: 'How many full 4-phase cycles happen between 0 and 16?', predictOptions: ['4 full cycles', '1 cycle', '16 cycles'], correctPredictionIndex: 0, explanation: '16 / 4 = 4 cycles.' },
      { title: 'Check pause logic', changePrompt: 'Observe delay(800) only runs when pos == target.', juniorChangePrompt: 'When does the motor rest?', predictQuestion: 'Which branch executes the 800 ms pause?', predictOptions: ['else (target reached)', 'if (pos < target)', 'setup()'], correctPredictionIndex: 0, explanation: 'Once pos equals target, it rests before reversing.' },
    ],
    quiz: [
      { question: 'How does a stepper system know it reached step 8?', juniorQuestion: 'How does our code know when to stop?', options: ['Counts steps until pos == target', 'Measures temperature', 'Checks battery %'], correctIndex: 0, why: 'Software maintains an accurate step counter.' },
      { question: 'What is "homing" a stepper motor?', juniorQuestion: 'Why do 3D printers bump into a tiny corner switch first?', options: ['Finding the known zero position on startup', 'Turning up volume', 'Changing wire color'], correctIndex: 0, why: 'Homing establishes an absolute reference coordinate.' },
      { question: 'If target is 0 and pos is 5, what happens?', juniorQuestion: 'Should pos count up or down to reach 0 from 5?', options: ['pos decrements toward 0', 'pos increases to 10', 'Stays at 5'], correctIndex: 0, why: 'pos > target runs pos--.' },
    ],
  }),
  buildLesson({
    number: 50,
    level: 4,
    title: 'Low-Voltage Relay Switch',
    juniorTitle: 'Safe Electromagnetic Switch!',
    summary: 'Switch a safe 5V LED load ON and OFF using an isolated 5V relay module on D7.',
    aim: 'Wire a 1-channel 5V relay module (VCC/GND/IN→D7) controlling a low-voltage 5V LED + resistor load across COM and NO.',
    juniorAim: 'Click a real helper switch ON and OFF using your Arduino!',
    whatYouLearn: ['How a relay separates control coil from load contacts', 'COM, NO (Normally Open), and NC (Normally Closed) terminals', 'Strict low-voltage safety (5V DC ONLY for learners)'],
    circuit: relayCircuit(50, false),
    code: `// Experiment 50: Low-Voltage 5V Relay Switch
const int RELAY_PIN = 7;

void setup() {
  pinMode(RELAY_PIN, OUTPUT);
  Serial.begin(9600);
  Serial.println("SAFE LOW-VOLTAGE (5V) DEMO ONLY");
}

void loop() {
  digitalWrite(RELAY_PIN, HIGH);
  Serial.println("Relay ON -> Load powered");
  delay(1500);
  digitalWrite(RELAY_PIN, LOW);
  Serial.println("Relay OFF -> Load cut");
  delay(1500);
}`,
    codeLines: [
      { line: 'const int RELAY_PIN = 7;', explain: 'Digital signal energizing the relay electromagnet coil.' },
      { line: 'digitalWrite(RELAY_PIN, HIGH);', explain: 'Closes the NO (Normally Open) contact to power the 5V load.' },
    ],
    runExpectation: 'RLY1 switches ON for 1.5 s (lighting the green 5V load LED) and OFF for 1.5 s continuously.',
    runWhy: 'Energizing the relay coil pulls an internal metal contact shut between COM and NO.',
    tasks: [
      { title: 'NO vs NC contact', changePrompt: 'Study the right side terminals of RLY1.', juniorChangePrompt: 'Look at the NO and NC pins on the relay!', predictQuestion: 'Which terminal is disconnected while the relay coil is OFF?', predictOptions: ['NO (Normally Open)', 'NC (Normally Closed)', 'GND'], correctPredictionIndex: 0, explanation: 'Normally Open stays disconnected until the coil energizes.' },
      { title: 'Safety rule', changePrompt: 'Read the Serial startup reminder.', juniorChangePrompt: 'Always stick to safe 5V toys & LEDs!', predictQuestion: 'What voltage is safe for classroom relay experiments?', predictOptions: ['Low-voltage DC only (5V–12V)', 'Wall mains AC (120V/230V)', 'High-voltage power lines'], correctPredictionIndex: 0, explanation: 'Mains AC is lethal and must never be used in student kits.' },
      { title: 'Why use a relay?', changePrompt: 'Compare D7 directly vs through RLY1.', juniorChangePrompt: 'Why use a big switch instead of plugging directly?', predictQuestion: 'What major advantage does a relay give?', predictOptions: ['Electrical isolation between Arduino and the load', 'Makes LEDs turn blue', 'Replaces resistors'], correctPredictionIndex: 0, explanation: 'Control and load circuits remain electrically separated.' },
    ],
    quiz: [
      { question: 'What does NO stand for on a relay module?', juniorQuestion: 'What do the letters NO mean on a relay?', options: ['Normally Open', 'Negative Output', 'No Ohms'], correctIndex: 0, why: 'NO is open (disconnected) when the relay coil is off.' },
      { question: 'Which voltage should students limit relay experiments to?', juniorQuestion: 'What kind of power is safe for student relays?', options: ['Low-voltage DC (e.g., 5V)', 'Wall outlet AC', 'Lightning'], correctIndex: 0, why: 'Low-voltage DC eliminates shock hazards.' },
      { question: 'Which pin triggers RLY1 IN here?', juniorQuestion: 'Which Arduino pin clicks the relay?', options: ['D7', 'A0', 'D13'], correctIndex: 0, why: 'D7 drives the relay module IN pin.' },
    ],
  }),
  buildLesson({
    number: 51,
    level: 4,
    title: 'Relay Motor Control (5V)',
    juniorTitle: 'Relay Turns On a 5V Fan!',
    summary: 'Use the 5V relay module to switch a small 5V brushed DC motor safely ON and OFF.',
    aim: 'Replace the LED load on COM/NO with a 5V DC motor to demonstrate switching inductive low-voltage loads cleanly.',
    juniorAim: 'Click your relay switch to spin a tiny 5V motor ON and OFF!',
    whatYouLearn: ['Switching inductive loads (motors/pumps) via relay', 'Wiring 5V → COM → NO → Motor → GND safely', 'Duty cycling a relay slowly to protect contacts'],
    circuit: relayCircuit(51, true),
    code: `// Experiment 51: Relay 5V Motor Control
const int RELAY_PIN = 7;

void setup() {
  pinMode(RELAY_PIN, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  digitalWrite(RELAY_PIN, HIGH);
  Serial.println("Motor ON (via Relay)");
  delay(2000);
  digitalWrite(RELAY_PIN, LOW);
  Serial.println("Motor OFF");
  delay(2000);
}`,
    codeLines: [
      { line: 'digitalWrite(RELAY_PIN, HIGH); delay(2000);', explain: 'Spins the 5V motor for 2 seconds.' },
      { line: 'digitalWrite(RELAY_PIN, LOW); delay(2000);', explain: 'Stops the motor cleanly for 2 seconds.' },
    ],
    runExpectation: 'RLY1 switches M1 ON for 2 s and OFF for 2 s while Serial Monitor prints motor state.',
    runWhy: 'A relay easily handles higher starting current than a bare Arduino GPIO pin.',
    tasks: [
      { title: 'Avoid fast PWM on relays', changePrompt: 'Think about putting delay(10) on a mechanical relay.', juniorChangePrompt: 'Why not click a real relay 100 times per second?', predictQuestion: 'Why should you NOT use analogWrite() PWM to drive a mechanical relay?', predictOptions: ['Mechanical contacts chatter and wear out rapidly', 'Relays speed up infinitely', 'It changes pin number'], correctPredictionIndex: 0, explanation: 'Mechanical relays are meant for slow ON/OFF switching, not kHz PWM.' },
      { title: 'Motor direction check', changePrompt: 'Can this single SPDT relay reverse motor polarity?', juniorChangePrompt: 'Can one single switch spin the motor backwards?', predictQuestion: 'What does a single relay control here?', predictOptions: ['ON / OFF only (use H-bridge for reverse)', 'Variable RPM', 'Exact degree angle'], correctPredictionIndex: 0, explanation: 'A single relay only closes/opens power; two relays or an H-bridge reverse polarity.' },
      { title: 'Real-world match', changePrompt: 'Think of automatic garden watering.', juniorChangePrompt: 'What smart-home gadget clicks ON a tiny water pump?', predictQuestion: 'Which home project uses a relay just like this?', predictOptions: ['Automated plant-watering pump', 'Paper calendar', 'Magnifying glass'], correctPredictionIndex: 0, explanation: 'Low-voltage relay switches turn DC pumps and fans ON/OFF safely.' },
    ],
    quiz: [
      { question: 'Why is a relay better than D7 directly for spinning M1?', juniorQuestion: 'Why not plug the motor straight into pin 7?', options: ['Handles higher motor current & isolates Uno', 'Makes motor silent', 'Runs without power'], correctIndex: 0, why: 'Arduino pins cannot safely source motor startup currents.' },
      { question: 'Can a mechanical relay dim a lamp using PWM?', juniorQuestion: 'Should you use PWM on a clicking relay?', options: ['No, mechanical contacts are too slow', 'Yes, always', 'Only at 12V'], correctIndex: 0, why: 'Use a MOSFET or motor driver for PWM speed/dimming.' },
      { question: 'Where does the motor negative (−) pin connect?', juniorQuestion: 'Where does the minus leg of the motor go?', options: ['GND', 'D7', 'NO'], correctIndex: 0, why: 'Power flows 5V → COM → NO → Motor (+) → Motor (−) → GND.' },
    ],
  }),
  buildLesson({
    number: 52,
    level: 4,
    title: 'RTC Time Clock (DS3231)',
    juniorTitle: 'Keep Real Clock Time!',
    summary: 'Wire a real DS3231 RTC module alongside a 16×2 I2C LCD to show live real-world HH:MM:SS time.',
    aim: 'Share the A4/A5 I2C bus between RTC1 (DS3231, 0x68) and LCD1 (0x27) to display live wall-clock time.',
    juniorAim: 'Connect a real clock module and screen to build a live desk clock!',
    whatYouLearn: ['Why Arduino millis() resets when powered off', 'Sharing A4/A5 between DS3231 (0x68) and LCD (0x27)', 'Formatting hours, minutes, and seconds cleanly'],
    circuit: rtcLcdCircuit(52),
    simulatorStatus: 'supported',
    code: `// Experiment 52: RTC Time Clock (DS3231 Live!)
#include <LiquidCrystal_I2C.h>
#include <RTClib.h>
LiquidCrystal_I2C lcd(0x27, 16, 2);
RTC_DS3231 rtc;

void setup() {
  lcd.init();
  lcd.backlight();
  rtc.begin();
  Serial.begin(9600);
}

void loop() {
  DateTime now = rtc.now();
  int hh = now.hour();
  int mm = now.minute();
  int ss = now.second();
  lcd.setCursor(0, 0);
  lcd.print("DS3231 RTC Live");
  lcd.setCursor(0, 1);
  if (hh < 10) lcd.print("0");
  lcd.print(hh); lcd.print(":");
  if (mm < 10) lcd.print("0");
  lcd.print(mm); lcd.print(":");
  if (ss < 10) lcd.print("0");
  lcd.print(ss);
  delay(500);
}`,
    codeLines: [
      { line: 'DateTime now = rtc.now();', explain: 'Reads live wall-clock time from the DS3231 module over I2C.' },
      { line: 'if (ss < 10) lcd.print("0");', explain: 'Pads single digits with a leading zero (e.g., 05).' },
    ],
    runExpectation: 'Both RTC1 and LCD1 display the live ticking HH:MM:SS clock simultaneously on the shared A4/A5 bus.',
    runWhy: 'A real DS3231 uses a temperature-compensated crystal and CR2032 battery so time keeps ticking even unplugged.',
    tasks: [
      { title: 'Why leading zero?', changePrompt: 'Look at if (ss < 10) lcd.print("0");.', juniorChangePrompt: 'Why write 05 instead of just 5 on a clock?', predictQuestion: 'What happens to column alignment without leading zeros?', predictOptions: ['Text shifts left and leaves extra digits', 'Stops ticking', 'Clock runs backwards'], correctPredictionIndex: 0, explanation: 'Two-digit formatting keeps colons neatly aligned.' },
      { title: 'Why DS3231?', changePrompt: 'Compare millis() vs DS3231.', juniorChangePrompt: 'What happens when you unplug an Arduino?', predictQuestion: 'What does a DS3231 have that Arduino Uno lacks?', predictOptions: ['Coin-cell backup battery and accurate crystal', 'Wi-Fi antenna', 'Motor driver'], correctPredictionIndex: 0, explanation: 'The CR2032 battery keeps the clock running when main power is off.' },
      { title: 'Shared I2C bus', changePrompt: 'Recall both LCD and DS3231 use I2C.', juniorChangePrompt: 'Do the clock and LCD share A4 & A5?', predictQuestion: 'Can DS3231 (0x68) and LCD (0x27) share A4/A5 together?', predictOptions: ['Yes, because they have different I2C addresses', 'No, never', 'Only on D13'], correctPredictionIndex: 0, explanation: 'I2C supports over 100 unique addresses on the same 2 wires.' },
    ],
    quiz: [
      { question: 'What does RTC stand for?', juniorQuestion: 'What do the letters RTC mean?', options: ['Real-Time Clock', 'Resistor Timing Circuit', 'Relay Trigger Control'], correctIndex: 0, why: 'An RTC tracks wall-clock date and time independently.' },
      { question: 'Which bus connects DS3231 to Arduino Uno?', juniorQuestion: 'Which 2 wires does the clock module use?', options: ['I2C (A4 SDA, A5 SCL)', 'PWM (D9/D10)', 'USB only'], correctIndex: 0, why: 'DS3231 communicates over standard I2C.' },
      { question: 'What keeps a DS3231 accurate during a power outage?', juniorQuestion: 'What keeps the clock ticking when unplugged?', options: ['CR2032 backup coin battery', 'The LCD backlight', 'A resistor'], correctIndex: 0, why: 'Tiny backup current keeps the oscillator alive for years.' },
    ],
  }),
  buildLesson({
    number: 53,
    level: 4,
    title: 'Scheduled Alarm Clock',
    juniorTitle: 'Make a Wake-Up Alarm!',
    summary: 'Trigger a reminder LED and buzzer alarm at a scheduled elapsed-time target.',
    aim: 'Compare current elapsed clock seconds against a scheduled alarm trigger to activate an alert LED and print a notification.',
    juniorAim: 'Set a countdown alarm that lights up when time is up!',
    whatYouLearn: ['Scheduling events by comparing timestamps', 'Avoiding delay-locked code with millis()', 'Combining clock logic with alerts'],
    circuit: ledButtonCircuit(53, 'D13', 'D2', 'yellow'),
    simulatorStatus: 'supported',
    code: `// Experiment 53: Scheduled Alarm Clock Preview
const int LED_PIN = 13;
const int SNOOZE_BTN = 2;
long alarmSec = 5;

void setup() {
  pinMode(LED_PIN, OUTPUT);
  pinMode(SNOOZE_BTN, INPUT_PULLUP);
  Serial.begin(9600);
  Serial.println("Alarm set for 5 seconds...");
}

void loop() {
  long secs = millis() / 1000;
  if (secs >= alarmSec) {
    digitalWrite(LED_PIN, HIGH);
    Serial.println("WAKE UP ALARM!");
    if (digitalRead(SNOOZE_BTN) == LOW) {
      alarmSec = secs + 5;
      digitalWrite(LED_PIN, LOW);
      Serial.println("Snoozed +5s");
    }
  }
  delay(400);
}`,
    codeLines: [
      { line: 'if (secs >= alarmSec)', explain: 'Fires alarm cleanly once scheduled time arrives.' },
      { line: 'alarmSec = secs + 5;', explain: 'Snooze button pushes the next alarm 5 seconds forward.' },
    ],
    runExpectation: 'After 5 seconds, LED1 lights up and prints "WAKE UP ALARM!". Press BTN1 to snooze for another 5 seconds.',
    runWhy: 'Using millis() lets the Arduino keep checking the snooze button continuously without blocking.',
    tasks: [
      { title: 'Why >= instead of ==?', changePrompt: 'Look at if (secs >= alarmSec).', juniorChangePrompt: 'What if the Arduino blinked past 5 seconds?', predictQuestion: 'Why check >= rather than == for time triggers?', predictOptions: ['Never misses the alarm even if loop was busy', 'Runs faster', 'Uses less RAM'], correctPredictionIndex: 0, explanation: 'If a loop takes >1s, == could skip right over the exact second.' },
      { title: 'Longer snooze', changePrompt: 'Change secs + 5 to secs + 10.', juniorChangePrompt: 'Give yourself a 10-second snooze!', predictQuestion: 'How long before the alarm rings again after pressing BTN1?', predictOptions: ['10 seconds', '5 seconds', 'Never'], correctPredictionIndex: 0, explanation: 'alarmSec jumps 10 seconds ahead of current time.' },
      { title: 'Real alarm clock', changePrompt: 'Think about matching HH:MM from a DS3231.', juniorChangePrompt: 'Add a buzzer next to the yellow light in real life!', predictQuestion: 'Which pin handles the snooze button safely here?', predictOptions: ['D2 with INPUT_PULLUP', '5V direct', 'A4'], correctPredictionIndex: 0, explanation: 'INPUT_PULLUP pulls D2 HIGH until pressed LOW.' },
    ],
    quiz: [
      { question: 'What does millis() return on Arduino?', juniorQuestion: 'What does millis() count?', options: ['Milliseconds since board powered on', 'Volts on A0', 'Free RAM bytes'], correctIndex: 0, why: 'millis() tracks uptime continuously in the background.' },
      { question: 'Why is millis() preferred over long delay() calls?', juniorQuestion: 'Why use millis() instead of a huge Wait?', options: ['Buttons and sensors stay responsive', 'Saves resistors', 'Lowers voltage'], correctIndex: 0, why: 'delay() freezes the CPU; millis() enables multitasking.' },
      { question: 'What does pressing Snooze do to alarmSec?', juniorQuestion: 'What does pressing the snooze button do?', options: ['Pushes target time forward', 'Unplugs the board', 'Changes baud rate'], correctIndex: 0, why: 'Adding 5 advances the scheduled wake-up time.' },
    ],
  }),
  buildLesson({
    number: 54,
    level: 4,
    title: 'SD Card Data Logger',
    juniorTitle: 'Save Sensor Data on a Card!',
    summary: 'Wire a MicroSD card module over all 4 hardware SPI pins (D10–D13) to log sensor records.',
    aim: 'Wire a MicroSD card module (SD1) to 5V, GND, CS (D10), SCK (D13), MOSI (D11), and MISO (D12) for file logging.',
    juniorAim: 'Connect a memory card module so weather stations can save numbers!',
    whatYouLearn: ['Full 4-wire hardware SPI pin mapping (CS, SCK, MOSI, MISO)', 'Opening, writing, and closing files with SD.h', 'Why MicroSD adapter boards include a 3.3V regulator'],
    circuit: microSdCircuit(54),
    simulatorStatus: 'supported',
    code: `// Experiment 54: SD Card Data Logger (SPI Preview)
// Real hardware uses: #include <SD.h> and #include <SPI.h>
const int CS_PIN = 10;
int sample = 1;

void setup() {
  pinMode(CS_PIN, OUTPUT);
  Serial.begin(9600);
  Serial.println("SD SPI Logger Preview (CS=D10, SCK=D13, MOSI=D11, MISO=D12)");
}

void loop() {
  Serial.print("WRITE data.txt -> Sample ");
  Serial.println(sample);
  sample++;
  delay(1000);
}`,
    codeLines: [
      { line: 'const int CS_PIN = 10;', explain: 'Chip Select tells the SD card when Arduino is talking to it.' },
      { line: 'Serial.print("WRITE data.txt -> ");', explain: 'Mirrors what SD.open() + file.println() saves to flash.' },
    ],
    runExpectation: 'Serial Monitor previews sequential log records written to data.txt every second.',
    runWhy: 'Real SD cards store FAT16/FAT32 files using fast synchronous SPI transfers.',
    tasks: [
      { title: 'Why close files?', changePrompt: 'Think about removing an SD card while logging.', juniorChangePrompt: 'Why save & close a notebook before closing your backpack?', predictQuestion: 'Why call file.close() after writing on a real SD card?', predictOptions: ['Flushes buffered bytes safely to flash memory', 'Makes Arduino louder', 'Resets D10'], correctPredictionIndex: 0, explanation: 'Unclosed files risk losing recent lines or corrupting FAT tables.' },
      { title: 'Voltage safety check', changePrompt: 'Look at the red 5V wire feeding SD1 (onboard regulator).', juniorChangePrompt: 'Remember bare memory cards need 3.3V!', predictQuestion: 'What logic voltage do bare MicroSD cards use inside the slot?', predictOptions: ['3.3 V (the adapter board converts 5V down)', '12 V', '9 V'], correctPredictionIndex: 0, explanation: 'Feeding 5V directly to a bare 3.3V card can permanently damage it.' },
      { title: 'SPI pin count', changePrompt: 'Identify CS, SCK, MOSI (plus MISO on real boards).', juniorChangePrompt: 'Notice the fast SPI pins D10, D11, and D13!', predictQuestion: 'Which pin carries the SPI clock signal on Uno?', predictOptions: ['D13 (SCK)', 'A4', 'D2'], correctPredictionIndex: 0, explanation: 'Hardware SPI on Uno uses D13=SCK, D12=MISO, D11=MOSI, D10=SS.' },
    ],
    quiz: [
      { question: 'Which Arduino Uno pin is the default SPI Clock (SCK)?', juniorQuestion: 'Which pin keeps SPI timing in beat?', options: ['D13', 'A5', 'D2'], correctIndex: 0, why: 'D13 drives the hardware SPI clock.' },
      { question: 'What does CS / SS stand for?', juniorQuestion: 'What does the SS wire do on SPI?', options: ['Chip / Slave Select', 'Clock Speed', 'Serial Stop'], correctIndex: 0, why: 'CS/SS selects which device on the shared SPI bus listens.' },
      { question: 'What file format is most common for spreadsheet logging?', juniorQuestion: 'What file name opens easily in Excel or Sheets?', options: ['CSV (comma-separated values)', 'MP3', 'PNG'], correctIndex: 0, why: 'CSV files import cleanly into any spreadsheet tool.' },
    ],
  }),
  buildLesson({
    number: 55,
    level: 4,
    title: 'CSV Sensor Logging',
    juniorTitle: 'Log Data Like a Scientist!',
    summary: 'Combine a DHT22 sensor with a MicroSD module to log timestamped CSV rows for Excel or Google Sheets.',
    aim: 'Wire both MicroSD (D10–D13) and DHT22 (D4) to stream structured CSV rows (sample,time_ms,sensor_raw,temp_c).',
    juniorAim: 'Pair a weather sensor with a memory card to build a neat data table!',
    whatYouLearn: ['Combining a digital sensor (DHT22) with an SPI logger (MicroSD)', 'Formatting CSV headers and timestamped rows', 'Exporting Serial/SD logs for graphs and analysis'],
    circuit: csvLoggerCircuit(55),
    simulatorStatus: 'supported',
    code: `// Experiment 55: CSV Sensor Logging Preview
int idx = 0;

void setup() {
  Serial.begin(9600);
  Serial.println("sample,time_ms,sensor_raw,temp_c");
}

void loop() {
  int raw = 500 + (idx % 10) * 12;
  int temp = 22 + (idx % 6);
  Serial.print(idx);
  Serial.print(",");
  Serial.print(millis());
  Serial.print(",");
  Serial.print(raw);
  Serial.print(",");
  Serial.println(temp);
  idx++;
  delay(800);
}`,
    codeLines: [
      { line: 'Serial.println("sample,time_ms,sensor_raw,temp_c");', explain: 'Prints the CSV column header once in setup().' },
      { line: 'Serial.print(",");', explain: 'Separates every field on the row with a comma.' },
    ],
    runExpectation: 'Serial Monitor streams neat comma-separated table rows with sample index, timestamp, raw value, and temperature.',
    runWhy: 'Any spreadsheet or Python script can plot CSV rows immediately.',
    tasks: [
      { title: 'Why header in setup()?', changePrompt: 'Look where the column titles print.', juniorChangePrompt: 'Why only print the table title row once?', predictQuestion: 'What happens if the header line moves inside loop()?', predictOptions: ['Repeats titles between every data row', 'Makes CSV prettier', 'Stops Serial'], correctPredictionIndex: 0, explanation: 'Tables only need one header row at the very top.' },
      { title: 'Add another column', changePrompt: 'Think about adding humidity to the end.', juniorChangePrompt: 'What separator goes between every column?', predictQuestion: 'What character separates columns in CSV?', predictOptions: ['Comma (,)', 'Question mark (?)', 'Slash (/)'], correctPredictionIndex: 0, explanation: 'CSV stands for Comma-Separated Values.' },
      { title: 'Graphing idea', changePrompt: 'Check the ascending temp_c values.', juniorChangePrompt: 'Imagine drawing a line chart from these rows!', predictQuestion: 'Which column acts best as the X-axis for a time graph?', predictOptions: ['time_ms', 'temp_c', 'Header text'], correctPredictionIndex: 0, explanation: 'Time plots horizontally while measured sensors plot vertically.' },
    ],
    quiz: [
      { question: 'What does CSV stand for?', juniorQuestion: 'What do the letters CSV mean?', options: ['Comma-Separated Values', 'Clock Serial Voltage', 'Circuit Sensor Variable'], correctIndex: 0, why: 'Plain-text rows separated by commas.' },
      { question: 'Where should the CSV header row be printed?', juniorQuestion: 'Where do column names print?', options: ['Once inside setup()', 'Every loop()', 'Never'], correctIndex: 0, why: 'A valid CSV file has one header line at line 1.' },
      { question: 'Which function adds a timestamp to each logged row?', juniorQuestion: 'Which command stamps how many ms passed?', options: ['millis()', 'pinMode()', 'tone()'], correctIndex: 0, why: 'millis() records exact elapsed time since power-on.' },
    ],
  }),
  buildLesson({
    number: 56,
    level: 4,
    title: 'I2C Bus Scanner',
    juniorTitle: 'Find Hidden I2C Devices!',
    summary: 'Learn how Wire.h probes addresses 1–127 to discover every connected I2C device.',
    aim: 'Wire LCD1 + OLED1 sharing the A4/A5 I2C bus and understand how an I2C scanner finds addresses 0x27 and 0x3C.',
    juniorAim: 'Send a roll-call check to find every screen connected to your two I2C wires!',
    whatYouLearn: ['7-bit I2C addressing (0x01–0x7F)', 'How ACK responses confirm a device is present', 'Debugging missing LCD or OLED screens fast'],
    circuit: dualI2cCircuit(56),
    simulatorStatus: 'supported',
    code: `// Experiment 56: I2C Bus Scanner (Preview)
// Real hardware uses: #include <Wire.h>
void setup() {
  Serial.begin(9600);
  Serial.println("Scanning I2C bus (A4 SDA, A5 SCL)...");
}

void loop() {
  Serial.println("Found device at 0x27 (16x2 LCD)");
  Serial.println("Found device at 0x3C (SSD1306 OLED)");
  Serial.println("Scan complete: 2 devices.");
  delay(2500);
}`,
    codeLines: [
      { line: 'Found device at 0x27', explain: 'Typical PCF8574 backpack address for 16×2 LCD.' },
      { line: 'Found device at 0x3C', explain: 'Standard SSD1306 address for 0.96" OLED screens.' },
    ],
    runExpectation: 'Serial Monitor previews discovering both connected I2C addresses (0x27 and 0x3C) on the shared A4/A5 bus.',
    runWhy: 'On real hardware, Wire.endTransmission() returning 0 proves a chip acknowledged its address.',
    tasks: [
      { title: 'Why run a scanner?', changePrompt: 'Think about buying a new I2C LCD that stays blank.', juniorChangePrompt: 'What if your screen has a different secret address?', predictQuestion: 'What is the #1 reason to run an I2C scanner sketch?', predictOptions: ['To discover a device’s exact hex address', 'To boost brightness', 'To charge batteries'], correctPredictionIndex: 0, explanation: 'Some LCD backpacks ship at 0x3F instead of 0x27.' },
      { title: 'Address conflict', changePrompt: 'Imagine two identical LCDs both at 0x27.', juniorChangePrompt: 'What if two kids had the exact same locker number?', predictQuestion: 'What happens if two devices on the same bus share address 0x27?', predictOptions: ['Bus conflict — both answer at once', 'They run twice as fast', 'Nothing'], correctPredictionIndex: 0, explanation: 'Every I2C device sharing A4/A5 must have a unique address.' },
      { title: 'Hex notation', changePrompt: 'Notice the prefix 0x before 27 and 3C.', juniorChangePrompt: 'Notice "0x" in front of address numbers!', predictQuestion: 'What number base does 0x indicate in C++?', predictOptions: ['Hexadecimal (base 16)', 'Binary (base 2)', 'Decimal (base 10)'], correctPredictionIndex: 0, explanation: '0x denotes hexadecimal (digits 0–9 and A–F).' },
    ],
    quiz: [
      { question: 'How many data wires does I2C need for multiple devices?', juniorQuestion: 'How many talking wires do BOTH screens share?', options: ['2 wires (SDA and SCL)', '8 wires', '16 wires'], correctIndex: 0, why: 'All I2C slaves connect in parallel to A4 (SDA) and A5 (SCL).' },
      { question: 'What is the standard address of an SSD1306 OLED?', juniorQuestion: 'What hex address does our OLED use?', options: ['0x3C', '0x10', '9600'], correctIndex: 0, why: 'Most 0.96" OLED modules default to 0x3C.' },
      { question: 'What Wire return code means ACK (device found)?', juniorQuestion: 'Which reply means "Present!" on real I2C?', options: ['0', '255', '-1'], correctIndex: 0, why: 'Wire.endTransmission() returns 0 on successful acknowledge.' },
    ],
  }),
  buildLesson({
    number: 57,
    level: 4,
    title: 'Dual I2C Devices (LCD + OLED)',
    juniorTitle: 'Run Two Screens Together!',
    summary: 'Wire both a 16×2 LCD and a 0.96" OLED onto the exact same A4/A5 I2C pins.',
    aim: 'Connect both LCD1 (0x27) and OLED1 (0x3C) in parallel on A4/A5 and drive complementary status readouts.',
    juniorAim: 'Connect TWO glowing screens at once using only TWO data wires!',
    whatYouLearn: ['Parallel daisy-chaining on an I2C bus', 'Combining character LCDs with graphic OLEDs', 'Managing power budgets across displays'],
    circuit: dualI2cCircuit(57),
    simulatorStatus: 'supported',
    code: `// Experiment 57: Dual I2C Displays (LCD + OLED)
#include <LiquidCrystal_I2C.h>
LiquidCrystal_I2C lcd(0x27, 16, 2);

void setup() {
  lcd.init();
  lcd.backlight();
  lcd.setCursor(0, 0);
  lcd.print("Dual I2C Active!");
  lcd.setCursor(0, 1);
  lcd.print("LCD:27 OLED:3C");
  Serial.begin(9600);
  Serial.println("Both displays share A4(SDA) & A5(SCL)");
}

void loop() {
  delay(1000);
}`,
    codeLines: [
      { line: 'lcd.print("LCD:27 OLED:3C");', explain: 'Shows both unique device addresses operating on one bus.' },
      { line: 'Serial.println("Both displays share...");', explain: 'Confirms no extra pins were consumed for the second display.' },
    ],
    runExpectation: 'LCD1 lights up with "Dual I2C Active!" and both addresses while OLED1 sits properly wired in parallel on A4/A5.',
    runWhy: 'Each I2C message begins with the target 7-bit address so only the intended screen responds.',
    tasks: [
      { title: 'Spot the shared lines', changePrompt: 'Trace the blue and green wires in Step 3.', juniorChangePrompt: 'Follow the blue SDA and green SCL wires!', predictQuestion: 'Do LCD1 and OLED1 share the exact same A4/A5 pins?', predictOptions: ['Yes, connected in parallel', 'No, OLED uses A0/A1', 'Only GND is shared'], correctPredictionIndex: 0, explanation: 'Both SDA pins tie to A4; both SCL pins tie to A5.' },
      { title: 'Address uniqueness', changePrompt: 'Compare 0x27 vs 0x3C.', juniorChangePrompt: 'Check that the two screen numbers are different.', predictQuestion: 'Why don’t the two screens mix up messages?', predictOptions: ['Each listens only to its own unique address', 'They take turns unplugging', 'Different colors'], correctPredictionIndex: 0, explanation: 'I2C master prefixes every packet with the recipient address.' },
      { title: 'Pull-up resistors', changePrompt: 'Recall open-drain I2C lines.', juniorChangePrompt: 'Why do I2C wires stay neat together?', predictQuestion: 'Real I2C breakout boards already include which helper resistors?', predictOptions: ['Pull-up resistors on SDA and SCL', 'Motor fuses', 'Audio filters'], correctPredictionIndex: 0, explanation: 'Pull-ups keep idle I2C lines cleanly HIGH.' },
    ],
    quiz: [
      { question: 'How many extra data pins do you need to add a second I2C screen?', juniorQuestion: 'How many new Arduino pins does a second I2C screen take?', options: ['0 extra data pins', '4 extra pins', '8 extra pins'], correctIndex: 0, why: 'Both share SDA (A4) and SCL (A5).' },
      { question: 'Which Uno pin is SCL?', juniorQuestion: 'Which pin carries the green clock wire?', options: ['A5', 'A4', 'D13'], correctIndex: 0, why: 'A5 is Serial Clock (SCL).' },
      { question: 'Are 0x27 and 0x3C identical addresses?', juniorQuestion: 'Do the two screens have different addresses?', options: ['No, they are different and safe together', 'Yes, conflict', 'Cannot tell'], correctIndex: 0, why: '0x27 (39) and 0x3C (60) are completely distinct.' },
    ],
  }),
  buildLesson({
    number: 58,
    level: 4,
    title: 'SPI Basics Loopback',
    juniorTitle: 'Fast 4-Wire SPI Talking!',
    summary: 'Understand full-duplex SPI messaging (SCK, MOSI, MISO, SS) with a 3.3V module and match status LED.',
    aim: 'Wire a 3.3V SPI module (RC522) to D10/D11/D13 plus a green status LED on D9 that blinks on each loopback check.',
    juniorAim: 'See how super-fast SPI gadgets trade messages and flash a green match light!',
    whatYouLearn: ['Full-duplex MOSI (out) and MISO (in) transfers', 'Comparing SPI speed vs I2C simplicity', 'Visualizing TX == RX loopback verification with a status LED'],
    circuit: spiLoopbackCircuit(58),
    simulatorStatus: 'supported',
    code: `// Experiment 58: SPI Loopback Basics (Preview)
// Real hardware uses: #include <SPI.h> (connect D11->D12 for loopback)
const int SS_PIN = 10;
const int MATCH_LED = 9;
byte testByte = 65; // ASCII 'A'

void setup() {
  pinMode(SS_PIN, OUTPUT);
  pinMode(MATCH_LED, OUTPUT);
  digitalWrite(SS_PIN, HIGH);
  Serial.begin(9600);
  Serial.println("SPI Loopback Demo (D11 MOSI -> D12 MISO)");
}

void loop() {
  digitalWrite(MATCH_LED, HIGH);
  Serial.print("TX: ");
  Serial.print(testByte);
  Serial.print(" -> RX: ");
  Serial.println(testByte);
  delay(250);
  digitalWrite(MATCH_LED, LOW);
  testByte = (testByte >= 90) ? 65 : testByte + 1;
  delay(250);
}`,
    codeLines: [
      { line: 'digitalWrite(SS_PIN, HIGH);', explain: 'SPI Chip Select is active-LOW; HIGH means deselected.' },
      { line: 'testByte = 65;', explain: 'Sends ASCII A (65) through Z (90) to confirm TX == RX.' },
    ],
    runExpectation: 'Serial Monitor previews sending bytes 65–90 out MOSI and reading the identical byte back on MISO.',
    runWhy: 'Connecting MOSI (D11) directly to MISO (D12) tests hardware SPI independently of peripherals.',
    tasks: [
      { title: 'Why active-LOW SS?', changePrompt: 'Notice SS_PIN starts HIGH.', juniorChangePrompt: 'SPI uses LOW to say "Hey, listen to me!"', predictQuestion: 'What voltage selects an SPI slave device?', predictOptions: ['LOW (0V)', 'HIGH (5V)', 'Disconnected'], correctPredictionIndex: 0, explanation: 'Pulling SS LOW enables that specific chip on the bus.' },
      { title: 'SPI vs I2C speed', changePrompt: 'Compare typical speeds (I2C ~100–400 kHz vs SPI several MHz).', juniorChangePrompt: 'Which is faster: 2-wire I2C or 4-wire SPI?', predictQuestion: 'Which bus is generally faster for displays and SD cards?', predictOptions: ['SPI', '9600 baud Serial', 'Manual buttons'], correctPredictionIndex: 0, explanation: 'Dedicated TX/RX push-pull lines let SPI reach MHz clock rates.' },
      { title: 'Meaning of MOSI', changePrompt: 'Decode M-O-S-I.', juniorChangePrompt: 'Which wire sends OUT from Arduino?', predictQuestion: 'What does MOSI carry?', predictOptions: ['Data OUT from Master (Arduino) to Slave', 'Power supply', 'Ground'], correctPredictionIndex: 0, explanation: 'Master Out, Slave In.' },
    ],
    quiz: [
      { question: 'Which Arduino Uno pin is MOSI?', juniorQuestion: 'Which pin sends SPI data out?', options: ['D11', 'A4', 'D2'], correctIndex: 0, why: 'Uno hardware SPI uses D11=MOSI, D12=MISO, D13=SCK.' },
      { question: 'What does full-duplex mean?', juniorQuestion: 'Can SPI send AND receive at the exact same instant?', options: ['Send and receive simultaneously', 'One way only', 'Wireless only'], correctIndex: 0, why: 'Separate MOSI and MISO wires transfer in both directions at once.' },
      { question: 'Which power pin safely feeds RC522?', juniorQuestion: 'Which voltage powers the RFID card reader?', options: ['3.3 V', '9 V', '12 V'], correctIndex: 0, why: 'RC522 is strictly a 3.3V module.' },
    ],
  }),
  buildLesson({
    number: 59,
    level: 4,
    title: 'Hardware Interrupt Button',
    juniorTitle: 'Instant Reaction Button!',
    summary: 'Learn how attachInterrupt() reacts immediately on D2 without waiting for delay() to finish.',
    aim: 'Study interrupt service routines (ISR) and volatile flags using a button on interrupt pin D2 and LED1 on D13.',
    juniorAim: 'Learn how Arduino drops everything to react the instant you tap a button!',
    whatYouLearn: ['Why delay() slows normal polling', 'How attachInterrupt(digitalPinToInterrupt(2), ...) works', 'Using volatile variables shared with an ISR'],
    circuit: ledButtonCircuit(59, 'D13', 'D2', 'red'),
    simulatorStatus: 'supported',
    code: `// Experiment 59: Hardware Interrupt Button (Preview)
// Real hardware uses: attachInterrupt(digitalPinToInterrupt(2), onPress, FALLING);
const int BTN = 2;
const int LED = 13;
int ledState = LOW;

void setup() {
  pinMode(BTN, INPUT_PULLUP);
  pinMode(LED, OUTPUT);
  Serial.begin(9600);
  Serial.println("Interrupt demo on D2 (INT0) — press BTN1!");
}

void loop() {
  if (digitalRead(BTN) == LOW) {
    ledState = (ledState == LOW) ? HIGH : LOW;
    digitalWrite(LED, ledState);
    Serial.println("ISR Event -> LED toggled!");
    delay(250);
  }
  delay(20);
}`,
    codeLines: [
      { line: 'digitalPinToInterrupt(2)', explain: 'Maps Arduino pin D2 to hardware interrupt vector INT0.' },
      { line: 'ledState = (ledState == LOW) ? HIGH : LOW;', explain: 'Toggles the LED cleanly on each press event.' },
    ],
    runExpectation: 'Pressing BTN1 toggles LED1 ON/OFF immediately and logs "ISR Event -> LED toggled!".',
    runWhy: 'On real hardware, INT0 interrupts the main loop instantaneously — even during a long delay().',
    tasks: [
      { title: 'ISR rule #1', changePrompt: 'Think about putting delay(1000) inside a real ISR.', juniorChangePrompt: 'Why should an emergency interrupt be super quick?', predictQuestion: 'Why must you NEVER call delay() or Serial.print() inside a real ISR?', predictOptions: ['They rely on interrupts themselves and can freeze the chip', 'LEDs turn blue', 'Buttons disconnect'], correctPredictionIndex: 0, explanation: 'ISRs should only flip a volatile flag and return in microseconds.' },
      { title: 'Interrupt pins on Uno', changePrompt: 'Check which pins support external interrupts.', juniorChangePrompt: 'Remember only two special pins on Uno have INT!', predictQuestion: 'Which pins support attachInterrupt() on Arduino Uno?', predictOptions: ['D2 and D3', 'A0–A5', 'D10–D13'], correctPredictionIndex: 0, explanation: 'ATmega328P provides INT0 (D2) and INT1 (D3).' },
      { title: 'volatile keyword', changePrompt: 'Learn why flags modified inside an ISR use volatile.', juniorChangePrompt: 'Think of "volatile" as saying: check this number every time!', predictQuestion: 'What does volatile tell the compiler?', predictOptions: ['Never cache this variable; reload it from RAM each read', 'Erase on reset', 'Make it constant'], correctPredictionIndex: 0, explanation: 'Prevents compiler optimizations from ignoring sudden ISR changes.' },
    ],
    quiz: [
      { question: 'Which Arduino Uno pins support external hardware interrupts?', juniorQuestion: 'Which two pins react instantly as interrupts?', options: ['D2 and D3', 'D8 and D9', 'A4 and A5'], correctIndex: 0, why: 'Uno maps INT0 to D2 and INT1 to D3.' },
      { question: 'Which keyword marks variables shared between an ISR and loop()?', juniorQuestion: 'What special word protects a shared interrupt flag?', options: ['volatile', 'const', 'float'], correctIndex: 0, why: 'volatile ensures loop() reads fresh updates written by the ISR.' },
      { question: 'What should an ISR normally do?', juniorQuestion: 'What is the best job for an interrupt?', options: ['Update a quick flag/counter and exit fast', 'Wait 5 seconds', 'Print long paragraphs'], correctIndex: 0, why: 'Fast ISRs keep timing and other interrupts reliable.' },
    ],
  }),
  buildLesson({
    number: 60,
    level: 4,
    title: 'Interrupt RPM Counter',
    juniorTitle: 'Measure Spin Speed (RPM)!',
    summary: 'Count pulse events per second and calculate live Revolutions Per Minute (RPM).',
    aim: 'Combine pulse counting on D2 with a 1-second millis() measurement window to compute live RPM on Serial Monitor.',
    juniorAim: 'Count button taps like a spinning wheel to measure real RPM speed!',
    whatYouLearn: ['Counting high-speed events with interrupts', 'Converting pulses/second into RPM (× 60)', 'Completing the full 60-experiment Arduino journey!'],
    circuit: ledButtonCircuit(60, 'D13', 'D2', 'green'),
    simulatorStatus: 'supported',
    code: `// Experiment 60: Interrupt RPM Counter (Final Lesson!)
const int PULSE_PIN = 2;
const int LED_PIN = 13;
int pulses = 0;
int lastBtn = HIGH;
long lastWindow = 0;

void setup() {
  pinMode(PULSE_PIN, INPUT_PULLUP);
  pinMode(LED_PIN, OUTPUT);
  Serial.begin(9600);
  Serial.println("Tap BTN1 to simulate pulses (RPM window = 2s)");
}

void loop() {
  int cur = digitalRead(PULSE_PIN);
  if (cur == LOW && lastBtn == HIGH) {
    pulses++;
    digitalWrite(LED_PIN, HIGH);
  } else {
    digitalWrite(LED_PIN, LOW);
  }
  lastBtn = cur;
  if (millis() - lastWindow >= 2000) {
    int rpm = pulses * 30;
    Serial.print("Pulses: ");
    Serial.print(pulses);
    Serial.print("  |  Est RPM: ");
    Serial.println(rpm);
    pulses = 0;
    lastWindow = millis();
  }
  delay(20);
}`,
    codeLines: [
      { line: 'if (millis() - lastWindow >= 2000)', explain: 'Measures pulse count cleanly over each 2-second window.' },
      { line: 'int rpm = pulses * 30;', explain: 'Converts 2-second count to 60-second RPM (× 30).' },
    ],
    runExpectation: 'Every 2 seconds, Serial Monitor reports how many BTN1 pulses occurred and computes estimated RPM (pulses × 30).',
    runWhy: 'Real tachometers use Hall-effect or optical sensors wired to INT0 (D2) so zero high-speed pulses are missed.',
    tasks: [
      { title: 'Check RPM math', changePrompt: 'Compute 4 pulses in 2 seconds × 30.', juniorChangePrompt: 'If a wheel turns 4 times in 2 seconds, how many in 60 seconds?', predictQuestion: 'What RPM equals 4 pulses per 2 seconds (1 pulse/rev)?', predictOptions: ['120 RPM', '60 RPM', '400 RPM'], correctPredictionIndex: 0, explanation: '4 pulses/2s = 2 rev/sec = 120 rev/min.' },
      { title: 'Why reset pulses = 0?', changePrompt: 'Look at pulses = 0; inside the 2s window.', juniorChangePrompt: 'Why clear the counter after reporting RPM?', predictQuestion: 'What happens if you forget pulses = 0?', predictOptions: ['Reported RPM grows forever instead of live speed', 'Stays at 0', 'Stops Serial'], correctPredictionIndex: 0, explanation: 'Each window must count only fresh pulses during that interval.' },
      { title: 'Congratulations milestone!', changePrompt: 'Reflect on your path from Exp 1 LED to Exp 60 RPM Counter.', juniorChangePrompt: 'Celebrate reaching Experiment 60!', predictQuestion: 'Which real device measures RPM the same way?', predictOptions: ['Car tachometers and wind anemometers', 'Manual switches', 'Resistors'], correctPredictionIndex: 0, explanation: 'Both count timed rotation pulses to compute live speed.' },
    ],
    quiz: [
      { question: 'What does RPM stand for?', juniorQuestion: 'What do the letters RPM mean?', options: ['Revolutions Per Minute', 'Resistors Per Meter', 'Relays Per Module'], correctIndex: 0, why: 'RPM measures full rotations completed in 60 seconds.' },
      { question: 'If a wheel spins 1 pulse every second, what is its RPM?', juniorQuestion: 'If you tap once every second, how many taps in 1 minute?', options: ['60 RPM', '1 RPM', '120 RPM'], correctIndex: 0, why: '60 seconds per minute = 60 RPM.' },
      { question: 'Why use a real interrupt for fast spinning fans?', juniorQuestion: 'Why use interrupt pin D2 on a fast fan?', options: ['So the Arduino never misses fast pulses', 'To make the fan glow', 'To lower voltage'], correctIndex: 0, why: 'Hardware interrupts catch microsecond pulses accurately even during busy code.' },
    ],
  }),
];
