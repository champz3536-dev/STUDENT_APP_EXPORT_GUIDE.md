import {
  AVRClock,
  AVRIOPort,
  AVRTimer,
  AVRUSART,
  CPU,
  PinState,
  avrInstruction,
  clockConfig,
  portBConfig,
  portCConfig,
  portDConfig,
  timer0Config,
  timer1Config,
  timer2Config,
  usart0Config,
} from 'avr8js';
import type {
  CompileResult,
  CompiledProgram,
  ExprNode,
  FuncDecl,
  StmtNode,
  VarDeclStmt,
} from './arduinoCompiler';

export type PinModeType = 'INPUT' | 'OUTPUT' | 'INPUT_PULLUP';

export interface BoardSnapshot {
  running: boolean;
  mode: 'builtin-sim' | 'avr8js-hex';
  elapsedMs: number;
  pinModes: Record<number, PinModeType>;
  /** Output voltage level 0..1 (supports PWM via analogWrite) */
  digitalOut: Record<number, number>;
  /** Active tone frequency in Hz on a pin (0 if silent) */
  toneFreq: Record<number, number>;
  /** Servo angles attached to pins */
  servoAngles: Record<number, number>;
  /** 16x2 LCD lines (optional for Phase 4 sketches) */
  lcdLines: [string, string];
  /** SSD1306 OLED 3-line text preview */
  oledLines?: [string, string, string];
  /** Latest byte shifted out via shiftOut() for 74HC595 */
  shiftByte?: number;
  /** Stepper motor shaft angle in degrees */
  stepperAngle?: number;
  /** Virtual MicroSD bytes written via SD.open/println */
  sdBytes?: number;
  /** Live DS3231 RTC clock string HH:MM:SS */
  rtcText?: string;
  /** TX activity timestamp (ms) for blinking onboard TX LED */
  lastTxMs: number;
  /** Runtime error message if execution trapped */
  runtimeError: string | null;
}

export interface BoardRuntime {
  readonly mode: 'builtin-sim' | 'avr8js-hex';
  start(): void;
  stop(): void;
  reset(): void;
  dispose(): void;
  setDigitalInput(pin: number, high: boolean): void;
  setAnalogInput(channel: number, value0to1023: number): void;
  setPulseUs(pin: number, pulseUs: number): void;
  setDhtValues?(tempC: number, humidityPct: number): void;
  setKeypadKey?(key: string): void;
  setI2cDevices?(addresses: number[]): void;
  sendSerialInput(text: string): void;
  getSnapshot(): BoardSnapshot;
}

export interface RuntimeCallbacks {
  onSnapshot: (snap: BoardSnapshot) => void;
  onSerialText: (chunk: string) => void;
}

const ARDUINO_CONSTANTS: Record<string, number> = {
  HIGH: 1,
  LOW: 0,
  INPUT: 0,
  OUTPUT: 1,
  INPUT_PULLUP: 2,
  LED_BUILTIN: 13,
  A0: 14,
  A1: 15,
  A2: 16,
  A3: 17,
  A4: 18,
  A5: 19,
  DEC: 10,
  HEX: 16,
  BIN: 2,
  OCT: 8,
  MSBFIRST: 1,
  LSBFIRST: 0,
  CHANGE: 1,
  FALLING: 2,
  RISING: 3,
  FILE_READ: 0,
  FILE_WRITE: 1,
  SSD1306_SWITCHCAPVCC: 2,
  PI: Math.PI,
  HALF_PI: Math.PI / 2,
  TWO_PI: Math.PI * 2,
};

export function unoPinLabelToNumber(pinId: string): number | null {
  if (/^D(\d+)$/.test(pinId)) {
    return Number(pinId.slice(1));
  }
  if (/^A([0-5])$/.test(pinId)) {
    return 14 + Number(pinId.slice(1));
  }
  return null;
}

export function unoPinNumberToId(pin: number): string | null {
  if (pin >= 0 && pin <= 13) return `D${pin}`;
  if (pin >= 14 && pin <= 19) return `A${pin - 14}`;
  return null;
}

// Parse standard Intel HEX text into a 32KB ATmega328P flash Uint16Array.
export function parseIntelHex(hex: string): Uint16Array {
  const bytes = new Uint8Array(32768);
  for (const rawLine of hex.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line.startsWith(':')) continue;
    const len = parseInt(line.slice(1, 3), 16);
    const addr = parseInt(line.slice(3, 7), 16);
    const type = parseInt(line.slice(7, 9), 16);
    if (type === 1) break; // EOF
    if (type !== 0) continue;
    for (let i = 0; i < len; i += 1) {
      if (addr + i < bytes.length) {
        bytes[addr + i] = parseInt(line.slice(9 + i * 2, 11 + i * 2), 16);
      }
    }
  }
  return new Uint16Array(bytes.buffer);
}

type RuntimeObjTag =
  | 'servo'
  | 'lcd'
  | 'serial'
  | 'dht'
  | 'stepper'
  | 'keypad'
  | 'rtc'
  | 'datetime'
  | 'sd'
  | 'file'
  | 'wire'
  | 'spi'
  | 'oled';
type RuntimeVal = number | string | boolean | RuntimeVal[] | { __obj: RuntimeObjTag; id: string };

interface SignalBreak {
  __signal: 'break';
}
interface SignalContinue {
  __signal: 'continue';
}
interface SignalReturn {
  __signal: 'return';
  value: RuntimeVal;
}
type FlowSignal = SignalBreak | SignalContinue | SignalReturn;

function isFlowSignal(v: unknown): v is FlowSignal {
  return (
    typeof v === 'object' &&
    v !== null &&
    '__signal' in v
  );
}

function toNum(v: RuntimeVal): number {
  if (typeof v === 'number') return v;
  if (typeof v === 'boolean') return v ? 1 : 0;
  if (typeof v === 'string') {
    const n = Number(v);
    return Number.isNaN(n) ? 0 : n;
  }
  return 0;
}

