import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import type { BlockKind, CodingBlock } from '../../types/learning';

const RGB_MAP: Record<string, [number, number, number]> = {
  Red: [255, 0, 0],
  Green: [0, 255, 0],
  Blue: [0, 0, 255],
  Yellow: [255, 220, 0],
  Cyan: [0, 255, 255],
  Purple: [180, 0, 255],
  White: [255, 255, 255],
  Off: [0, 0, 0],
};

export const BLOCK_INFO: Record<
  BlockKind,
  { bg: string; border: string; text: string; title: string; whatItDoes: string }
> = {
  'led-on': {
    bg: 'bg-emerald-50',
    border: 'border-emerald-300',
    text: 'text-emerald-900',
    title: 'Turn LED ON',
    whatItDoes:
      'Sends power (5V) to the LED pin you pick so that light turns ON and shines brightly.',
  },
  'led-off': {
    bg: 'bg-slate-100',
    border: 'border-slate-300',
    text: 'text-slate-800',
    title: 'Turn LED OFF',
    whatItDoes:
      'Stops sending power (0V) to the LED pin you pick so that light turns OFF.',
  },
  wait: {
    bg: 'bg-amber-50',
    border: 'border-amber-300',
    text: 'text-amber-900',
    title: 'Wait',
    whatItDoes:
      'Pauses the Arduino for a short time (for example 0.5 or 1 second) before doing the next block.',
  },
  'if-button': {
    bg: 'bg-violet-50',
    border: 'border-violet-300',
    text: 'text-violet-900',
    title: 'If button pressed',
    whatItDoes:
      'Checks the push button. While you hold it down, it turns the LED or buzzer ON; when you let go, it turns it OFF.',
  },
  'if-switch': {
    bg: 'bg-indigo-50',
    border: 'border-indigo-300',
    text: 'text-indigo-900',
    title: 'Slide switch controls LEDs',
    whatItDoes:
      'Checks which side the slide switch is pushed to: Left lights the first LED, Right lights the second LED.',
  },
  'buzzer-on': {
    bg: 'bg-rose-50',
    border: 'border-rose-300',
    text: 'text-rose-900',
    title: 'Buzzer BEEP ON',
    whatItDoes:
      'Sends power to the buzzer pin so the buzzer makes a steady beep sound.',
  },
  'buzzer-off': {
    bg: 'bg-stone-100',
    border: 'border-stone-300',
    text: 'text-stone-800',
    title: 'Buzzer OFF',
    whatItDoes:
      'Stops power to the buzzer pin so the beep becomes quiet.',
  },
  tone: {
    bg: 'bg-pink-50',
    border: 'border-pink-300',
    text: 'text-pink-900',
    title: 'Play musical tone',
    whatItDoes:
      'Plays a musical note on the buzzer (higher Hz = higher squeaky note; lower Hz = deeper note).',
  },
  'no-tone': {
    bg: 'bg-zinc-100',
    border: 'border-zinc-300',
    text: 'text-zinc-800',
    title: 'Stop tone',
    whatItDoes:
      'Stops any musical note playing on the buzzer so it is silent.',
  },
  'rgb-color': {
    bg: 'bg-sky-50',
    border: 'border-sky-300',
    text: 'text-sky-900',
    title: 'Set RGB color',
    whatItDoes:
      'Mixes Red, Green, and Blue inside the special 4-leg LED to shine any color you pick!',
  },
};

