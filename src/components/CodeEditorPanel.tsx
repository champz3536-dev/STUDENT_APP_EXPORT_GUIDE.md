import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Cpu,
  Play,
  RotateCcw,
  Send,
  Square,
  Terminal,
  Trash2,
  Volume2,
  VolumeX,
  Wrench,
  XCircle,
} from 'lucide-react';
import type { CompileDiagnostic, CompileResult } from '../lib/arduinoCompiler';
import { VALIDATION } from '../lib/validation';

export type SimStatus = 'idle' | 'compiling' | 'running' | 'stopped' | 'error';

interface CodeEditorPanelProps {
  code: string;
  onChangeCode: (next: string) => void;
  simStatus: SimStatus;
  elapsedMs: number;
  compileResult: CompileResult | null;
  serialOutput: string;
  runtimeError: string | null;
  isMuted: boolean;
  onToggleMute: () => void;
  onCompile: () => void;
  onRun: () => void;
  onStop: () => void;
  onReset: () => void;
  onClearSerial: () => void;
  onSendSerial: (text: string) => void;
}

const ARDUINO_KEYWORDS = new Set([
  'const',
  'static',
  'void',
  'int',
  'long',
  'short',
  'float',
  'double',
  'bool',
  'boolean',
  'byte',
  'char',
  'String',
  'unsigned',
  'signed',
  'uint8_t',
  'uint16_t',
  'uint32_t',
  'if',
  'else',
  'for',
  'while',
  'do',
  'switch',
  'case',
  'default',
  'break',
  'continue',
  'return',
  'true',
  'false',
  'Servo',
  'LiquidCrystal_I2C',
]);

const ARDUINO_API = new Set([
  'setup',
  'loop',
  'pinMode',
  'digitalWrite',
  'digitalRead',
  'analogRead',
  'analogWrite',
  'tone',
  'noTone',
  'pulseIn',
  'delay',
  'delayMicroseconds',
  'millis',
  'micros',
  'map',
  'constrain',
  'Serial',
  'HIGH',
  'LOW',
  'INPUT',
  'OUTPUT',
  'INPUT_PULLUP',
  'LED_BUILTIN',
  'A0',
  'A1',
  'A2',
  'A3',
  'A4',
  'A5',
]);

interface HighlightSpan {
  text: string;
  cls: string;
}

function tokenizeLineForHighlight(line: string): HighlightSpan[] {
  const spans: HighlightSpan[] = [];
  let i = 0;
  while (i < line.length) {
    const ch = line[i];
    if (ch === '/' && line[i + 1] === '/') {
      spans.push({ text: line.slice(i), cls: 'text-slate-400 italic' });
      break;
    }
    if (ch === '#' && i === line.search(/\S/)) {
      spans.push({ text: line.slice(i), cls: 'text-violet-700' });
      break;
    }
    if (ch === '"') {
      let end = i + 1;
      while (end < line.length) {
        if (line[end] === '\\') {
          end += 2;
          continue;
        }
        if (line[end] === '"') {
          end += 1;
          break;
        }
        end += 1;
      }
      spans.push({ text: line.slice(i, end), cls: 'text-emerald-700' });
      i = end;
      continue;
    }
    if (/[0-9]/.test(ch)) {
      let end = i + 1;
      while (end < line.length && /[0-9a-fA-FxX._]/.test(line[end])) end += 1;
      spans.push({ text: line.slice(i, end), cls: 'text-amber-700' });
      i = end;
      continue;
    }
    if (/[A-Za-z_]/.test(ch)) {
      let end = i + 1;
      while (end < line.length && /[A-Za-z0-9_]/.test(line[end])) end += 1;
      const word = line.slice(i, end);
      if (ARDUINO_KEYWORDS.has(word)) {
        spans.push({ text: word, cls: 'text-sky-700 font-medium' });
      } else if (ARDUINO_API.has(word)) {
        spans.push({ text: word, cls: 'text-teal-700' });
      } else {
        spans.push({ text: word, cls: 'text-slate-800' });
      }
      i = end;
      continue;
    }
    spans.push({ text: ch, cls: 'text-slate-600' });
    i += 1;
  }
  return spans;
}