function toBool(v: RuntimeVal): boolean {
  if (typeof v === 'boolean') return v;
  if (typeof v === 'number') return v !== 0;
  if (typeof v === 'string') return v.length > 0;
  return false;
}

function formatVal(v: RuntimeVal, base?: number): string {
  if (typeof v === 'string') return v;
  if (typeof v === 'boolean') return v ? '1' : '0';
  if (typeof v === 'number') {
    if (base && Number.isFinite(v) && base !== 10) {
      return Math.trunc(v).toString(base).toUpperCase();
    }
    return Number.isInteger(v) ? String(v) : Number(v.toFixed(2)).toString();
  }
  return String(v);
}

export class BuiltInUnoRunner implements BoardRuntime {
  readonly mode = 'builtin-sim' as const;
  private program: CompiledProgram;
  private callbacks: RuntimeCallbacks;
  private funcMap = new Map<string, FuncDecl>();

  private running = false;
  private disposed = false;
  private rafId: number | null = null;
  private startPerfMs = 0;
  private elapsedMs = 0;
  private waitUntilPerfMs = 0;
  private setupDone = false;

  private pinModes: Record<number, PinModeType> = {};
  private digitalOut: Record<number, number> = {};
  private digitalIn: Record<number, boolean> = {};
  private analogIn: Record<number, number> = {};
  private pulseUs: Record<number, number> = {};
  private toneFreq: Record<number, number> = {};
  private servoAngles: Record<number, number> = {};
  private servoPins = new Map<string, number>();
  private lcdLines: [string, string] = ['', ''];
  private lcdCursor = { col: 0, row: 0 };
  private oledLines: [string, string, string] = ['', '', ''];
  private oledLineIdx = 0;
  private shiftByte = 0;
  private stepperAngle = 0;
  private stepperStepsPerRev = 2048;
  private dhtTempC = 24;
  private dhtHumidity = 55;
  private keypadQueue: string[] = [];
  private i2cDevices = new Set<number>([0x27, 0x3c, 0x68]);
  private i2cTargetAddr = 0;
  private sdBytes = 0;
  private rtcText = '';
  private interrupts = new Map<number, { fnName: string; mode: number }>();
  private serialRx: number[] = [];
  private lastTxMs = -10000;
  private runtimeError: string | null = null;

  private scopes: Map<string, RuntimeVal>[] = [];
  private activeIterator: Generator<void, RuntimeVal, unknown> | null = null;
  private stepBudget = 0;
  private lastSnapEmit = 0;

  constructor(program: CompiledProgram, callbacks: RuntimeCallbacks) {
    this.program = program;
    this.callbacks = callbacks;
    for (const fn of program.functions) {
      this.funcMap.set(fn.name, fn);
    }
    this.resetStateOnly();
  }

  private resetStateOnly() {
    this.pinModes = {};
    this.digitalOut = {};
    this.toneFreq = {};
    this.servoAngles = {};
    this.servoPins.clear();
    this.lcdLines = ['', ''];
    this.lcdCursor = { col: 0, row: 0 };
    this.oledLines = ['', '', ''];
    this.oledLineIdx = 0;
    this.shiftByte = 0;
    this.stepperAngle = 0;
    this.keypadQueue = [];
    this.i2cTargetAddr = 0;
    this.sdBytes = 0;
    this.rtcText = '';
    this.interrupts.clear();
    this.serialRx = [];
    this.elapsedMs = 0;
    this.waitUntilPerfMs = 0;
    this.lastTxMs = -10000;
    this.runtimeError = null;
    this.setupDone = false;
    this.activeIterator = null;
    this.scopes = [new Map()];

    for (const [k, v] of Object.entries(ARDUINO_CONSTANTS)) {
      this.scopes[0].set(k, v);
    }
    this.scopes[0].set('Serial', { __obj: 'serial', id: 'Serial' });
    this.scopes[0].set('Wire', { __obj: 'wire', id: 'Wire' });
    this.scopes[0].set('SPI', { __obj: 'spi', id: 'SPI' });
    this.scopes[0].set('SD', { __obj: 'sd', id: 'SD' });

    // Initialize #define constants and globals
    for (const [name, expr] of Object.entries(this.program.defines)) {
      this.scopes[0].set(name, this.evalExprSync(expr));
    }
    for (const g of this.program.globals) {
      this.initVarSync(g, this.scopes[0]);
    }
  }

  private initVarSync(decl: VarDeclStmt, scope: Map<string, RuntimeVal>) {
    if (decl.varType === 'Servo') {
      scope.set(decl.name, { __obj: 'servo', id: decl.name });
      return;
    }
    if (decl.varType === 'LiquidCrystal_I2C') {
      scope.set(decl.name, { __obj: 'lcd', id: decl.name });
      return;
    }
    if (decl.varType === 'DHT') {
      scope.set(decl.name, { __obj: 'dht', id: decl.name });
      return;
    }
    if (decl.varType === 'Stepper') {
      scope.set(decl.name, { __obj: 'stepper', id: decl.name });
      return;
    }
    if (decl.varType === 'Keypad') {
      scope.set(decl.name, { __obj: 'keypad', id: decl.name });
      return;
    }
    if (decl.varType === 'RTC_DS3231') {
      scope.set(decl.name, { __obj: 'rtc', id: decl.name });
      return;
    }
    if (decl.varType === 'Adafruit_SSD1306') {
      scope.set(decl.name, { __obj: 'oled', id: decl.name });
      return;
    }
    if (decl.varType === 'File') {
      scope.set(decl.name, { __obj: 'file', id: decl.name });
      return;
    }
    if (decl.varType === 'DateTime') {
      scope.set(decl.name, { __obj: 'datetime', id: decl.name });
      return;
    }
    if (decl.init) {
      scope.set(decl.name, this.evalExprSync(decl.init));
    } else if (decl.isArray) {
      const sz = decl.arraySize ? Math.max(0, Math.min(256, Math.trunc(toNum(this.evalExprSync(decl.arraySize))))) : 0;
      scope.set(decl.name, new Array<RuntimeVal>(sz).fill(0));
    } else if (decl.varType === 'String') {
      scope.set(decl.name, '');
    } else if (decl.varType === 'bool' || decl.varType === 'boolean') {
      scope.set(decl.name, false);
    } else {
      scope.set(decl.name, 0);
    }
  }