export function blocksToArduinoCode(
  blocks: CodingBlock[],
  experimentNumber: number,
  pinChoices: { label: string; pin: number }[]
): string {
  const uniquePins = Array.from(new Set(pinChoices.map((p) => p.pin)));
  const usesButton = experimentNumber === 4 || experimentNumber === 7 || experimentNumber === 12;
  const usesSwitch = experimentNumber === 13;
  const usesRgb = experimentNumber === 5 || experimentNumber === 14;
  const usesBuzzer = experimentNumber === 6 || experimentNumber === 7 || experimentNumber === 15;

  const lines: string[] = ['// Generated from Junior Blocks'];
  lines.push('void setup() {');
  lines.push('  Serial.begin(9600);');
  lines.push('  Serial.println("Program started!");');
  for (const pin of uniquePins) {
    lines.push(`  pinMode(${pin}, OUTPUT);`);
  }
  if (usesBuzzer && !uniquePins.includes(8)) {
    lines.push('  pinMode(8, OUTPUT);');
  }
  if (usesButton) {
    lines.push('  pinMode(2, INPUT_PULLUP);');
    if (experimentNumber === 12) {
      lines.push('  pinMode(3, INPUT_PULLUP);');
    }
  }
  if (usesSwitch) {
    lines.push('  pinMode(2, INPUT_PULLUP);');
    lines.push('  pinMode(3, INPUT_PULLUP);');
  }
  if (usesRgb) {
    lines.push('  pinMode(9, OUTPUT);');
    lines.push('  pinMode(10, OUTPUT);');
    lines.push('  pinMode(11, OUTPUT);');
  }
  lines.push('}');
  lines.push('');
  lines.push('void loop() {');

  for (const b of blocks) {
    if (b.kind === 'led-on') {
      const pin = b.pin ?? uniquePins[0] ?? 13;
      lines.push(`  digitalWrite(${pin}, HIGH);`);
    } else if (b.kind === 'led-off') {
      const pin = b.pin ?? uniquePins[0] ?? 13;
      lines.push(`  digitalWrite(${pin}, LOW);`);
    } else if (b.kind === 'buzzer-on') {
      const pin = b.pin ?? 8;
      lines.push(`  digitalWrite(${pin}, HIGH);`);
    } else if (b.kind === 'buzzer-off') {
      const pin = b.pin ?? 8;
      lines.push(`  digitalWrite(${pin}, LOW);`);
    } else if (b.kind === 'tone') {
      const pin = b.pin ?? 8;
      const freq = Math.max(120, Math.min(4000, b.freq ?? 880));
      lines.push(`  tone(${pin}, ${freq});`);
    } else if (b.kind === 'no-tone') {
      const pin = b.pin ?? 8;
      lines.push(`  noTone(${pin});`);
    } else if (b.kind === 'wait') {
      lines.push(`  delay(${Math.max(50, Math.min(10000, b.ms ?? 500))});`);
    } else if (b.kind === 'if-button') {
      const pin = b.pin ?? uniquePins[0] ?? 13;
      if (experimentNumber === 7) {
        lines.push('  if (digitalRead(2) == LOW) {');
        lines.push('    digitalWrite(13, HIGH);');
        lines.push('    tone(8, 880);');
        lines.push('  } else {');
        lines.push('    digitalWrite(13, LOW);');
        lines.push('    noTone(8);');
        lines.push('  }');
      } else if (experimentNumber === 12) {
        lines.push(`  if (digitalRead(2) == LOW) digitalWrite(${pin}, HIGH);`);
        lines.push(`  if (digitalRead(3) == LOW) digitalWrite(${pin}, LOW);`);
      } else {
        lines.push('  if (digitalRead(2) == LOW) {');
        lines.push(`    digitalWrite(${pin}, HIGH);`);
        lines.push('  } else {');
        lines.push(`    digitalWrite(${pin}, LOW);`);
        lines.push('  }');
      }
    } else if (b.kind === 'if-switch') {
      const p1 = uniquePins[0] ?? 12;
      const p2 = uniquePins[1] ?? 13;
      lines.push('  if (digitalRead(2) == LOW) {');
      lines.push(`    digitalWrite(${p1}, HIGH);`);
      lines.push(`    digitalWrite(${p2}, LOW);`);
      lines.push('  } else {');
      lines.push(`    digitalWrite(${p1}, LOW);`);
      lines.push(`    digitalWrite(${p2}, HIGH);`);
      lines.push('  }');
    } else if (b.kind === 'rgb-color') {
      const [r, g, bl] = RGB_MAP[b.colorName ?? 'Red'] ?? [255, 0, 0];
      lines.push(`  analogWrite(9, ${r});`);
      lines.push(`  analogWrite(10, ${g});`);
      lines.push(`  analogWrite(11, ${bl});`);
    }
  }

  if (blocks.length === 0) {
    lines.push('  delay(100);');
  }
  lines.push('}');
  return lines.join('\n');
}

interface JuniorBlocksEditorProps {
  blocks: CodingBlock[];
  allowedKinds: BlockKind[];
  pinChoices: { label: string; pin: number }[];
  onChange: (nextBlocks: CodingBlock[]) => void;
}

