import type { CircuitPart, CircuitWire } from '../types/project';
import type { BoardSnapshot } from './arduinoEngine';
import { unoPinLabelToNumber } from './arduinoEngine';
import { BREADBOARD_COLS } from './parts';

export interface ScopeReading {
  voltage: number;
  freqHz: number;
  duty: number;
}

export interface SimVisualState {
  /** Active brightness 0..1 for LEDs (keyed by part id) */
  ledBrightness: Record<string, number>;
  /** RGB LED active channels 0..1 */
  rgbLevels: Record<string, { r: number; g: number; b: number }>;
  /** Active buzzer tone Hz (keyed by part id; >0 means sounding) */
  buzzerFreq: Record<string, number>;
  /** Active DC motor spinning flag */
  motorActive: Record<string, boolean>;
  /** Active relay energized flag */
  relayActive: Record<string, boolean>;
  /** Arduino Uno onboard L LED (pin 13) brightness 0..1 */
  unoLed13: Record<string, number>;
  /** Arduino Uno TX blink active */
  unoTxActive: Record<string, boolean>;
  /** Servo angles driven by a running sketch (keyed by servo part id) */
  servoAngles: Record<string, number>;
  /** Live 16x2 I2C LCD display lines (keyed by part id) */
  lcdLines: Record<string, [string, string]>;
  /** Live SSD1306 OLED 3-line display text */
  oledLines: Record<string, [string, string, string]>;
  /** Live 7-segment display bitmask (A=0..G=6, DP=7) */
  sevenSegMasks: Record<string, number>;
  /** Live 74HC595 8-bit shift register byte */
  shiftBits: Record<string, number>;
  /** Live stepper shaft angle in degrees */
  stepperAngles: Record<string, number>;
  /** Live L298N motor driver direction & speed % */
  driverStates: Record<string, { dir: -1 | 0 | 1; speed: number }>;
  /** Live DS3231 RTC clock string */
  rtcTexts: Record<string, string>;
  /** Live MicroSD written bytes count */
  sdBytes: Record<string, number>;
  /** Live Digital Multimeter voltage readings (keyed by part id) */
  multimeterVolts: Record<string, number>;
  /** Live Mini Oscilloscope readings (keyed by part id) */
  scopeReadings: Record<string, ScopeReading>;
  /** Maximum active buzzer frequency across the circuit (for Web Audio) */
  activeAudioFreq: number;
}

function nodeKey(partId: string, pinId: string): string {
  return `${partId}::${pinId}`;
}