  private getVar(name: string): RuntimeVal {
    for (let i = this.scopes.length - 1; i >= 0; i -= 1) {
      if (this.scopes[i].has(name)) {
        return this.scopes[i].get(name)!;
      }
    }
    return 0;
  }

  private setVar(name: string, value: RuntimeVal) {
    for (let i = this.scopes.length - 1; i >= 0; i -= 1) {
      if (this.scopes[i].has(name)) {
        this.scopes[i].set(name, value);
        return;
      }
    }
    this.scopes[0].set(name, value);
  }

  start() {
    if (this.running || this.disposed) return;
    this.running = true;
    this.startPerfMs = performance.now() - this.elapsedMs;
    this.emitSnapshot(true);
    this.scheduleTick();
  }

  stop() {
    this.running = false;
    if (this.rafId !== null) {
      window.clearTimeout(this.rafId);
      this.rafId = null;
    }
    this.toneFreq = {};
    this.digitalOut = {};
    this.servoAngles = {};
    this.emitSnapshot(true);
  }

  reset() {
    const wasRunning = this.running;
    this.stop();
    this.resetStateOnly();
    this.emitSnapshot(true);
    if (wasRunning) {
      this.start();
    }
  }

  dispose() {
    this.disposed = true;
    this.stop();
  }

  setDigitalInput(pin: number, high: boolean) {
    const prev = this.digitalIn[pin];
    this.digitalIn[pin] = high;
    // Dispatch hardware interrupt ISR on edge transitions (D2/INT0, D3/INT1)
    if (this.running && prev !== undefined && prev !== high) {
      const intr = this.interrupts.get(pin);
      if (intr) {
        const shouldFire =
          intr.mode === 1 || // CHANGE
          (intr.mode === 2 && prev && !high) || // FALLING
          (intr.mode === 3 && !prev && high); // RISING
        if (shouldFire) {
          const fn = this.funcMap.get(intr.fnName);
          if (fn) {
            try {
              const gen = this.runFunction(fn, []);
              let guard = 0;
              while (guard < 200) {
                if (gen.next().done) break;
                guard += 1;
              }
              this.emitSnapshot(true);
            } catch {
              // Ignore non-fatal ISR error
            }
          }
        }
      }
    }
  }

  setAnalogInput(channel: number, value0to1023: number) {
    this.analogIn[channel] = Math.max(0, Math.min(1023, Math.round(value0to1023)));
  }

  setPulseUs(pin: number, pulseUs: number) {
    this.pulseUs[pin] = Math.max(0, Math.round(pulseUs));
  }

  setDhtValues(tempC: number, humidityPct: number) {
    this.dhtTempC = tempC;
    this.dhtHumidity = humidityPct;
  }

  setKeypadKey(key: string) {
    if (key) this.keypadQueue.push(key);
  }

  setI2cDevices(addresses: number[]) {
    if (addresses.length > 0) {
      this.i2cDevices = new Set(addresses);
    }
  }

  sendSerialInput(text: string) {
    for (let i = 0; i < text.length; i += 1) {
      this.serialRx.push(text.charCodeAt(i));
    }
  }

  getSnapshot(): BoardSnapshot {
    return {
      running: this.running,
      mode: this.mode,
      elapsedMs: this.elapsedMs,
      pinModes: { ...this.pinModes },
      digitalOut: { ...this.digitalOut },
      toneFreq: { ...this.toneFreq },
      servoAngles: { ...this.servoAngles },
      lcdLines: [this.lcdLines[0], this.lcdLines[1]],
      oledLines: [this.oledLines[0], this.oledLines[1], this.oledLines[2]],
      shiftByte: this.shiftByte,
      stepperAngle: this.stepperAngle,
      sdBytes: this.sdBytes,
      rtcText: this.rtcText,
      lastTxMs: this.lastTxMs,
      runtimeError: this.runtimeError,
    };
  }

  private emitSnapshot(force = false) {
    const now = performance.now();
    if (!force && now - this.lastSnapEmit < 40) return;
    this.lastSnapEmit = now;
    this.callbacks.onSnapshot(this.getSnapshot());
  }

  private scheduleTick() {
    if (!this.running || this.disposed) return;
    this.rafId = window.setTimeout(() => this.tick(), 16);
  }

  private tick() {
    if (!this.running || this.disposed) return;
    const now = performance.now();
    this.elapsedMs = Math.max(0, now - this.startPerfMs);

    if (now < this.waitUntilPerfMs) {
      this.emitSnapshot(false);
      this.scheduleTick();
      return;
    }

    this.stepBudget = 4000;
    try {
      while (this.running && this.stepBudget > 0) {
        if (performance.now() < this.waitUntilPerfMs) break;
        if (!this.activeIterator) {
          if (!this.setupDone) {
            const setupFn = this.funcMap.get('setup');
            this.setupDone = true;
            if (setupFn) {
              this.activeIterator = this.runFunction(setupFn, []);
            } else {
              continue;
            }
          } else {
            const loopFn = this.funcMap.get('loop');
            if (!loopFn) {
              this.stop();
              break;
            }
            this.activeIterator = this.runFunction(loopFn, []);
          }
        }
        const res = this.activeIterator.next();
        if (res.done) {
          this.activeIterator = null;
          // Yield after each full loop() pass so browsers stay responsive even without delay().
          if (this.setupDone) {
            this.waitUntilPerfMs = Math.max(this.waitUntilPerfMs, performance.now() + 8);
            break;
          }
        }
      }
    } catch (err) {
      this.runtimeError = err instanceof Error ? err.message : 'Simulation runtime error.';
      this.running = false;
      this.emitSnapshot(true);
      return;
    }

    this.emitSnapshot(false);
    this.scheduleTick();
  }