export function CodeEditorPanel({
  code,
  onChangeCode,
  simStatus,
  elapsedMs,
  compileResult,
  serialOutput,
  runtimeError,
  isMuted,
  onToggleMute,
  onCompile,
  onRun,
  onStop,
  onReset,
  onClearSerial,
  onSendSerial,
}: CodeEditorPanelProps) {
  const [dockTab, setDockTab] = useState<'serial' | 'output'>('serial');
  const [serialInput, setSerialInput] = useState('');
  const [autoScroll, setAutoScroll] = useState(true);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const highlightRef = useRef<HTMLPreElement | null>(null);
  const gutterRef = useRef<HTMLDivElement | null>(null);
  const serialEndRef = useRef<HTMLDivElement | null>(null);

  const lines = useMemo(() => code.split('\n'), [code]);

  const diagnosticsByLine = useMemo(() => {
    const map = new Map<number, CompileDiagnostic[]>();
    for (const d of compileResult?.diagnostics ?? []) {
      const list = map.get(d.line) ?? [];
      list.push(d);
      map.set(d.line, list);
    }
    return map;
  }, [compileResult]);

  const errorCount = (compileResult?.diagnostics ?? []).filter((d) => d.severity === 'error').length;
  const warningCount = (compileResult?.diagnostics ?? []).filter((d) => d.severity === 'warning').length;

  // Automatically switch dock tab to Compiler Output on compile errors
  useEffect(() => {
    if (errorCount > 0 || runtimeError) {
      setDockTab('output');
    }
  }, [errorCount, runtimeError]);

  useEffect(() => {
    if (simStatus === 'running' && errorCount === 0) {
      setDockTab('serial');
    }
  }, [simStatus, errorCount]);

  useEffect(() => {
    if (autoScroll && dockTab === 'serial') {
      serialEndRef.current?.scrollIntoView({ block: 'end' });
    }
  }, [serialOutput, autoScroll, dockTab]);

  const syncScroll = () => {
    const ta = textareaRef.current;
    if (!ta) return;
    if (highlightRef.current) {
      highlightRef.current.scrollTop = ta.scrollTop;
      highlightRef.current.scrollLeft = ta.scrollLeft;
    }
    if (gutterRef.current) {
      gutterRef.current.scrollTop = ta.scrollTop;
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const ta = e.currentTarget;
      const start = ta.selectionStart;
      const end = ta.selectionEnd;
      const next = `${code.slice(0, start)}  ${code.slice(end)}`;
      onChangeCode(next);
      window.requestAnimationFrame(() => {
        ta.selectionStart = ta.selectionEnd = start + 2;
      });
    }
  };

  const jumpToLine = (lineNum: number) => {
    const ta = textareaRef.current;
    if (!ta) return;
    let offset = 0;
    for (let i = 0; i < Math.min(lineNum - 1, lines.length); i += 1) {
      offset += lines[i].length + 1;
    }
    const lineLen = lines[lineNum - 1]?.length ?? 0;
    ta.focus();
    ta.setSelectionRange(offset, offset + lineLen);
    const lineHeight = 22;
    ta.scrollTop = Math.max(0, (lineNum - 4) * lineHeight);
    syncScroll();
  };

  const handleSend = () => {
    if (!serialInput.trim()) return;
    onSendSerial(`${serialInput}\n`);
    setSerialInput('');
  };

  return (
    <aside
      aria-label="Code editor and Arduino simulator"
      className="w-full max-w-[490px] shrink-0 bg-white border-l border-slate-200 flex flex-col min-h-0"
    >
      {/* Top Toolbar: Compile / Run / Stop / Reset / Mute */}
      <div className="px-3.5 py-2.5 border-b border-slate-200 flex items-center justify-between gap-2 bg-slate-50/70">
        <div className="flex items-center gap-1.5">
          {simStatus === 'running' ? (
            <button
              type="button"
              onClick={onStop}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              <Square className="w-3 h-3 fill-current" />
              Stop
            </button>
          ) : (
            <button
              type="button"
              onClick={onRun}
              disabled={simStatus === 'compiling'}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 disabled:bg-slate-300 rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              <Play className="w-3 h-3 fill-current" />
              {simStatus === 'compiling' ? 'Compiling...' : 'Run'}
            </button>
          )}

          <button
            type="button"
            onClick={onReset}
            title="Reset board"
            aria-label="Reset simulation"
            className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-200/70 rounded-md transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={onCompile}
            disabled={simStatus === 'compiling'}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-50 rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            <Wrench className="w-3.5 h-3.5" />
            Compile
          </button>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span
            className={`text-[11px] font-mono tabular-nums whitespace-nowrap ${
              simStatus === 'running'
                ? 'text-emerald-700 font-semibold'
                : simStatus === 'error'
                  ? 'text-red-700 font-medium'
                  : 'text-slate-500'
            }`}
          >
            {simStatus === 'running'
              ? `${(elapsedMs / 1000).toFixed(2)}s`
              : simStatus === 'compiling'
                ? 'Building'
                : simStatus === 'error'
                  ? 'Error'
                  : 'Stopped'}
          </span>
          <button
            type="button"
            onClick={onToggleMute}
            title={isMuted ? 'Unmute buzzer sound' : 'Mute buzzer sound'}
            aria-label={isMuted ? 'Unmute buzzer sound' : 'Mute buzzer sound'}
            className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-200/70 rounded-md transition-colors"
          >
            {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* File Header Row */}
      <div className="px-3.5 py-2 border-b border-slate-200 flex items-center justify-between gap-2 text-xs bg-white">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="font-semibold text-slate-900 font-mono text-[12px]">sketch.ino</span>
          <span className="text-slate-300" aria-hidden="true">·</span>
          <span className="text-[11px] text-slate-500 whitespace-nowrap tabular-nums">
            {lines.length} lines
          </span>
        </div>
        <span className="text-[11px] text-slate-400 whitespace-nowrap">
          Arduino C++
        </span>
      </div>

      {/* Syntax-Highlighted Code Editor */}
      <div className="flex-1 min-h-[180px] relative flex bg-white overflow-hidden">
        {/* Line Number Gutter */}
        <div
          ref={gutterRef}
          aria-hidden="true"
          className="w-11 shrink-0 bg-slate-50 border-r border-slate-200 py-3 overflow-hidden select-none text-right pr-2 font-mono text-[12px] leading-[22px] text-slate-400 tabular-nums"
        >
          {lines.map((_, idx) => {
            const lineNum = idx + 1;
            const diags = diagnosticsByLine.get(lineNum);
            const hasErr = diags?.some((d) => d.severity === 'error');
            const hasWarn = !hasErr && diags?.some((d) => d.severity === 'warning');
            return (
              <div
                key={lineNum}
                className={`h-[22px] ${
                  hasErr
                    ? 'bg-red-100 text-red-700 font-semibold'
                    : hasWarn
                      ? 'bg-amber-50 text-amber-700'
                      : ''
                }`}
              >
                {lineNum}
              </div>
            );
          })}
        </div>

        {/* Highlight Backdrop + Editable Textarea */}
        <div className="relative flex-1 min-w-0 overflow-hidden">
          <pre
            ref={highlightRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 m-0 p-3 font-mono [font-variant-ligatures:none] text-[12.5px] leading-[22px] whitespace-pre overflow-hidden"
          >
            {lines.map((line, idx) => {
              const lineNum = idx + 1;
              const diags = diagnosticsByLine.get(lineNum);
              const hasErr = diags?.some((d) => d.severity === 'error');
              const spans = tokenizeLineForHighlight(line);
              return (
                <div
                  key={lineNum}
                  className={`min-h-[22px] ${hasErr ? 'bg-red-50/90 -mx-3 px-3' : ''}`}
                >
                  {spans.length === 0 ? ' ' : spans.map((s, si) => (
                    <span key={si} className={s.cls}>
                      {s.text}
                    </span>
                  ))}
                </div>
              );
            })}
          </pre>

          <textarea
            ref={textareaRef}
            value={code}
            onChange={(e) => onChangeCode(e.target.value)}
            onScroll={syncScroll}
            onKeyDown={handleKeyDown}
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            autoCorrect="off"
            aria-label="Arduino sketch code editor"
            maxLength={VALIDATION.PROJECT_CODE_MAX_LENGTH}
            className="relative z-10 w-full h-full p-3 font-mono [font-variant-ligatures:none] text-[12.5px] leading-[22px] text-transparent caret-slate-900 bg-transparent focus:outline-none resize-none whitespace-pre overflow-auto selection:bg-sky-200/70"
          />
        </div>
      </div>

      {/* Bottom Dock: Serial Monitor & Compiler Output */}
      <div className="h-56 shrink-0 border-t border-slate-200 flex flex-col bg-white">
        <div className="px-3 h-9 border-b border-slate-200 flex items-center justify-between gap-2 bg-slate-50/70 shrink-0">
          <div className="flex items-center gap-1" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={dockTab === 'serial'}
              onClick={() => setDockTab('serial')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium rounded transition-colors whitespace-nowrap ${
                dockTab === 'serial'
                  ? 'bg-white text-slate-900 border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Terminal className="w-3 h-3" />
              Serial Monitor
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={dockTab === 'output'}
              onClick={() => setDockTab('output')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium rounded transition-colors whitespace-nowrap ${
                dockTab === 'output'
                  ? 'bg-white text-slate-900 border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Cpu className="w-3 h-3" />
              Compiler
              {errorCount > 0 && (
                <span className="text-red-700 font-semibold tabular-nums">({errorCount})</span>
              )}
              {errorCount === 0 && warningCount > 0 && (
                <span className="text-amber-700 font-semibold tabular-nums">({warningCount})</span>
              )}
            </button>
          </div>

          {dockTab === 'serial' && (
            <div className="flex items-center gap-2">
              <label className="inline-flex items-center gap-1 text-[10.5px] text-slate-500 cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoScroll}
                  onChange={(e) => setAutoScroll(e.target.checked)}
                  className="accent-sky-700"
                />
                Scroll
              </label>
              <button
                type="button"
                onClick={onClearSerial}
                title="Clear serial output"
                aria-label="Clear serial output"
                className="p-1 text-slate-400 hover:text-slate-700 rounded"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        {dockTab === 'serial' ? (
          <div className="flex-1 flex flex-col min-h-0">
            <div className="flex-1 overflow-y-auto px-3 py-2 font-mono text-[11.5px] leading-5 text-slate-800 bg-slate-950/[0.02] whitespace-pre-wrap break-words">
              {serialOutput ? (
                serialOutput
              ) : (
                <span className="text-slate-400">
                  9600 baud · Press Run to stream Serial.println() output here.
                </span>
              )}
              <div ref={serialEndRef} />
            </div>
            <div className="px-2.5 py-1.5 border-t border-slate-200 flex items-center gap-1.5 shrink-0">
              <input
                type="text"
                value={serialInput}
                onChange={(e) => setSerialInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSend();
                }}
                placeholder="Send message to Serial..."
                aria-label="Serial input"
                disabled={simStatus !== 'running'}
                className="flex-1 px-2 py-1 text-xs font-mono text-slate-900 bg-slate-50 border border-slate-200 rounded focus:bg-white focus:outline-none focus:border-sky-700 disabled:opacity-60"
              />
              <button
                type="button"
                onClick={handleSend}
                disabled={simStatus !== 'running' || !serialInput.trim()}
                aria-label="Send serial input"
                className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-white bg-sky-700 hover:bg-sky-800 disabled:bg-slate-200 disabled:text-slate-500 rounded transition-colors whitespace-nowrap shrink-0"
              >
                <Send className="w-3 h-3" />
                Send
              </button>
            </div>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-3 space-y-2 text-xs">
            {runtimeError && (
              <div className="p-2.5 rounded-md bg-red-50 border border-red-200 text-red-800 flex items-start gap-2">
                <XCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <span>Runtime error: {runtimeError}</span>
              </div>
            )}

            {!compileResult ? (
              <p className="text-slate-500 text-[11.5px]">
                Click <strong>Compile</strong> or <strong>Run</strong> to check your sketch for errors.
              </p>
            ) : compileResult.ok ? (
              <div className="space-y-2">
                <div className="flex items-start gap-2 text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-md p-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div className="text-[11.5px] leading-relaxed">
                    <p className="font-semibold">Compiled cleanly</p>
                    <p className="text-emerald-700 tabular-nums">
                      Program {compileResult.programBytes.toLocaleString()} / {compileResult.maxBytes.toLocaleString()} bytes · SRAM {compileResult.ramBytes} / {compileResult.maxRamBytes} bytes
                    </p>
                    <p className="text-emerald-700/90 mt-0.5">
                      Engine: {compileResult.mode === 'avr8js-hex' ? 'avr8js (ATmega328P HEX)' : 'Built-in browser Uno simulator'}
                    </p>
                  </div>
                </div>

                {compileResult.diagnostics.map((d, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => jumpToLine(d.line)}
                    className="w-full text-left p-2 rounded-md border border-amber-200 bg-amber-50/70 hover:bg-amber-50 flex items-start gap-2 text-[11.5px]"
                  >
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                    <span className="text-amber-900">
                      <span className="font-mono font-semibold">Line {d.line}:</span> {d.message}
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <div className="space-y-1.5">
                <p className="text-[11px] font-semibold text-red-700">
                  {errorCount} compile {errorCount === 1 ? 'error' : 'errors'} — click to jump to line:
                </p>
                {compileResult.diagnostics.map((d, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => jumpToLine(d.line)}
                    className={`w-full text-left p-2 rounded-md border flex items-start gap-2 text-[11.5px] transition-colors ${
                      d.severity === 'error'
                        ? 'border-red-200 bg-red-50/70 hover:bg-red-50 text-red-900'
                        : 'border-amber-200 bg-amber-50/70 hover:bg-amber-50 text-amber-900'
                    }`}
                  >
                    {d.severity === 'error' ? (
                      <XCircle className="w-3.5 h-3.5 text-red-600 shrink-0 mt-0.5" />
                    ) : (
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                    )}
                    <span>
                      <span className="font-mono font-semibold">Line {d.line}:</span> {d.message}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Honest Simulation Note (PDF Rule 5) */}
      <div className="px-3.5 py-1.5 border-t border-slate-200 flex items-center justify-between text-[10.5px] text-slate-500 bg-slate-50/60 shrink-0">
        <span>Simplified browser sim · Verify real wiring safely</span>
        <span className="font-mono tabular-nums shrink-0">
          {code.length.toLocaleString()} chars
        </span>
      </div>
    </aside>
  );
}
