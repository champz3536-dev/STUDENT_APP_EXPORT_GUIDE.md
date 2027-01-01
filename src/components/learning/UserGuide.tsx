import { useState } from 'react';
import { BookOpen, Check, Copy, Cpu, X } from 'lucide-react';
import type { LearningMode } from '../../types/learning';

interface UserGuideProps {
  mode: LearningMode;
  onClose: () => void;
}

interface GuideStep {
  title: string;
  juniorText: string;
  standardText: string;
  tip: string;
  graphic: 'canvas' | 'wires' | 'editor' | 'run' | 'instruments';
}

const GUIDE_STEPS: GuideStep[] = [
  {
    title: '1. The Circuit Canvas',
    juniorText: 'Click or drag any part from the left box onto the dot grid. You can drag parts to move them around!',
    standardText: 'Click or drag components from the left Parts palette onto the dot grid. Drag parts to arrange them, use the bottom bar to adjust values, or press Delete to remove a selected part.',
    tip: 'Use the zoom buttons (+ / −) or the fit icon if parts go off screen.',
    graphic: 'canvas',
  },
  {
    title: '2. Connecting Wires',
    juniorText: 'Tap a little yellow or black dot on a part. Then tap a dot on another part to snap a colorful wire between them!',
    standardText: 'Click any pin terminal to start a wire, then click the target pin to complete the connection. Pick wire colors in the toolbar (Red = 5V, Black = GND, others = signals). Hover a wire to see its exact pins.',
    tip: 'The Electrical Checks badge warns you right away if a ground, resistor, or short circuit is wrong.',
    graphic: 'wires',
  },
  {
    title: '3. The Code Editor',
    juniorText: 'In Junior mode, snap big colored blocks together! In Standard mode, you can type real Arduino code.',
    standardText: 'Write your own Arduino C++ sketch in sketch.ino. Click Compile to check for typos—clicking any error jumps directly to that line.',
    tip: 'Build your own circuit connections and write the sketch yourself to learn faster. Scroll down below for the Smart Blind Stick reference guide.',
    graphic: 'editor',
  },
  {
    title: '4. The Run Button & Serial Monitor',
    juniorText: 'Press the big green Run button to wake up your Arduino! Watch the lights glow and messages appear below.',
    standardText: 'Press Run to start the simulated Arduino Uno. LEDs glow, buzzers beep, servos turn, LCDs update, and Serial.println() messages appear in the Serial Monitor. Press Stop anytime to edit wiring.',
    tip: 'If a buzzer is loud, click the speaker icon to mute sound.',
    graphic: 'run',
  },
  {
    title: '5. Bench Instruments',
    juniorText: 'Use the DC Power Supply box, yellow Multimeter, and dark Oscilloscope to test circuits like a real engineer!',
    standardText: 'Open the Instruments section at the top of the Parts panel to drop an adjustable DC Power Supply (3.3–12V), a Multimeter (measures live V+ to COM volts), or a Mini Oscilloscope (shows DC, PWM, and tone waveforms).',
    tip: 'You can also drag the potentiometer knob up/down and the HC-SR04 obstacle puck left/right right on the canvas.',
    graphic: 'instruments',
  },
];

const BLIND_STICK_WIRING = [
  { part: 'HC-SR04 Ultrasonic Sensor', connection: 'VCC → 5V, GND → GND, TRIG → D9, ECHO → D10', role: 'Measures distance to the nearest obstacle in cm.' },
  { part: 'Piezo Buzzer', connection: '(+) → D8, (−) → GND', role: 'Plays a fast high beep when danger is close (< 25 cm), or a caution beep inside the threshold.' },
  { part: 'LED + 220 Ω Resistor', connection: 'D13 → R1 (220 Ω) → LED Anode (+), Cathode (−) → GND', role: 'Lights up whenever an obstacle is detected.' },
  { part: 'Servo Motor', connection: 'VCC → 5V, GND → GND, SIG → D6', role: 'Turns from 20° (clear) to 90° (caution) or 160° (stop).' },
  { part: 'Potentiometer (10 kΩ)', connection: 'VCC → 5V, GND → GND, SIG → A0', role: 'Sets the alert threshold live between 20 cm and 150 cm.' },
  { part: '16×2 LCD (I2C)', connection: 'VCC → 5V, GND → GND, SDA → A4, SCL → A5', role: 'Displays live distance, threshold, and warning status.' },
];