function buildLiveAdjacency(
  parts: CircuitPart[],
  wires: CircuitWire[],
  pressedButtonIds: Set<string>,
  closedSwitchIds: Set<string>
): Map<string, string[]> {
  const adj = new Map<string, string[]>();
  const add = (a: string, b: string) => {
    if (!adj.has(a)) adj.set(a, []);
    if (!adj.has(b)) adj.set(b, []);
    adj.get(a)!.push(b);
    adj.get(b)!.push(a);
  };

  const valid = new Set(parts.map((p) => p.id));
  for (const w of wires) {
    if (!valid.has(w.fromPartId) || !valid.has(w.toPartId)) continue;
    add(nodeKey(w.fromPartId, w.fromPin), nodeKey(w.toPartId, w.toPin));
  }

  for (const p of parts) {
    if (p.type === 'arduino-uno') {
      add(nodeKey(p.id, 'GND_TOP'), nodeKey(p.id, 'GND1'));
      add(nodeKey(p.id, 'GND1'), nodeKey(p.id, 'GND2'));
    } else if (p.type === 'breadboard') {
      for (let col = 1; col < BREADBOARD_COLS; col += 1) {
        add(nodeKey(p.id, `TP_${col}`), nodeKey(p.id, `TP_${col + 1}`));
        add(nodeKey(p.id, `TN_${col}`), nodeKey(p.id, `TN_${col + 1}`));
        add(nodeKey(p.id, `BP_${col}`), nodeKey(p.id, `BP_${col + 1}`));
        add(nodeKey(p.id, `BN_${col}`), nodeKey(p.id, `BN_${col + 1}`));
      }
      for (let col = 1; col <= BREADBOARD_COLS; col += 1) {
        add(nodeKey(p.id, `A_${col}`), nodeKey(p.id, `B_${col}`));
        add(nodeKey(p.id, `B_${col}`), nodeKey(p.id, `C_${col}`));
        add(nodeKey(p.id, `F_${col}`), nodeKey(p.id, `G_${col}`));
        add(nodeKey(p.id, `G_${col}`), nodeKey(p.id, `H_${col}`));
      }
    } else if (p.type === 'resistor') {
      add(nodeKey(p.id, '1'), nodeKey(p.id, '2'));
    } else if (p.type === 'button') {
      // On 4-pin tactile buttons, 1A-1B are always tied and 2A-2B are always tied.
      add(nodeKey(p.id, '1A'), nodeKey(p.id, '1B'));
      add(nodeKey(p.id, '2A'), nodeKey(p.id, '2B'));
      if (pressedButtonIds.has(p.id)) {
        add(nodeKey(p.id, '1A'), nodeKey(p.id, '2A'));
      }
    } else if (p.type === 'slide-switch') {
      if (closedSwitchIds.has(p.id)) {
        add(nodeKey(p.id, 'COM'), nodeKey(p.id, '2'));
      } else {
        add(nodeKey(p.id, 'COM'), nodeKey(p.id, '1'));
      }
    }
  }

  return adj;
}

function reachable(adj: Map<string, string[]>, starts: string[]): Set<string> {
  const visited = new Set<string>();
  const q: string[] = [];
  for (const s of starts) {
    if (!visited.has(s)) {
      visited.add(s);
      q.push(s);
    }
  }
  while (q.length > 0) {
    const cur = q.shift()!;
    for (const nxt of adj.get(cur) ?? []) {
      if (!visited.has(nxt)) {
        visited.add(nxt);
        q.push(nxt);
      }
    }
  }
  return visited;
}

export interface ComputedInputs {
  digitalInputs: Record<number, boolean>;
  analogInputs: Record<number, number>;
  pulseUs: Record<number, number>;
  dhtTempC?: number;
  dhtHumidity?: number;
  i2cAddresses: number[];
}