  private evalExprSync(expr: ExprNode): RuntimeVal {
    switch (expr.kind) {
      case 'literal':
        return expr.value;
      case 'ident':
        return this.getVar(expr.name);
      case 'arrayLit':
        return expr.elements.map((e) => this.evalExprSync(e));
      case 'index': {
        const arr = this.evalExprSync(expr.target);
        const idx = Math.trunc(toNum(this.evalExprSync(expr.index)));
        if (Array.isArray(arr) && idx >= 0 && idx < arr.length) return arr[idx];
        if (typeof arr === 'string' && idx >= 0 && idx < arr.length) return arr.charCodeAt(idx);
        return 0;
      }
      case 'unary': {
        if (expr.op === '++' || expr.op === '--') {
          const delta = expr.op === '++' ? 1 : -1;
          if (expr.arg.kind === 'ident') {
            const prev = toNum(this.getVar(expr.arg.name));
            const next = prev + delta;
            this.setVar(expr.arg.name, next);
            return expr.prefix ? next : prev;
          }
          return 0;
        }
        const v = this.evalExprSync(expr.arg);
        if (expr.op === '!') return !toBool(v);
        if (expr.op === '-') return -toNum(v);
        if (expr.op === '+') return +toNum(v);
        if (expr.op === '~') return ~Math.trunc(toNum(v));
        return v;
      }
      case 'cast': {
        const v = this.evalExprSync(expr.arg);
        if (expr.targetType === 'String') return formatVal(v);
        if (expr.targetType === 'bool' || expr.targetType === 'boolean') return toBool(v);
        if (expr.targetType === 'float' || expr.targetType === 'double') return toNum(v);
        return Math.trunc(toNum(v));
      }
      case 'binary':
        return this.evalBinary(expr.op, this.evalExprSync(expr.left), this.evalExprSync(expr.right));
      case 'ternary':
        return toBool(this.evalExprSync(expr.test))
          ? this.evalExprSync(expr.consequent)
          : this.evalExprSync(expr.alternate);
      case 'assign': {
        const rhs = this.evalExprSync(expr.right);
        return this.applyAssign(expr.op, expr.left, rhs);
      }
      case 'call': {
        const args = expr.args.map((a) => this.evalExprSync(a));
        return this.callSync(expr.callee, args);
      }
      case 'member': {
        const obj = this.evalExprSync(expr.object);
        if (typeof obj === 'string' && expr.property === 'length') return obj.length;
        return 0;
      }
    }
  }

  private evalBinary(op: string, l: RuntimeVal, r: RuntimeVal): RuntimeVal {
    if (op === '+' && (typeof l === 'string' || typeof r === 'string')) {
      return formatVal(l) + formatVal(r);
    }
    if (op === '==') return typeof l === 'string' || typeof r === 'string' ? formatVal(l) === formatVal(r) : toNum(l) === toNum(r);
    if (op === '!=') return typeof l === 'string' || typeof r === 'string' ? formatVal(l) !== formatVal(r) : toNum(l) !== toNum(r);
    if (op === '&&') return toBool(l) && toBool(r);
    if (op === '||') return toBool(l) || toBool(r);
    const a = toNum(l);
    const b = toNum(r);
    switch (op) {
      case '+': return a + b;
      case '-': return a - b;
      case '*': return a * b;
      case '/': return b === 0 ? 0 : a / b;
      case '%': return b === 0 ? 0 : a % b;
      case '<': return a < b;
      case '<=': return a <= b;
      case '>': return a > b;
      case '>=': return a >= b;
      case '&': return Math.trunc(a) & Math.trunc(b);
      case '|': return Math.trunc(a) | Math.trunc(b);
      case '^': return Math.trunc(a) ^ Math.trunc(b);
      case '<<': return Math.trunc(a) << Math.trunc(b);
      case '>>': return Math.trunc(a) >> Math.trunc(b);
      default: return 0;
    }
  }

  private applyAssign(op: string, target: ExprNode, rhs: RuntimeVal): RuntimeVal {
    const compute = (curr: RuntimeVal): RuntimeVal => {
      if (op === '=') return rhs;
      const binOp = op.slice(0, -1);
      return this.evalBinary(binOp, curr, rhs);
    };

    if (target.kind === 'ident') {
      const next = compute(this.getVar(target.name));
      this.setVar(target.name, next);
      return next;
    }
    if (target.kind === 'index') {
      const arr = this.evalExprSync(target.target);
      const idx = Math.trunc(toNum(this.evalExprSync(target.index)));
      if (Array.isArray(arr) && idx >= 0 && idx < arr.length) {
        const next = compute(arr[idx]);
        arr[idx] = next;
        return next;
      }
    }
    return rhs;
  }