export function JuniorBlocksEditor({
  blocks,
  allowedKinds,
  pinChoices,
  onChange,
}: JuniorBlocksEditorProps) {
  const addBlock = (kind: BlockKind) => {
    const newBlock: CodingBlock = {
      id: `blk_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      kind,
      pin:
        kind === 'buzzer-on' || kind === 'buzzer-off' || kind === 'tone' || kind === 'no-tone'
          ? 8
          : pinChoices[0]?.pin ?? 13,
      ms: 500,
      freq: 880,
      colorName: 'Red',
    };
    onChange([...blocks, newBlock]);
  };

  const updateBlock = (id: string, patch: Partial<CodingBlock>) => {
    onChange(blocks.map((b) => (b.id === id ? { ...b, ...patch } : b)));
  };

  const moveBlock = (index: number, delta: number) => {
    const target = index + delta;
    if (target < 0 || target >= blocks.length) return;
    const copy = [...blocks];
    const [item] = copy.splice(index, 1);
    copy.splice(target, 0, item);
    onChange(copy);
  };

  const removeBlock = (id: string) => {
    onChange(blocks.filter((b) => b.id !== id));
  };

  return (
    <div className="space-y-4">
      {/* Add Block Palette */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-slate-500 mr-1">Tap to add block:</span>
        {allowedKinds.map((kind) => {
          const st = BLOCK_INFO[kind];
          return (
            <button
              key={kind}
              type="button"
              title={st.whatItDoes}
              onClick={() => addBlock(kind)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border-2 transition-colors ${st.bg} ${st.border} ${st.text} hover:brightness-95`}
            >
              <Plus className="w-3.5 h-3.5" />
              {st.title}
            </button>
          );
        })}
      </div>

      {/* Repeat Forever Block Container */}
      <div className="rounded-xl border-2 border-sky-300 bg-sky-50/40 p-4 space-y-2.5">
        <div className="text-xs font-bold text-sky-900 tracking-wide">
          REPEAT FOREVER (runs top to bottom again and again!)
        </div>

        {blocks.length === 0 ? (
          <p className="text-xs text-slate-500 py-4 text-center">
            Tap any colorful block above to start building your program!
          </p>
        ) : (
          <div className="space-y-2 pl-2 border-l-4 border-sky-300">
            {blocks.map((b, idx) => {
              const st = BLOCK_INFO[b.kind];
              return (
                <div
                  key={b.id}
                  className={`flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 rounded-xl border-2 ${st.bg} ${st.border} ${st.text}`}
                >
                  <div className="flex flex-wrap items-center gap-2 text-sm font-semibold">
                    <span>{st.title}</span>

                    {(b.kind === 'led-on' || b.kind === 'led-off' || b.kind === 'if-button') &&
                      pinChoices.length > 0 && (
                        <select
                          value={b.pin ?? pinChoices[0].pin}
                          onChange={(e) => updateBlock(b.id, { pin: Number(e.target.value) })}
                          aria-label="Select pin"
                          className="px-2 py-1 text-xs font-semibold rounded-md border border-slate-300 bg-white text-slate-900"
                        >
                          {pinChoices.map((p) => (
                            <option key={p.pin} value={p.pin}>
                              {p.label}
                            </option>
                          ))}
                        </select>
                      )}

                    {b.kind === 'if-button' && (
                      <span className="text-xs font-normal">→ turn ON, else turn OFF</span>
                    )}

                    {b.kind === 'if-switch' && (
                      <span className="text-xs font-normal">→ switch picks LED 1 or LED 2</span>
                    )}

                    {b.kind === 'tone' && (
                      <select
                        value={b.freq ?? 880}
                        onChange={(e) => updateBlock(b.id, { freq: Number(e.target.value) })}
                        aria-label="Select note pitch"
                        className="px-2 py-1 text-xs font-semibold rounded-md border border-slate-300 bg-white text-slate-900 tabular-nums"
                      >
                        {[
                          { label: 'Low beep (440 Hz)', freq: 440 },
                          { label: 'Middle beep (660 Hz)', freq: 660 },
                          { label: 'High beep (880 Hz)', freq: 880 },
                          { label: 'Very high beep (1200 Hz)', freq: 1200 },
                        ].map((n) => (
                          <option key={n.freq} value={n.freq}>
                            {n.label}
                          </option>
                        ))}
                      </select>
                    )}

                    {b.kind === 'wait' && (
                      <select
                        value={b.ms ?? 500}
                        onChange={(e) => updateBlock(b.id, { ms: Number(e.target.value) })}
                        aria-label="Wait duration"
                        className="px-2 py-1 text-xs font-semibold rounded-md border border-slate-300 bg-white text-slate-900 tabular-nums"
                      >
                        {[150, 200, 300, 500, 800, 1000, 1500, 2000, 3000].map((ms) => (
                          <option key={ms} value={ms}>
                            {ms / 1000} second{ms === 1000 ? '' : 's'} ({ms} ms)
                          </option>
                        ))}
                      </select>
                    )}

                    {b.kind === 'rgb-color' && (
                      <select
                        value={b.colorName ?? 'Red'}
                        onChange={(e) =>
                          updateBlock(b.id, {
                            colorName: e.target.value as CodingBlock['colorName'],
                          })
                        }
                        aria-label="RGB color"
                        className="px-2 py-1 text-xs font-semibold rounded-md border border-slate-300 bg-white text-slate-900"
                      >
                        {Object.keys(RGB_MAP).map((name) => (
                          <option key={name} value={name}>
                            {name}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => moveBlock(idx, -1)}
                      disabled={idx === 0}
                      aria-label="Move block up"
                      className="p-1 rounded hover:bg-white/70 disabled:opacity-30"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveBlock(idx, 1)}
                      disabled={idx === blocks.length - 1}
                      aria-label="Move block down"
                      className="p-1 rounded hover:bg-white/70 disabled:opacity-30"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeBlock(b.id)}
                      aria-label="Delete block"
                      className="p-1 rounded text-red-700 hover:bg-red-100"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