// Compute digital/analog input signals fed BACK into the Arduino Uno from the live circuit.
export function computeBoardInputs(
  parts: CircuitPart[],
  wires: CircuitWire[],
  snapshot: BoardSnapshot,
  pressedButtonIds: Set<string>,
  closedSwitchIds: Set<string>
): ComputedInputs {
  const digitalInputs: Record<number, boolean> = {};
  const analogInputs: Record<number, number> = {};
  const pulseUs: Record<number, number> = {};
  const i2cAddresses: number[] = [];
  let dhtTempC: number | undefined;
  let dhtHumidity: number | undefined;

  const uno = parts.find((p) => p.type === 'arduino-uno');
  if (!uno) return { digitalInputs, analogInputs, pulseUs, i2cAddresses };

  const adj = buildLiveAdjacency(parts, wires, pressedButtonIds, closedSwitchIds);

  const gndNodes = [
    nodeKey(uno.id, 'GND_TOP'),
    nodeKey(uno.id, 'GND1'),
    nodeKey(uno.id, 'GND2'),
  ];
  const powerNodes = [nodeKey(uno.id, '5V'), nodeKey(uno.id, '3V3')];
  const gndReach = reachable(adj, gndNodes);
  const pwrReach = reachable(adj, powerNodes);

  // Digital pins 0..13
  for (let pin = 0; pin <= 13; pin += 1) {
    const pinId = `D${pin}`;
    const key = nodeKey(uno.id, pinId);
    const mode = snapshot.pinModes[pin] ?? 'INPUT';
    if (mode === 'OUTPUT') continue;

    const toGnd = gndReach.has(key);
    const toPwr = pwrReach.has(key);

    if (toGnd && !toPwr) {
      digitalInputs[pin] = false;
    } else if (toPwr && !toGnd) {
      digitalInputs[pin] = true;
    } else if (mode === 'INPUT_PULLUP') {
      digitalInputs[pin] = true;
    } else {
      const net = reachable(adj, [key]);
      let sensorDriven: boolean | null = null;
      for (const p of parts) {
        if (p.type === 'ir-sensor' && net.has(nodeKey(p.id, 'OUT'))) {
          sensorDriven = !(p.props?.detected ?? false);
        } else if (p.type === 'pir' && net.has(nodeKey(p.id, 'OUT'))) {
          sensorDriven = Boolean(p.props?.detected);
        } else if (p.type === 'flame-sensor' && net.has(nodeKey(p.id, 'DO'))) {
          sensorDriven = !(p.props?.detected ?? false);
        }
      }
      digitalInputs[pin] = sensorDriven ?? false;
    }
  }

  // Analog pins A0..A5
  for (let ch = 0; ch <= 5; ch += 1) {
    const key = nodeKey(uno.id, `A${ch}`);
    const net = reachable(adj, [key]);
    for (const p of parts) {
      if (p.type === 'potentiometer' && net.has(nodeKey(p.id, 'SIG'))) {
        analogInputs[ch] = Math.round(((p.props?.potPercent ?? 50) / 100) * 1023);
      } else if (p.type === 'soil-moisture' && net.has(nodeKey(p.id, 'AO'))) {
        analogInputs[ch] = Math.round(((p.props?.moisturePct ?? 45) / 100) * 1023);
      } else if (p.type === 'mq2' && net.has(nodeKey(p.id, 'AO'))) {
        analogInputs[ch] = Math.round((((p.props?.gasPpm ?? 120) - 50) / 950) * 1023);
      } else if (p.type === 'ldr' && (net.has(nodeKey(p.id, '1')) || net.has(nodeKey(p.id, '2')))) {
        analogInputs[ch] = Math.round(((p.props?.lightPct ?? 50) / 100) * 1023);
      }
    }
  }

  // Collect DHT22 live temperature/humidity & connected I2C addresses
  for (const p of parts) {
    if (p.type === 'dht22') {
      dhtTempC = p.props?.tempC ?? 24;
      dhtHumidity = p.props?.humidityPct ?? 55;
    } else if (p.type === 'lcd16x2') {
      i2cAddresses.push(0x27);
    } else if (p.type === 'oled') {
      i2cAddresses.push(0x3c);
    } else if (p.type === 'ds3231' || p.type === 'mpu6050') {
      i2cAddresses.push(0x68);
    }
  }

  // Ultrasonic HC-SR04 echo timing (microseconds = distance_cm * 58)
  for (const p of parts) {
    if (p.type !== 'hcsr04') continue;
    const echoNet = reachable(adj, [nodeKey(p.id, 'ECHO')]);
    for (const nk of echoNet) {
      const [pid, pinId] = nk.split('::');
      if (pid === uno.id) {
        const num = unoPinLabelToNumber(pinId);
        if (num !== null) {
          const dist = Math.max(2, Math.min(400, p.props?.distanceCm ?? 100));
          pulseUs[num] = Math.round(dist * 58);
        }
      }
    }
  }

  return { digitalInputs, analogInputs, pulseUs, dhtTempC, dhtHumidity, i2cAddresses };
}