  private callSync(callee: ExprNode, args: RuntimeVal[]): RuntimeVal {
    if (callee.kind === 'member') {
      const obj = this.evalExprSync(callee.object);
      const method = callee.property;
      if (typeof obj === 'object' && obj !== null && '__obj' in obj) {
        if (obj.__obj === 'serial') {
          if (method === 'begin') return 0;
          if (method === 'print') {
            const text = args.length > 0 ? formatVal(args[0], args[1] !== undefined ? toNum(args[1]) : undefined) : '';
            this.lastTxMs = this.elapsedMs;
            this.callbacks.onSerialText(text);
            return text.length;
          }
          if (method === 'println') {
            const text = args.length > 0 ? formatVal(args[0], args[1] !== undefined ? toNum(args[1]) : undefined) : '';
            this.lastTxMs = this.elapsedMs;
            this.callbacks.onSerialText(`${text}\n`);
            return text.length + 1;
          }
          if (method === 'available') return this.serialRx.length;
          if (method === 'read') return this.serialRx.length > 0 ? this.serialRx.shift()! : -1;
          if (method === 'readString' || method === 'readStringUntil') {
            const stopChar = args.length > 0 ? (typeof args[0] === 'number' ? args[0] : String(args[0]).charCodeAt(0)) : -1;
            let out = '';
            while (this.serialRx.length > 0) {
              const ch = this.serialRx.shift()!;
              if (stopChar !== -1 && ch === stopChar) break;
              out += String.fromCharCode(ch);
            }
            return out;
          }
          return 0;
        }
        if (obj.__obj === 'servo') {
          if (method === 'attach' && args.length >= 1) {
            const pin = Math.trunc(toNum(args[0]));
            this.servoPins.set(obj.id, pin);
            this.servoAngles[pin] = 90;
          } else if (method === 'write' && args.length >= 1) {
            const pin = this.servoPins.get(obj.id);
            const angle = Math.max(0, Math.min(180, Math.round(toNum(args[0]))));
            if (pin !== undefined) this.servoAngles[pin] = angle;
          } else if (method === 'read') {
            const pin = this.servoPins.get(obj.id);
            return pin !== undefined ? this.servoAngles[pin] ?? 90 : 90;
          }
          return 0;
        }
        if (obj.__obj === 'lcd') {
          if (method === 'clear') {
            this.lcdLines = ['', ''];
            this.lcdCursor = { col: 0, row: 0 };
          } else if (method === 'setCursor' && args.length >= 2) {
            this.lcdCursor = {
              col: Math.max(0, Math.min(15, Math.trunc(toNum(args[0])))),
              row: Math.max(0, Math.min(1, Math.trunc(toNum(args[1])))),
            };
          } else if (method === 'print' && args.length >= 1) {
            const txt = formatVal(args[0]);
            const row = this.lcdCursor.row;
            const current = this.lcdLines[row].padEnd(16, ' ');
            const before = current.slice(0, this.lcdCursor.col);
            const after = current.slice(this.lcdCursor.col + txt.length);
            this.lcdLines[row] = (before + txt + after).slice(0, 16);
            this.lcdCursor.col = Math.min(16, this.lcdCursor.col + txt.length);
          }
          return 0;
        }
        if (obj.__obj === 'dht') {
          if (method === 'readTemperature') return this.dhtTempC;
          if (method === 'readHumidity') return this.dhtHumidity;
          return 0;
        }
        if (obj.__obj === 'stepper') {
          if (method === 'step' && args.length >= 1) {
            const steps = toNum(args[0]);
            this.stepperAngle = (this.stepperAngle + (steps / this.stepperStepsPerRev) * 360) % 3600;
            this.emitSnapshot(false);
          }
          return 0;
        }
        if (obj.__obj === 'keypad') {
          if (method === 'getKey') {
            return this.keypadQueue.length > 0 ? this.keypadQueue.shift()! : 0;
          }
          return 0;
        }
        if (obj.__obj === 'rtc') {
          if (method === 'begin') return true;
          if (method === 'now') {
            const now = new Date();
            this.rtcText = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
            return { __obj: 'datetime', id: 'now' };
          }
          return 0;
        }
        if (obj.__obj === 'datetime') {
          const now = new Date();
          if (method === 'year') return now.getFullYear();
          if (method === 'month') return now.getMonth() + 1;
          if (method === 'day') return now.getDate();
          if (method === 'hour') return now.getHours();
          if (method === 'minute') return now.getMinutes();
          if (method === 'second') return now.getSeconds();
          return 0;
        }
        if (obj.__obj === 'sd') {
          if (method === 'begin') return true;
          if (method === 'open') return { __obj: 'file', id: formatVal(args[0] ?? 'data.txt') };
          return 0;
        }
        if (obj.__obj === 'file') {
          if (method === 'print' || method === 'println') {
            const txt = formatVal(args[0] ?? '');
            this.sdBytes += txt.length + (method === 'println' ? 1 : 0);
            this.emitSnapshot(false);
            return txt.length;
          }
          if (method === 'available') return 0;
          if (method === 'close') return 1;
          return 1;
        }
        if (obj.__obj === 'wire') {
          if (method === 'begin') return 0;
          if (method === 'beginTransmission') {
            this.i2cTargetAddr = Math.trunc(toNum(args[0] ?? 0));
            return 0;
          }
          if (method === 'endTransmission') {
            return this.i2cDevices.has(this.i2cTargetAddr) ? 0 : 2;
          }
          if (method === 'write') return 1;
          if (method === 'available') return 0;
          return 0;
        }
        if (obj.__obj === 'spi') {
          if (method === 'begin') return 0;
          if (method === 'transfer') return Math.trunc(toNum(args[0] ?? 0)) & 0xff;
          return 0;
        }
        if (obj.__obj === 'oled') {
          if (method === 'begin') return true;
          if (method === 'clearDisplay') {
            this.oledLines = ['', '', ''];
            this.oledLineIdx = 0;
          } else if (method === 'setCursor' && args.length >= 2) {
            const y = Math.trunc(toNum(args[1]));
            this.oledLineIdx = y >= 40 ? 2 : y >= 18 ? 1 : 0;
          } else if (method === 'println' || method === 'print') {
            const txt = formatVal(args[0] ?? '');
            this.oledLines[this.oledLineIdx] = txt.slice(0, 18);
            if (method === 'println') this.oledLineIdx = Math.min(2, this.oledLineIdx + 1);
          } else if (method === 'display') {
            this.emitSnapshot(false);
          }
          return 0;
        }
      }
      if (typeof obj === 'string') {
        if (method === 'length') return obj.length;
        if (method === 'trim') return obj.trim();
        if (method === 'toInt') return parseInt(obj, 10) || 0;
        if (method === 'toFloat') return parseFloat(obj) || 0;
        if (method === 'toUpperCase') return obj.toUpperCase();
        if (method === 'toLowerCase') return obj.toLowerCase();
      }
      return 0;
    }

    if (callee.kind !== 'ident') return 0;
    const name = callee.name;

    switch (name) {
      case 'pinMode': {
        const pin = Math.trunc(toNum(args[0]));
        const modeVal = Math.trunc(toNum(args[1]));
        const nextMode: PinModeType =
          modeVal === 1 ? 'OUTPUT' : modeVal === 2 ? 'INPUT_PULLUP' : 'INPUT';
        const changed = this.pinModes[pin] !== nextMode;
        this.pinModes[pin] = nextMode;
        if (changed && nextMode === 'INPUT_PULLUP') {
          delete this.digitalIn[pin];
        }
        if (changed) {
          this.emitSnapshot(true);
        }
        return 0;
      }
      case 'digitalWrite': {
        const pin = Math.trunc(toNum(args[0]));
        const high = toNum(args[1]) !== 0;
        if (this.pinModes[pin] === 'INPUT' || this.pinModes[pin] === 'INPUT_PULLUP') {
          this.pinModes[pin] = high ? 'INPUT_PULLUP' : 'INPUT';
        }
        this.digitalOut[pin] = high ? 1 : 0;
        this.emitSnapshot(false);
        return 0;
      }
      case 'digitalRead': {
        const pin = Math.trunc(toNum(args[0]));
        if (this.pinModes[pin] === 'OUTPUT') {
          return (this.digitalOut[pin] ?? 0) >= 0.5 ? 1 : 0;
        }
        if (pin in this.digitalIn) {
          return this.digitalIn[pin] ? 1 : 0;
        }
        return this.pinModes[pin] === 'INPUT_PULLUP' ? 1 : 0;
      }
      case 'analogWrite': {
        const pin = Math.trunc(toNum(args[0]));
        const pwm = Math.max(0, Math.min(255, Math.round(toNum(args[1]))));
        this.digitalOut[pin] = pwm / 255;
        this.emitSnapshot(false);
        return 0;
      }
      case 'analogRead': {
        const raw = Math.trunc(toNum(args[0]));
        const ch = raw >= 14 ? raw - 14 : raw;
        return this.analogIn[ch] ?? 0;
      }
      case 'tone': {
        const pin = Math.trunc(toNum(args[0]));
        const freq = Math.max(31, Math.min(6000, Math.round(toNum(args[1]))));
        this.toneFreq[pin] = freq;
        this.digitalOut[pin] = 1;
        this.emitSnapshot(false);
        return 0;
      }
      case 'noTone': {
        const pin = Math.trunc(toNum(args[0]));
        delete this.toneFreq[pin];
        this.digitalOut[pin] = 0;
        this.emitSnapshot(false);
        return 0;
      }
      case 'pulseIn': {
        const pin = Math.trunc(toNum(args[0]));
        return this.pulseUs[pin] ?? 5800; // default ~100 cm echo
      }
      case 'shiftOut': {
        const value = Math.trunc(toNum(args[3] ?? 0)) & 0xff;
        this.shiftByte = value;
        this.emitSnapshot(false);
        return 0;
      }
      case 'digitalPinToInterrupt': {
        const pin = Math.trunc(toNum(args[0] ?? -1));
        return pin === 2 || pin === 3 ? pin : -1;
      }
      case 'attachInterrupt': {
        const pin = Math.trunc(toNum(args[0] ?? -1));
        const mode = Math.trunc(toNum(args[2] ?? 2));
        if (typeof args[1] === 'string') {
          this.interrupts.set(pin, { fnName: args[1], mode });
        }
        return 0;
      }
      case 'detachInterrupt': {
        this.interrupts.delete(Math.trunc(toNum(args[0] ?? -1)));
        return 0;
      }
      case 'millis':
        return Math.floor(this.elapsedMs);
      case 'micros':
        return Math.floor(this.elapsedMs * 1000);
      case 'delay': {
        const ms = Math.max(0, toNum(args[0]));
        this.waitUntilPerfMs = performance.now() + ms;
        return 0;
      }
      case 'delayMicroseconds': {
        const us = Math.max(0, toNum(args[0]));
        if (us >= 1000) {
          this.waitUntilPerfMs = performance.now() + us / 1000;
        }
        return 0;
      }
      case 'map': {
        const [x, inMin, inMax, outMin, outMax] = args.map(toNum);
        if (inMax === inMin) return outMin;
        return Math.trunc(((x - inMin) * (outMax - outMin)) / (inMax - inMin) + outMin);
      }
      case 'constrain': {
        const [x, lo, hi] = args.map(toNum);
        return Math.max(lo, Math.min(hi, x));
      }
      case 'min':
        return Math.min(toNum(args[0]), toNum(args[1]));
      case 'max':
        return Math.max(toNum(args[0]), toNum(args[1]));
      case 'abs':
        return Math.abs(toNum(args[0]));
      case 'pow':
        return Math.pow(toNum(args[0]), toNum(args[1]));
      case 'sqrt':
        return Math.sqrt(Math.max(0, toNum(args[0])));
      case 'sin':
        return Math.sin(toNum(args[0]));
      case 'cos':
        return Math.cos(toNum(args[0]));
      case 'tan':
        return Math.tan(toNum(args[0]));
      case 'round':
        return Math.round(toNum(args[0]));
      case 'random': {
        if (args.length === 1) return Math.floor(Math.random() * toNum(args[0]));
        const lo = toNum(args[0]);
        const hi = toNum(args[1]);
        return Math.floor(lo + Math.random() * (hi - lo));
      }
      case 'randomSeed':
        return 0;
      case 'String':
        return formatVal(args[0], args[1] !== undefined ? toNum(args[1]) : undefined);
      case 'int':
      case 'long':
      case 'byte':
      case 'char':
        return Math.trunc(toNum(args[0]));
      case 'float':
        return toNum(args[0]);
      default:
        return 0;
    }
  }

