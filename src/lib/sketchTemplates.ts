import type { CircuitPart, CircuitWire } from '../types/project';

export interface SketchTemplate {
  id: string;
  name: string;
  description: string;
  code: string;
  buildCircuit: () => { parts: CircuitPart[]; wires: CircuitWire[] };
}

export const SKETCH_TEMPLATES: SketchTemplate[] = [
  {
    id: 'smart-blind-stick',
    name: 'Smart Blind Stick (Phase 4)',
    description: 'HC-SR04 obstacle detector with buzzer alarm, LED, servo pointer, potentiometer threshold, and 16×2 LCD.',
    code: `// Smart Blind Stick — Phase 4 Demo
// HC-SR04: TRIG -> D9, ECHO -> D10
// Buzzer:  (+)  -> D8  (sounds as obstacle gets closer)
// LED:     (+)  -> R1 (220 ohm) -> D13
// Servo:   SIG  -> D6  (sweeps as danger increases)
// Pot:     SIG  -> A0  (sets alert threshold 20..150 cm)
// LCD I2C: SDA  -> A4, SCL -> A5
#include <Servo.h>
#include <LiquidCrystal_I2C.h>

const int TRIG_PIN = 9;
const int ECHO_PIN = 10;
const int BUZZER_PIN = 8;
const int LED_PIN = 13;
const int SERVO_PIN = 6;
const int POT_PIN = A0;

Servo alertServo;
LiquidCrystal_I2C lcd(0x27, 16, 2);

int lastZone = -1;

void setup() {
  pinMode(TRIG_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);
  pinMode(BUZZER_PIN, OUTPUT);
  pinMode(LED_PIN, OUTPUT);
  alertServo.attach(SERVO_PIN);
  lcd.init();
  lcd.backlight();
  Serial.begin(9600);
  Serial.println("Smart Blind Stick ready");
}

void loop() {
  digitalWrite(TRIG_PIN, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG_PIN, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG_PIN, LOW);

  long duration = pulseIn(ECHO_PIN, HIGH);
  int distance = duration / 58;
  int potValue = analogRead(POT_PIN);
  int threshold = map(potValue, 0, 1023, 20, 150);

  lcd.setCursor(0, 0);
  lcd.print("Dist:");
  lcd.print(distance);
  lcd.print("cm T:");
  lcd.print(threshold);
  lcd.print("   ");

  int zone = 0;
  if (distance < 25) {
    zone = 2;
    digitalWrite(LED_PIN, HIGH);
    tone(BUZZER_PIN, 1320);
    alertServo.write(160);
    lcd.setCursor(0, 1);
    lcd.print("STOP! OBSTACLE  ");
  } else if (distance <= threshold) {
    zone = 1;
    digitalWrite(LED_PIN, HIGH);
    tone(BUZZER_PIN, 740);
    alertServo.write(90);
    lcd.setCursor(0, 1);
    lcd.print("CAUTION: NEARBY ");
  } else {
    zone = 0;
    digitalWrite(LED_PIN, LOW);
    noTone(BUZZER_PIN);
    alertServo.write(20);
    lcd.setCursor(0, 1);
    lcd.print("Path Clear      ");
  }

  if (zone != lastZone) {
    Serial.print("Distance: ");
    Serial.print(distance);
    Serial.print(" cm (threshold ");
    Serial.print(threshold);
    Serial.print(" cm) -> ");
    if (zone == 2) Serial.println("DANGER BEEP!");
    else if (zone == 1) Serial.println("Caution beep");
    else Serial.println("Clear");
    lastZone = zone;
  }

  delay(120);
}
`,
    buildCircuit: () => ({
      parts: [
        { id: 'uno_sb', type: 'arduino-uno', x: 80, y: 240, rotation: 0, label: 'UNO1' },
        {
          id: 'us_sb',
          type: 'hcsr04',
          x: 80,
          y: 70,
          rotation: 0,
          label: 'US1',
          props: { distanceCm: 100 },
        },
        {
          id: 'res_sb',
          type: 'resistor',
          x: 240,
          y: 120,
          rotation: 0,
          label: 'R1',
          props: { resistanceOhms: 220 },
        },
        {
          id: 'led_sb',
          type: 'led',
          x: 370,
          y: 80,
          rotation: 0,
          label: 'LED1',
          props: { ledColor: 'red' },
        },
        { id: 'bz_sb', type: 'buzzer', x: 470, y: 110, rotation: 0, label: 'BZ1' },
        {
          id: 'srv_sb',
          type: 'servo',
          x: 430,
          y: 230,
          rotation: 0,
          label: 'SRV1',
          props: { servoAngle: 20 },
        },
        { id: 'lcd_sb', type: 'lcd16x2', x: 410, y: 360, rotation: 0, label: 'LCD1' },
        {
          id: 'pot_sb',
          type: 'potentiometer',
          x: 210,
          y: 470,
          rotation: 0,
          label: 'POT1',
          props: { potPercent: 35 },
        },
      ],
      wires: [
        // HC-SR04
        { id: 'sb_us_vcc', fromPartId: 'us_sb', fromPin: 'VCC', toPartId: 'uno_sb', toPin: '5V', color: '#dc2626' },
        { id: 'sb_us_gnd', fromPartId: 'us_sb', fromPin: 'GND', toPartId: 'uno_sb', toPin: 'GND_TOP', color: '#1e293b' },
        { id: 'sb_us_trg', fromPartId: 'us_sb', fromPin: 'TRIG', toPartId: 'uno_sb', toPin: 'D9', color: '#0284c7' },
        { id: 'sb_us_ech', fromPartId: 'us_sb', fromPin: 'ECHO', toPartId: 'uno_sb', toPin: 'D10', color: '#16a34a' },
        // LED + resistor
        { id: 'sb_d13_r1', fromPartId: 'uno_sb', fromPin: 'D13', toPartId: 'res_sb', toPin: '1', color: '#d97706' },
        { id: 'sb_r1_led', fromPartId: 'res_sb', fromPin: '2', toPartId: 'led_sb', toPin: 'A', color: '#d97706' },
        { id: 'sb_led_gnd', fromPartId: 'led_sb', fromPin: 'K', toPartId: 'uno_sb', toPin: 'GND_TOP', color: '#1e293b' },
        // Buzzer
        { id: 'sb_d8_bz', fromPartId: 'uno_sb', fromPin: 'D8', toPartId: 'bz_sb', toPin: 'POS', color: '#7c3aed' },
        { id: 'sb_bz_gnd', fromPartId: 'bz_sb', fromPin: 'NEG', toPartId: 'uno_sb', toPin: 'GND1', color: '#1e293b' },
        // Servo
        { id: 'sb_srv_vcc', fromPartId: 'srv_sb', fromPin: 'VCC', toPartId: 'uno_sb', toPin: '5V', color: '#dc2626' },
        { id: 'sb_srv_gnd', fromPartId: 'srv_sb', fromPin: 'GND', toPartId: 'uno_sb', toPin: 'GND1', color: '#1e293b' },
        { id: 'sb_srv_sig', fromPartId: 'srv_sb', fromPin: 'SIG', toPartId: 'uno_sb', toPin: 'D6', color: '#d97706' },
        // 16x2 I2C LCD
        { id: 'sb_lcd_vcc', fromPartId: 'lcd_sb', fromPin: 'VCC', toPartId: 'uno_sb', toPin: '5V', color: '#dc2626' },
        { id: 'sb_lcd_gnd', fromPartId: 'lcd_sb', fromPin: 'GND', toPartId: 'uno_sb', toPin: 'GND2', color: '#1e293b' },
        { id: 'sb_lcd_sda', fromPartId: 'lcd_sb', fromPin: 'SDA', toPartId: 'uno_sb', toPin: 'A4', color: '#0284c7' },
        { id: 'sb_lcd_scl', fromPartId: 'lcd_sb', fromPin: 'SCL', toPartId: 'uno_sb', toPin: 'A5', color: '#16a34a' },
        // Potentiometer threshold dial
        { id: 'sb_pot_vcc', fromPartId: 'pot_sb', fromPin: 'VCC', toPartId: 'uno_sb', toPin: '5V', color: '#dc2626' },
        { id: 'sb_pot_gnd', fromPartId: 'pot_sb', fromPin: 'GND', toPartId: 'uno_sb', toPin: 'GND2', color: '#1e293b' },
        { id: 'sb_pot_sig', fromPartId: 'pot_sb', fromPin: 'SIG', toPartId: 'uno_sb', toPin: 'A0', color: '#7c3aed' },
      ],
    }),
  },
  {
    id: 'servo-pot-lcd',
    name: 'Potentiometer → Servo & LCD',
    description: 'Turn POT1 on A0 to rotate SRV1 on D9 and show angle on the 16×2 LCD.',
    code: `// Potentiometer Controls Servo & 16x2 LCD
#include <Servo.h>
#include <LiquidCrystal_I2C.h>

Servo dialServo;
LiquidCrystal_I2C lcd(0x27, 16, 2);

void setup() {
  dialServo.attach(9);
  lcd.init();
  lcd.backlight();
  Serial.begin(9600);
  Serial.println("Turn POT1 to sweep Servo");
}

void loop() {
  int raw = analogRead(A0);
  int angle = map(raw, 0, 1023, 0, 180);
  dialServo.write(angle);

  lcd.setCursor(0, 0);
  lcd.print("Pot: ");
  lcd.print(raw);
  lcd.print("     ");
  lcd.setCursor(0, 1);
  lcd.print("Angle: ");
  lcd.print(angle);
  lcd.print(" deg   ");

  delay(80);
}
`,
    buildCircuit: () => ({
      parts: [
        { id: 'uno_sp', type: 'arduino-uno', x: 90, y: 200, rotation: 0, label: 'UNO1' },
        {
          id: 'pot_sp',
          type: 'potentiometer',
          x: 130,
          y: 440,
          rotation: 0,
          label: 'POT1',
          props: { potPercent: 50 },
        },
        {
          id: 'srv_sp',
          type: 'servo',
          x: 420,
          y: 120,
          rotation: 0,
          label: 'SRV1',
          props: { servoAngle: 90 },
        },
        { id: 'lcd_sp', type: 'lcd16x2', x: 410, y: 270, rotation: 0, label: 'LCD1' },
      ],
      wires: [
        { id: 'sp_pot_vcc', fromPartId: 'pot_sp', fromPin: 'VCC', toPartId: 'uno_sp', toPin: '5V', color: '#dc2626' },
        { id: 'sp_pot_gnd', fromPartId: 'pot_sp', fromPin: 'GND', toPartId: 'uno_sp', toPin: 'GND2', color: '#1e293b' },
        { id: 'sp_pot_sig', fromPartId: 'pot_sp', fromPin: 'SIG', toPartId: 'uno_sp', toPin: 'A0', color: '#7c3aed' },
        { id: 'sp_srv_vcc', fromPartId: 'srv_sp', fromPin: 'VCC', toPartId: 'uno_sp', toPin: '5V', color: '#dc2626' },
        { id: 'sp_srv_gnd', fromPartId: 'srv_sp', fromPin: 'GND', toPartId: 'uno_sp', toPin: 'GND1', color: '#1e293b' },
        { id: 'sp_srv_sig', fromPartId: 'srv_sp', fromPin: 'SIG', toPartId: 'uno_sp', toPin: 'D9', color: '#d97706' },
        { id: 'sp_lcd_vcc', fromPartId: 'lcd_sp', fromPin: 'VCC', toPartId: 'uno_sp', toPin: '5V', color: '#dc2626' },
        { id: 'sp_lcd_gnd', fromPartId: 'lcd_sp', fromPin: 'GND', toPartId: 'uno_sp', toPin: 'GND2', color: '#1e293b' },
        { id: 'sp_lcd_sda', fromPartId: 'lcd_sp', fromPin: 'SDA', toPartId: 'uno_sp', toPin: 'A4', color: '#0284c7' },
        { id: 'sp_lcd_scl', fromPartId: 'lcd_sp', fromPin: 'SCL', toPartId: 'uno_sp', toPin: 'A5', color: '#16a34a' },
      ],
    }),
  },
  {
    id: 'button-led',
    name: 'Button Controls LED',
    description: 'Press BTN1 on pin D2 to turn LED1 on pin D13 on and off.',
    code: `// Button Controls LED (Phase 3 Test)
// Wire: BTN1 between D2 and GND (uses INPUT_PULLUP)
// Wire: D13 -> 220 ohm resistor -> LED1 (+) -> GND
const int BUTTON_PIN = 2;
const int LED_PIN = 13;

int lastState = HIGH;

void setup() {
  pinMode(BUTTON_PIN, INPUT_PULLUP);
  pinMode(LED_PIN, OUTPUT);
  Serial.begin(9600);
  Serial.println("Ready: press BTN1 to toggle LED1");
}

void loop() {
  int state = digitalRead(BUTTON_PIN);
  if (state == LOW) {
    digitalWrite(LED_PIN, HIGH);
  } else {
    digitalWrite(LED_PIN, LOW);
  }

  if (state != lastState) {
    if (state == LOW) {
      Serial.println("Button pressed -> LED ON");
    } else {
      Serial.println("Button released -> LED OFF");
    }
    lastState = state;
  }
  delay(20);
}
`,
    buildCircuit: () => ({
      parts: [
        { id: 'uno_tpl', type: 'arduino-uno', x: 100, y: 200, rotation: 0, label: 'UNO1' },
        {
          id: 'res_tpl',
          type: 'resistor',
          x: 160,
          y: 100,
          rotation: 0,
          label: 'R1',
          props: { resistanceOhms: 220 },
        },
        {
          id: 'led_tpl',
          type: 'led',
          x: 310,
          y: 70,
          rotation: 0,
          label: 'LED1',
          props: { ledColor: 'red' },
        },
        { id: 'btn_tpl', type: 'button', x: 470, y: 120, rotation: 0, label: 'BTN1' },
      ],
      wires: [
        { id: 'w1', fromPartId: 'uno_tpl', fromPin: 'D13', toPartId: 'res_tpl', toPin: '1', color: '#dc2626' },
        { id: 'w2', fromPartId: 'res_tpl', fromPin: '2', toPartId: 'led_tpl', toPin: 'A', color: '#d97706' },
        { id: 'w3', fromPartId: 'led_tpl', fromPin: 'K', toPartId: 'uno_tpl', toPin: 'GND_TOP', color: '#1e293b' },
        { id: 'w4', fromPartId: 'uno_tpl', fromPin: 'D2', toPartId: 'btn_tpl', toPin: '1A', color: '#0284c7' },
        { id: 'w5', fromPartId: 'btn_tpl', fromPin: '2B', toPartId: 'uno_tpl', toPin: 'GND1', color: '#1e293b' },
      ],
    }),
  },
  {
    id: 'blink-d13',
    name: 'Blink LED (D13)',
    description: 'Blinks LED1 on pin D13 every half second and prints status.',
    code: `// Blink LED on Pin 13
const int LED_PIN = 13;
int count = 0;

void setup() {
  pinMode(LED_PIN, OUTPUT);
  Serial.begin(9600);
  Serial.println("Blink started on D13");
}

void loop() {
  count++;
  digitalWrite(LED_PIN, HIGH);
  Serial.print("ON  #");
  Serial.println(count);
  delay(500);

  digitalWrite(LED_PIN, LOW);
  Serial.println("OFF");
  delay(500);
}
`,
    buildCircuit: () => ({
      parts: [
        { id: 'uno_tpl', type: 'arduino-uno', x: 100, y: 200, rotation: 0, label: 'UNO1' },
        {
          id: 'res_tpl',
          type: 'resistor',
          x: 160,
          y: 100,
          rotation: 0,
          label: 'R1',
          props: { resistanceOhms: 220 },
        },
        {
          id: 'led_tpl',
          type: 'led',
          x: 320,
          y: 70,
          rotation: 0,
          label: 'LED1',
          props: { ledColor: 'green' },
        },
      ],
      wires: [
        { id: 'w1', fromPartId: 'uno_tpl', fromPin: 'D13', toPartId: 'res_tpl', toPin: '1', color: '#dc2626' },
        { id: 'w2', fromPartId: 'res_tpl', fromPin: '2', toPartId: 'led_tpl', toPin: 'A', color: '#16a34a' },
        { id: 'w3', fromPartId: 'led_tpl', fromPin: 'K', toPartId: 'uno_tpl', toPin: 'GND_TOP', color: '#1e293b' },
      ],
    }),
  },
  {
    id: 'buzzer-alert',
    name: 'Buzzer Tone Alert',
    description: 'Plays alternating tones on pin D8 with a button trigger.',
    code: `// Buzzer Tone Alert on Pin D8
const int BUZZER_PIN = 8;

void setup() {
  pinMode(BUZZER_PIN, OUTPUT);
  Serial.begin(9600);
  Serial.println("Buzzer test ready");
}

void loop() {
  Serial.println("Tone: 880 Hz");
  tone(BUZZER_PIN, 880);
  delay(350);

  noTone(BUZZER_PIN);
  delay(250);

  Serial.println("Tone: 1175 Hz");
  tone(BUZZER_PIN, 1175);
  delay(350);

  noTone(BUZZER_PIN);
  delay(650);
}
`,
    buildCircuit: () => ({
      parts: [
        { id: 'uno_tpl', type: 'arduino-uno', x: 100, y: 200, rotation: 0, label: 'UNO1' },
        { id: 'bz_tpl', type: 'buzzer', x: 460, y: 220, rotation: 0, label: 'BZ1' },
      ],
      wires: [
        { id: 'w1', fromPartId: 'uno_tpl', fromPin: 'D8', toPartId: 'bz_tpl', toPin: 'POS', color: '#7c3aed' },
        { id: 'w2', fromPartId: 'bz_tpl', fromPin: 'NEG', toPartId: 'uno_tpl', toPin: 'GND1', color: '#1e293b' },
      ],
    }),
  },
  {
    id: 'fade-pwm',
    name: 'Fade PWM LED (D9)',
    description: 'Smoothly fades LED1 brightness using analogWrite on PWM pin D9.',
    code: `// Smooth PWM LED Fade on Pin D9
const int LED_PIN = 9;

void setup() {
  pinMode(LED_PIN, OUTPUT);
  Serial.begin(9600);
  Serial.println("PWM fade started on D9");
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
}
`,
    buildCircuit: () => ({
      parts: [
        { id: 'uno_tpl', type: 'arduino-uno', x: 100, y: 200, rotation: 0, label: 'UNO1' },
        {
          id: 'res_tpl',
          type: 'resistor',
          x: 190,
          y: 100,
          rotation: 0,
          label: 'R1',
          props: { resistanceOhms: 220 },
        },
        {
          id: 'led_tpl',
          type: 'led',
          x: 340,
          y: 70,
          rotation: 0,
          label: 'LED1',
          props: { ledColor: 'blue' },
        },
      ],
      wires: [
        { id: 'w1', fromPartId: 'uno_tpl', fromPin: 'D9', toPartId: 'res_tpl', toPin: '1', color: '#0284c7' },
        { id: 'w2', fromPartId: 'res_tpl', fromPin: '2', toPartId: 'led_tpl', toPin: 'A', color: '#0284c7' },
        { id: 'w3', fromPartId: 'led_tpl', fromPin: 'K', toPartId: 'uno_tpl', toPin: 'GND_TOP', color: '#1e293b' },
      ],
    }),
  },
  {
    id: 'led-buzzer-combo',
    name: 'LED + Buzzer Together',
    description: 'Blinks LED1 on D13 and sounds BZ1 on D8 at the same time.',
    code: `// Blink LED and Sound Buzzer Together
const int LED_PIN = 13;
const int BUZZER_PIN = 8;

void setup() {
  pinMode(LED_PIN, OUTPUT);
  pinMode(BUZZER_PIN, OUTPUT);
  Serial.begin(9600);
  Serial.println("LED + Buzzer alert ready");
}

void loop() {
  digitalWrite(LED_PIN, HIGH);
  tone(BUZZER_PIN, 880);
  Serial.println("ALERT: LED ON + Buzzer ON");
  delay(400);

  digitalWrite(LED_PIN, LOW);
  noTone(BUZZER_PIN);
  Serial.println("WAIT:  LED OFF + Buzzer OFF");
  delay(600);
}
`,
    buildCircuit: () => ({
      parts: [
        { id: 'uno_tpl', type: 'arduino-uno', x: 100, y: 200, rotation: 0, label: 'UNO1' },
        {
          id: 'res_tpl',
          type: 'resistor',
          x: 160,
          y: 100,
          rotation: 0,
          label: 'R1',
          props: { resistanceOhms: 220 },
        },
        {
          id: 'led_tpl',
          type: 'led',
          x: 320,
          y: 70,
          rotation: 0,
          label: 'LED1',
          props: { ledColor: 'red' },
        },
        { id: 'bz_tpl', type: 'buzzer', x: 460, y: 220, rotation: 0, label: 'BZ1' },
      ],
      wires: [
        { id: 'w1', fromPartId: 'uno_tpl', fromPin: 'D13', toPartId: 'res_tpl', toPin: '1', color: '#dc2626' },
        { id: 'w2', fromPartId: 'res_tpl', fromPin: '2', toPartId: 'led_tpl', toPin: 'A', color: '#d97706' },
        { id: 'w3', fromPartId: 'led_tpl', fromPin: 'K', toPartId: 'uno_tpl', toPin: 'GND_TOP', color: '#1e293b' },
        { id: 'w4', fromPartId: 'uno_tpl', fromPin: 'D8', toPartId: 'bz_tpl', toPin: 'POS', color: '#7c3aed' },
        { id: 'w5', fromPartId: 'bz_tpl', fromPin: 'NEG', toPartId: 'uno_tpl', toPin: 'GND1', color: '#1e293b' },
      ],
    }),
  },
];