// Compute live component visuals and bench instrument readings driven by
// Arduino Uno outputs, Bench DC Power Supply, and 9V Batteries.
export function solveSimVisuals(
  parts: CircuitPart[],
  wires: CircuitWire[],
  snapshot: BoardSnapshot,
  pressedButtonIds: Set<string>,
  closedSwitchIds: Set<string>
): SimVisualState {
  const state: SimVisualState = {
    ledBrightness: {},
    rgbLevels: {},
    buzzerFreq: {},
    motorActive: {},
    relayActive: {},
    unoLed13: {},
    unoTxActive: {},
    servoAngles: {},
    lcdLines: {},
    oledLines: {},
    sevenSegMasks: {},
    shiftBits: {},
    stepperAngles: {},
    driverStates: {},
    rtcTexts: {},
    sdBytes: {},
    multimeterVolts: {},
    scopeReadings: {},
    activeAudioFreq: 0,
  };

  const uno = parts.find((p) => p.type === 'arduino-uno') ?? null;
  const psus = parts.filter((p) => p.type === 'power-supply');
  const batteries = parts.filter((p) => p.type === 'battery-9v');

  const adj = buildLiveAdjacency(parts, wires, pressedButtonIds, closedSwitchIds);

  const gndNodes: string[] = [];
  if (uno) {
    gndNodes.push(
      nodeKey(uno.id, 'GND_TOP'),
      nodeKey(uno.id, 'GND1'),
      nodeKey(uno.id, 'GND2')
    );
    if (snapshot.running) {
      state.unoLed13[uno.id] = snapshot.digitalOut[13] ?? 0;
      state.unoTxActive[uno.id] = snapshot.elapsedMs - snapshot.lastTxMs < 180;
    }
  }
  for (const psu of psus) {
    gndNodes.push(nodeKey(psu.id, 'NEG'));
  }
  for (const bat of batteries) {
    gndNodes.push(nodeKey(bat.id, 'NEG'));
  }
  const gndReach = reachable(adj, gndNodes);

  // Measure voltage/frequency/duty on any electrical net
  const measureNet = (net: Set<string>): { voltage: number; level: number; freq: number; duty: number; hasRef: boolean } => {
    let maxVoltage = 0;
    let maxLevel = 0;
    let freq = 0;
    let duty = 0;
    let hasRef = false;

    for (const key of net) {
      if (gndNodes.includes(key)) {
        hasRef = true;
      }
      const [partId, pinId] = key.split('::');
      const part = parts.find((item) => item.id === partId);
      if (!part) continue;

      if (part.type === 'power-supply' && pinId === 'POS') {
        const isOn = part.props?.supplyOn !== false;
        if (isOn) {
          const v = part.props?.supplyVolts ?? 5;
          if (v > maxVoltage) maxVoltage = v;
          maxLevel = Math.max(maxLevel, Math.min(1, v / 5));
          duty = 1;
          hasRef = true;
        }
      } else if (part.type === 'battery-9v' && pinId === 'POS') {
        if (9 > maxVoltage) maxVoltage = 9;
        maxLevel = 1;
        duty = 1;
        hasRef = true;
      } else if (part.type === 'potentiometer' && pinId === 'SIG') {
        const pct = (part.props?.potPercent ?? 50) / 100;
        const v = pct * 5;
        if (v > maxVoltage) maxVoltage = v;
        maxLevel = Math.max(maxLevel, pct);
        duty = pct;
        hasRef = true;
      } else if (uno && part.id === uno.id) {
        if (pinId === '5V') {
          if (5 > maxVoltage) maxVoltage = 5;
          maxLevel = 1;
          duty = 1;
          hasRef = true;
        } else if (pinId === '3V3') {
          if (3.3 > maxVoltage) maxVoltage = 3.3;
          maxLevel = Math.max(maxLevel, 0.72);
          duty = 1;
          hasRef = true;
        } else if (snapshot.running) {
          const num = unoPinLabelToNumber(pinId);
          if (num !== null) {
            const lvl = snapshot.digitalOut[num] ?? 0;
            const toneHz = snapshot.toneFreq[num] ?? 0;
            if (toneHz > 0) {
              freq = toneHz;
              maxVoltage = Math.max(maxVoltage, 5);
              maxLevel = 1;
              duty = 0.5;
              hasRef = true;
            } else if (lvl > 0) {
              maxLevel = Math.max(maxLevel, lvl);
              maxVoltage = Math.max(maxVoltage, lvl * 5);
              duty = Math.max(duty, lvl);
              hasRef = true;
            }
          }
        }
      }
    }

    return { voltage: maxVoltage, level: maxLevel, freq, duty, hasRef };
  };

  for (const p of parts) {
    if (p.type === 'led') {
      if (!gndReach.has(nodeKey(p.id, 'K'))) continue;
      const { level } = measureNet(reachable(adj, [nodeKey(p.id, 'A')]));
      if (level > 0.02) {
        state.ledBrightness[p.id] = level;
      }
    } else if (p.type === 'rgb-led') {
      if (!gndReach.has(nodeKey(p.id, 'GND'))) continue;
      const r = measureNet(reachable(adj, [nodeKey(p.id, 'R')])).level;
      const g = measureNet(reachable(adj, [nodeKey(p.id, 'G')])).level;
      const b = measureNet(reachable(adj, [nodeKey(p.id, 'B')])).level;
      if (r > 0.02 || g > 0.02 || b > 0.02) {
        state.rgbLevels[p.id] = { r, g, b };
      }
    } else if (p.type === 'buzzer') {
      if (!gndReach.has(nodeKey(p.id, 'NEG'))) continue;
      const { level, freq } = measureNet(reachable(adj, [nodeKey(p.id, 'POS')]));
      if (freq > 0) {
        state.buzzerFreq[p.id] = freq;
        state.activeAudioFreq = Math.max(state.activeAudioFreq, freq);
      } else if (level >= 0.5) {
        state.buzzerFreq[p.id] = 880;
        state.activeAudioFreq = Math.max(state.activeAudioFreq, 880);
      }
    } else if (p.type === 'dc-motor') {
      if (!gndReach.has(nodeKey(p.id, 'NEG'))) continue;
      if (measureNet(reachable(adj, [nodeKey(p.id, 'POS')])).level >= 0.4) {
        state.motorActive[p.id] = true;
      }
    } else if (p.type === 'relay') {
      if (!gndReach.has(nodeKey(p.id, 'GND'))) continue;
      if (measureNet(reachable(adj, [nodeKey(p.id, 'IN')])).level >= 0.5) {
        state.relayActive[p.id] = true;
      }
    } else if (p.type === 'servo' && uno && snapshot.running) {
      const sigNet = reachable(adj, [nodeKey(p.id, 'SIG')]);
      for (const nk of sigNet) {
        const [pid, pinId] = nk.split('::');
        if (pid === uno.id) {
          const num = unoPinLabelToNumber(pinId);
          if (num !== null && num in snapshot.servoAngles) {
            state.servoAngles[p.id] = snapshot.servoAngles[num];
          }
        }
      }
    } else if (p.type === 'lcd16x2' && uno && snapshot.running) {
      const gndOk = gndReach.has(nodeKey(p.id, 'GND'));
      const vccNet = reachable(adj, [nodeKey(p.id, 'VCC')]);
      const pwrOk = Array.from(vccNet).some((nk) => {
        const [pid, pinId] = nk.split('::');
        return pid === uno.id && (pinId === '5V' || pinId === '3V3');
      });
      if (gndOk && pwrOk) {
        state.lcdLines[p.id] = [snapshot.lcdLines[0], snapshot.lcdLines[1]];
      }
    } else if (p.type === 'oled' && snapshot.running && snapshot.oledLines) {
      state.oledLines[p.id] = snapshot.oledLines;
    } else if (p.type === 'seven-seg' && snapshot.running) {
      const segs: [string, number][] = [
        ['A', 0], ['B', 1], ['C', 2], ['D', 3], ['E', 4], ['F', 5], ['G', 6], ['DP', 7],
      ];
      let mask = 0;
      for (const [pinName, bit] of segs) {
        if (measureNet(reachable(adj, [nodeKey(p.id, pinName)])).level >= 0.5) {
          mask |= 1 << bit;
        }
      }
      if (mask === 0 && snapshot.shiftByte) mask = snapshot.shiftByte;
      state.sevenSegMasks[p.id] = mask;
    } else if (p.type === 'shift-74hc595' && snapshot.running) {
      state.shiftBits[p.id] = snapshot.shiftByte ?? 0;
    } else if (p.type === 'stepper-28byj' && snapshot.running) {
      state.stepperAngles[p.id] = snapshot.stepperAngle ?? 0;
    } else if (p.type === 'l298n' && snapshot.running) {
      const in1 = measureNet(reachable(adj, [nodeKey(p.id, 'IN1')])).level >= 0.5;
      const in2 = measureNet(reachable(adj, [nodeKey(p.id, 'IN2')])).level >= 0.5;
      const ena = measureNet(reachable(adj, [nodeKey(p.id, 'ENA')])).level;
      const speed = Math.round((ena > 0 ? ena : 1) * 100);
      const dir: -1 | 0 | 1 = in1 && !in2 ? 1 : !in1 && in2 ? -1 : 0;
      state.driverStates[p.id] = { dir, speed: dir === 0 ? 0 : speed };
    } else if (p.type === 'ds3231' && snapshot.running) {
      state.rtcTexts[p.id] = snapshot.rtcText || new Date().toTimeString().slice(0, 8);
    } else if (p.type === 'microsd' && snapshot.running) {
      state.sdBytes[p.id] = snapshot.sdBytes ?? 0;
    } else if (p.type === 'multimeter') {
      const vPos = measureNet(reachable(adj, [nodeKey(p.id, 'VPOS')]));
      const vCom = measureNet(reachable(adj, [nodeKey(p.id, 'COM')]));
      const diff = vPos.voltage - vCom.voltage;
      // Show 0.00V cleanly when unconnected or grounded together
      state.multimeterVolts[p.id] = Number(diff.toFixed(2));
    } else if (p.type === 'logic-probe') {
      const ch1 = measureNet(reachable(adj, [nodeKey(p.id, 'CH1')]));
      const gndOk = gndReach.has(nodeKey(p.id, 'GND')) || wires.some((w) => w.fromPartId === p.id || w.toPartId === p.id);
      if (gndOk) {
        state.scopeReadings[p.id] = {
          voltage: Number(ch1.voltage.toFixed(2)),
          freqHz: ch1.freq,
          duty: ch1.duty,
        };
      }
    }
  }

  return state;
}