  private *runFunction(fn: FuncDecl, args: RuntimeVal[]): Generator<void, RuntimeVal, unknown> {
    const scope = new Map<string, RuntimeVal>();
    for (let i = 0; i < fn.params.length; i += 1) {
      scope.set(fn.params[i].name, args[i] ?? 0);
    }
    this.scopes.push(scope);
    try {
      const res = yield* this.execBlock(fn.body.body);
      if (isFlowSignal(res) && res.__signal === 'return') return res.value;
      return 0;
    } finally {
      this.scopes.pop();
    }
  }

  private *execBlock(stmts: StmtNode[]): Generator<void, RuntimeVal | FlowSignal, unknown> {
    this.scopes.push(new Map());
    try {
      for (const s of stmts) {
        const res = yield* this.execStmt(s);
        if (isFlowSignal(res)) return res;
      }
      return 0;
    } finally {
      this.scopes.pop();
    }
  }

  private *execExpr(expr: ExprNode): Generator<void, RuntimeVal, unknown> {
    this.stepBudget -= 1;
    if (this.stepBudget <= 0) {
      yield;
    }

    if (expr.kind === 'call') {
      const args: RuntimeVal[] = [];
      for (const a of expr.args) {
        args.push(yield* this.execExpr(a));
      }
      if (expr.callee.kind === 'ident') {
        const userFn = this.funcMap.get(expr.callee.name);
        if (userFn) {
          return yield* this.runFunction(userFn, args);
        }
        const val = this.callSync(expr.callee, args);
        if (expr.callee.name === 'delay' || (expr.callee.name === 'delayMicroseconds' && toNum(args[0]) >= 1000)) {
          yield;
        }
        return val;
      }
      return this.callSync(expr.callee, args);
    }

    return this.evalExprSync(expr);
  }