const BLIND_STICK_CODE = `// Smart Blind Stick — Reference Sketch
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
}`;

function GuideGraphic({ kind }: { kind: GuideStep['graphic'] }) {
  if (kind === 'canvas') {
    return (
      <svg viewBox="0 0 360 150" className="w-full h-36 rounded-xl border border-slate-200 bg-slate-50">
        <rect x="10" y="10" width="84" height="130" rx="8" fill="#ffffff" stroke="#cbd5e1" />
        <text x="52" y="28" textAnchor="middle" fill="#334155" fontSize="10" fontWeight="700">PARTS</text>
        <rect x="20" y="38" width="64" height="24" rx="5" fill="#e0f2fe" stroke="#0284c7" />
        <text x="52" y="54" textAnchor="middle" fill="#0369a1" fontSize="9" fontWeight="600">Arduino</text>
        <rect x="20" y="70" width="64" height="24" rx="5" fill="#f8fafc" stroke="#cbd5e1" />
        <text x="52" y="86" textAnchor="middle" fill="#334155" fontSize="9">LED</text>
        <rect x="20" y="102" width="64" height="24" rx="5" fill="#f8fafc" stroke="#cbd5e1" />
        <text x="52" y="118" textAnchor="middle" fill="#334155" fontSize="9">Resistor</text>

        <path d="M 96 52 L 152 68" stroke="#0284c7" strokeWidth="2.5" strokeDasharray="5 4" markerEnd="url(#arrowGuide)" />
        <defs>
          <marker id="arrowGuide" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
            <path d="M0,0 L0,6 L6,3 z" fill="#0284c7" />
          </marker>
        </defs>
        <rect x="160" y="32" width="176" height="96" rx="8" fill="#006d77" stroke="#004d54" strokeWidth="1.5" />
        <text x="248" y="84" textAnchor="middle" fill="#ffffff" fontSize="13" fontWeight="700">Drop here</text>
        <circle cx="176" cy="44" r="6" fill="#facc15" />
        <text x="176" y="48" textAnchor="middle" fill="#0f172a" fontSize="8" fontWeight="700">1</text>
      </svg>
    );
  }
  if (kind === 'wires') {
    return (
      <svg viewBox="0 0 360 150" className="w-full h-36 rounded-xl border border-slate-200 bg-slate-50">
        <rect x="30" y="54" width="110" height="72" rx="8" fill="#006d77" />
        <text x="85" y="95" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="700">UNO</text>
        <circle cx="105" cy="60" r="6" fill="#facc15" stroke="#0284c7" strokeWidth="2.5" />
        <text x="105" y="44" textAnchor="middle" fill="#0369a1" fontSize="9" fontWeight="700">1. Click pin 13</text>

        <path d="M 105 60 C 160 18, 220 18, 265 62" fill="none" stroke="#dc2626" strokeWidth="4" strokeLinecap="round" />

        <rect x="235" y="54" width="76" height="72" rx="8" fill="#fee2e2" stroke="#fca5a5" />
        <circle cx="265" cy="62" r="6" fill="#facc15" stroke="#0284c7" strokeWidth="2.5" />
        <text x="265" y="44" textAnchor="middle" fill="#0369a1" fontSize="9" fontWeight="700">2. Click target</text>
        <text x="273" y="102" textAnchor="middle" fill="#991b1b" fontSize="11" fontWeight="700">LED</text>
      </svg>
    );
  }
  if (kind === 'editor') {
    return (
      <svg viewBox="0 0 360 150" className="w-full h-36 rounded-xl border border-slate-200 bg-white">
        <rect x="0" y="0" width="360" height="32" fill="#f1f5f9" />
        <text x="18" y="20" fill="#0f172a" fontSize="10" fontWeight="700" fontFamily="JetBrains Mono, monospace">sketch.ino</text>
        <rect x="260" y="6" width="84" height="20" rx="5" fill="#ffffff" stroke="#cbd5e1" />
        <text x="302" y="19" textAnchor="middle" fill="#334155" fontSize="9" fontWeight="600">Compile</text>
        <rect x="0" y="32" width="36" height="118" fill="#f8fafc" />
        {[1, 2, 3, 4].map((n) => (
          <text key={n} x="22" y={34 + n * 24} textAnchor="end" fill="#94a3b8" fontSize="10" fontFamily="JetBrains Mono, monospace">{n}</text>
        ))}
        <text x="48" y="58" fill="#0284c7" fontSize="10.5" fontFamily="JetBrains Mono, monospace">void setup() {'{'}</text>
        <text x="64" y="82" fill="#0f766e" fontSize="10.5" fontFamily="JetBrains Mono, monospace">pinMode(13, OUTPUT);</text>
        <text x="48" y="106" fill="#0284c7" fontSize="10.5" fontFamily="JetBrains Mono, monospace">{'}'}</text>
        <rect x="44" y="114" width="290" height="22" rx="4" fill="#fef2f2" stroke="#fca5a5" />
        <text x="54" y="129" fill="#991b1b" fontSize="9.5">Click any red error line to jump right to it!</text>
      </svg>
    );
  }
  if (kind === 'run') {
    return (
      <svg viewBox="0 0 360 150" className="w-full h-36 rounded-xl border border-slate-200 bg-slate-50">
        <rect x="24" y="20" width="96" height="36" rx="8" fill="#047857" />
        <polygon points="48,30 48,46 62,38" fill="#ffffff" />
        <text x="72" y="42" fill="#ffffff" fontSize="12" fontWeight="700">Run</text>
        <path d="M 128 38 L 194 38" stroke="#047857" strokeWidth="3" strokeDasharray="5 4" />
        <circle cx="242" cy="40" r="24" fill="#ef4444" opacity="0.25" />
        <circle cx="242" cy="40" r="14" fill="#ef4444" />
        <text x="242" y="76" textAnchor="middle" fill="#334155" fontSize="9.5" fontWeight="600">LED glows live!</text>
        <rect x="24" y="90" width="312" height="44" rx="7" fill="#ffffff" stroke="#cbd5e1" />
        <text x="38" y="108" fill="#64748b" fontSize="9" fontWeight="700">SERIAL MONITOR</text>
        <text x="38" y="124" fill="#0f172a" fontSize="10" fontFamily="JetBrains Mono, monospace">LED ON · Hello Arduino!</text>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 360 150" className="w-full h-36 rounded-xl border border-slate-200 bg-slate-50">
      <rect x="20" y="26" width="96" height="96" rx="8" fill="#facc15" stroke="#ca8a04" strokeWidth="2" />
      <rect x="30" y="38" width="76" height="32" rx="4" fill="#ecfccb" stroke="#65a30d" />
      <text x="68" y="59" textAnchor="middle" fill="#1a2e05" fontSize="13" fontWeight="700" fontFamily="JetBrains Mono, monospace">5.00V</text>
      <text x="68" y="106" textAnchor="middle" fill="#713f12" fontSize="9" fontWeight="700">Multimeter</text>

      <rect x="132" y="26" width="96" height="96" rx="8" fill="#1e293b" />
      <rect x="144" y="40" width="72" height="28" rx="4" fill="#0f172a" stroke="#334155" />
      <text x="180" y="59" textAnchor="middle" fill="#4ade80" fontSize="12" fontWeight="700" fontFamily="JetBrains Mono, monospace">5.0 V</text>
      <text x="180" y="106" textAnchor="middle" fill="#e2e8f0" fontSize="9" fontWeight="700">Power Supply</text>

      <rect x="244" y="26" width="96" height="96" rx="8" fill="#0f172a" />
      <rect x="256" y="40" width="72" height="44" rx="4" fill="#020617" stroke="#334155" />
      <polyline points="260,72 270,72 270,50 284,50 284,72 298,72 298,50 312,50 312,72 324,72" fill="none" stroke="#38bdf8" strokeWidth="2.2" />
      <text x="292" y="106" textAnchor="middle" fill="#e2e8f0" fontSize="9" fontWeight="700">Oscilloscope</text>
    </svg>
  );
}

export function UserGuide({ mode, onClose }: UserGuideProps) {
  const isJunior = mode === 'junior';
  const [copiedCode, setCopiedCode] = useState(false);

  const handleCopyCode = () => {
    try {
      void navigator.clipboard.writeText(BLIND_STICK_CODE);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="ElectroLab 360 User Guide"
    >
      <div className="bg-white border border-slate-200 rounded-2xl shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-sky-50 text-sky-700 flex items-center justify-center">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-semibold text-slate-900">
                Picture User Guide
              </h2>
              <p className="text-xs text-slate-500">
                How to use the circuit canvas, wire pins, write code, and build the Smart Blind Stick reference project.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close guide"
            className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {GUIDE_STEPS.map((s) => {
              const body = isJunior ? s.juniorText : s.standardText;
              return (
                <div
                  key={s.title}
                  className="border border-slate-200 rounded-xl p-4 bg-white flex flex-col gap-3"
                >
                  <h3 className={`font-display font-semibold text-slate-900 ${isJunior ? 'text-base' : 'text-sm'}`}>
                    {s.title}
                  </h3>
                  <GuideGraphic kind={s.graphic} />
                  <p className={`text-slate-700 leading-relaxed ${isJunior ? 'text-sm' : 'text-xs'}`}>
                    {body}
                  </p>
                  <p className="text-[11px] text-sky-800 bg-sky-50 border border-sky-100 rounded-lg px-2.5 py-1.5 mt-auto">
                    Tip: {s.tip}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Reference Project: Smart Blind Stick */}
          <section className="border border-slate-200 rounded-2xl p-5 bg-slate-50/70 space-y-4">
            <div className="flex items-start justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-sky-700 text-white flex items-center justify-center shrink-0">
                  <Cpu className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-display text-base font-semibold text-slate-900">
                    Reference Project: Smart Blind Stick
                  </h3>
                  <p className="text-xs text-slate-600">
                    Build it yourself in My Projects using the wiring instructions and sketch below.
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                1. Parts &amp; Wiring Table
              </p>
              <div className="overflow-x-auto bg-white border border-slate-200 rounded-xl">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-semibold">
                      <th className="py-2 px-3">Part</th>
                      <th className="py-2 px-3">Wire To (Arduino Uno)</th>
                      <th className="py-2 px-3 hidden sm:table-cell">What It Does</th>
                    </tr>
                  </thead>
                  <tbody>
                    {BLIND_STICK_WIRING.map((row) => (
                      <tr key={row.part} className="border-b last:border-b-0 border-slate-100">
                        <td className="py-2 px-3 font-medium text-slate-900 whitespace-nowrap">{row.part}</td>
                        <td className="py-2 px-3 font-mono text-[11px] text-sky-800">{row.connection}</td>
                        <td className="py-2 px-3 text-slate-600 hidden sm:table-cell">{row.role}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="space-y-1.5 text-xs text-slate-700">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                2. How to Test It
              </p>
              <ol className="list-decimal list-inside space-y-1 pl-1">
                <li>Place an <strong>Arduino Uno</strong> and all 6 parts above onto your blank canvas, then connect every wire from the table.</li>
                <li>Paste or type the reference sketch into <span className="font-mono">sketch.ino</span> and click <strong>Compile</strong>.</li>
                <li>Press <strong>Run</strong>, then drag the <strong>HC-SR04</strong> obstacle slider closer and farther away to see the LED, buzzer, servo, LCD, and Serial Monitor respond.</li>
                <li>Turn the <strong>Potentiometer</strong> knob to change the caution distance threshold (20–150 cm).</li>
              </ol>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  3. Reference Arduino Sketch (sketch.ino)
                </p>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium text-sky-800 bg-white border border-sky-200 hover:bg-sky-50 rounded-md transition-colors"
                >
                  {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedCode ? 'Copied' : 'Copy Code'}
                </button>
              </div>
              <pre className="max-h-64 overflow-auto rounded-xl bg-slate-900 text-slate-100 p-3.5 text-[11px] font-mono leading-5">
                <code>{BLIND_STICK_CODE}</code>
              </pre>
            </div>
          </section>
        </div>

        <div className="px-6 py-3.5 border-t border-slate-200 flex items-center justify-end bg-slate-50 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 text-sm font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-lg"
          >
            Got it, let&rsquo;s build
          </button>
        </div>
      </div>
    </div>
  );
}