// Gentle Web Audio tone player for buzzers (safely gated by user mute toggle).
export class BuzzerAudioPlayer {
  private ctx: AudioContext | null = null;
  private osc: OscillatorNode | null = null;
  private gain: GainNode | null = null;
  private muted = false;

  setMuted(muted: boolean) {
    this.muted = muted;
    if (muted) this.stop();
  }

  update(freqHz: number) {
    if (this.muted || freqHz <= 0) {
      this.stop();
      return;
    }
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      if (!this.osc || !this.gain) {
        this.osc = this.ctx.createOscillator();
        this.gain = this.ctx.createGain();
        this.osc.type = 'square';
        this.gain.gain.value = 0.035;
        this.osc.connect(this.gain);
        this.gain.connect(this.ctx.destination);
        this.osc.start();
      }
      this.osc.frequency.setTargetAtTime(freqHz, this.ctx.currentTime, 0.01);
    } catch {
      // Ignore audio errors in restricted headless/autoplay environments
    }
  }

  stop() {
    if (this.gain) {
      try {
        this.gain.gain.value = 0;
        this.gain.disconnect();
      } catch {
        // already disconnected
      }
      this.gain = null;
    }
    if (this.osc) {
      try {
        this.osc.stop();
        this.osc.disconnect();
      } catch {
        // already stopped
      }
      this.osc = null;
    }
  }

  dispose() {
    this.stop();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }
}