  private *execStmt(stmt: StmtNode): Generator<void, RuntimeVal | FlowSignal, unknown> {
    this.stepBudget -= 1;
    if (this.stepBudget <= 0) yield;

    switch (stmt.kind) {
      case 'empty':
        return 0;
      case 'break':
        return { __signal: 'break' };
      case 'continue':
        return { __signal: 'continue' };
      case 'return': {
        const value = stmt.value ? yield* this.execExpr(stmt.value) : 0;
        return { __signal: 'return', value };
      }
      case 'varDecl': {
        const scope = this.scopes[this.scopes.length - 1];
        if (stmt.init) {
          const val = yield* this.execExpr(stmt.init);
          const isIntType = /^(unsigned |signed )?(int|long|short|byte|word|uint8_t|uint16_t|uint32_t|int8_t|int16_t|int32_t|size_t)$/.test(
            stmt.varType
          );
          scope.set(stmt.name, isIntType && typeof val === 'number' ? Math.trunc(val) : val);
        } else {
          this.initVarSync(stmt, scope);
        }
        return 0;
      }
      case 'expr': {
        yield* this.execExpr(stmt.expr);
        return 0;
      }
      case 'block':
        return yield* this.execBlock(stmt.body);
      case 'if': {
        const cond = yield* this.execExpr(stmt.test);
        if (toBool(cond)) {
          return yield* this.execStmt(stmt.consequent);
        }
        if (stmt.alternate) {
          return yield* this.execStmt(stmt.alternate);
        }
        return 0;
      }
      case 'while': {
        let guard = 0;
        while (toBool(yield* this.execExpr(stmt.test))) {
          guard += 1;
          if (guard > 2000) {
            yield;
            guard = 0;
          }
          const res = yield* this.execStmt(stmt.body);
          if (isFlowSignal(res)) {
            if (res.__signal === 'break') break;
            if (res.__signal === 'return') return res;
          }
          if (performance.now() < this.waitUntilPerfMs) yield;
        }
        return 0;
      }
      case 'doWhile': {
        let guard = 0;
        do {
          guard += 1;
          if (guard > 2000) {
            yield;
            guard = 0;
          }
          const res = yield* this.execStmt(stmt.body);
          if (isFlowSignal(res)) {
            if (res.__signal === 'break') break;
            if (res.__signal === 'return') return res;
          }
          if (performance.now() < this.waitUntilPerfMs) yield;
        } while (toBool(yield* this.execExpr(stmt.test)));
        return 0;
      }
      case 'for': {
        this.scopes.push(new Map());
        try {
          if (stmt.init) yield* this.execStmt(stmt.init);
          while (!stmt.test || toBool(yield* this.execExpr(stmt.test))) {
            const res = yield* this.execStmt(stmt.body);
            if (isFlowSignal(res)) {
              if (res.__signal === 'break') break;
              if (res.__signal === 'return') return res;
            }
            if (stmt.update) yield* this.execExpr(stmt.update);
            if (performance.now() < this.waitUntilPerfMs) yield;
          }
        } finally {
          this.scopes.pop();
        }
        return 0;
      }
      case 'switch': {
        const disc = yield* this.execExpr(stmt.discriminant);
        let matched = false;
        for (const c of stmt.cases) {
          if (!matched && c.test !== null) {
            const cv = yield* this.execExpr(c.test);
            if (toNum(disc) === toNum(cv)) matched = true;
          } else if (!matched && c.test === null) {
            matched = true;
          }
          if (matched) {
            for (const s of c.body) {
              const res = yield* this.execStmt(s);
              if (isFlowSignal(res)) {
                if (res.__signal === 'break') return 0;
                return res;
              }
            }
          }
        }
        return 0;
      }
    }
  }
}

// Authentic ATmega328P emulator powered by avr8js for real Intel HEX binaries
// compiled by an external arduino-cli Docker sandbox.
export class Avr8jsUnoRunner implements BoardRuntime {
  readonly mode = 'avr8js-hex' as const;
  private cpu: CPU;
  private portB: AVRIOPort;
  private portC: AVRIOPort;
  private portD: AVRIOPort;
  private usart: AVRUSART;
  private callbacks: RuntimeCallbacks;
  private freqHz = 16_000_000;
  private running = false;
  private disposed = false;
  private timerId: number | null = null;
  private hexProgram: Uint16Array;
  private digitalOut: Record<number, number> = {};
  private pinModes: Record<number, PinModeType> = {};
  private lastTxMs = -10000;
  private startPerfMs = 0;
  private elapsedMs = 0;

  constructor(hex: string, callbacks: RuntimeCallbacks) {
    this.hexProgram = parseIntelHex(hex);
    this.callbacks = callbacks;
    this.cpu = new CPU(this.hexProgram);
    this.portB = new AVRIOPort(this.cpu, portBConfig);
    this.portC = new AVRIOPort(this.cpu, portCConfig);
    this.portD = new AVRIOPort(this.cpu, portDConfig);
    new AVRTimer(this.cpu, timer0Config);
    new AVRTimer(this.cpu, timer1Config);
    new AVRTimer(this.cpu, timer2Config);
    new AVRClock(this.cpu, this.freqHz, clockConfig);
    this.usart = new AVRUSART(this.cpu, usart0Config, this.freqHz);

    this.usart.onByteTransmit = (value: number) => {
      this.lastTxMs = this.elapsedMs;
      this.callbacks.onSerialText(String.fromCharCode(value));
    };

    const syncPort = (port: AVRIOPort, basePin: number, count: number) => {
      port.addListener(() => {
        for (let i = 0; i < count; i += 1) {
          const pin = basePin + i;
          const st = port.pinState(i);
          if (st === PinState.High) {
            this.pinModes[pin] = 'OUTPUT';
            this.digitalOut[pin] = 1;
          } else if (st === PinState.Low) {
            this.pinModes[pin] = 'OUTPUT';
            this.digitalOut[pin] = 0;
          } else if (st === PinState.InputPullUp) {
            this.pinModes[pin] = 'INPUT_PULLUP';
          } else {
            this.pinModes[pin] = 'INPUT';
          }
        }
      });
    };

    syncPort(this.portD, 0, 8);
    syncPort(this.portB, 8, 6);
    syncPort(this.portC, 14, 6);
  }

  start() {
    if (this.running || this.disposed) return;
    this.running = true;
    this.startPerfMs = performance.now() - this.elapsedMs;
    this.emitSnapshot();
    this.scheduleSlice();
  }

  stop() {
    this.running = false;
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
    this.digitalOut = {};
    this.emitSnapshot();
  }

  reset() {
    const wasRunning = this.running;
    this.stop();
    this.cpu.reset();
    this.digitalOut = {};
    this.elapsedMs = 0;
    this.emitSnapshot();
    if (wasRunning) this.start();
  }

  dispose() {
    this.disposed = true;
    this.stop();
  }

  setDigitalInput(pin: number, high: boolean) {
    if (pin >= 0 && pin <= 7) {
      this.portD.setPin(pin, high);
    } else if (pin >= 8 && pin <= 13) {
      this.portB.setPin(pin - 8, high);
    } else if (pin >= 14 && pin <= 19) {
      this.portC.setPin(pin - 14, high);
    }
  }

  setAnalogInput(_channel: number, _value0to1023: number) {
    // Analog ADC hookup reserved for full avr-gcc sensor phase
  }

  setPulseUs(_pin: number, _pulseUs: number) {
    // Handled via external timer interrupt when running real HEX
  }

  sendSerialInput(text: string) {
    for (let i = 0; i < text.length; i += 1) {
      this.usart.writeByte(text.charCodeAt(i));
    }
  }

  getSnapshot(): BoardSnapshot {
    return {
      running: this.running,
      mode: this.mode,
      elapsedMs: this.elapsedMs,
      pinModes: { ...this.pinModes },
      digitalOut: { ...this.digitalOut },
      toneFreq: {},
      servoAngles: {},
      lcdLines: ['', ''],
      lastTxMs: this.lastTxMs,
      runtimeError: null,
    };
  }

  private emitSnapshot() {
    this.callbacks.onSnapshot(this.getSnapshot());
  }

  private scheduleSlice() {
    if (!this.running || this.disposed) return;
    this.timerId = window.setTimeout(() => {
      if (!this.running || this.disposed) return;
      const targetCycles = Math.floor(this.freqHz / 60);
      const startCycles = this.cpu.cycles;
      while (this.cpu.cycles - startCycles < targetCycles) {
        avrInstruction(this.cpu);
        this.cpu.tick();
      }
      this.elapsedMs = Math.max(0, performance.now() - this.startPerfMs);
      this.emitSnapshot();
      this.scheduleSlice();
    }, 16);
  }
}

export function createBoardRuntime(
  compileResult: CompileResult,
  callbacks: RuntimeCallbacks
): BoardRuntime | null {
  if (!compileResult.ok) return null;
  if (compileResult.mode === 'avr8js-hex' && compileResult.hex) {
    return new Avr8jsUnoRunner(compileResult.hex, callbacks);
  }
  if (compileResult.program) {
    return new BuiltInUnoRunner(compileResult.program, callbacks);
  }
  return null;
}
