import { analyzeCircuit } from './circuitCheck';
import { BREADBOARD_COLS } from './parts';
import type { CircuitPart, CircuitWire, PartType } from '../types/project';
import type { WiringRequirement } from '../types/learning';

export interface WiringCheckResult {
  passed: boolean;
  messages: { ok: boolean; text: string }[];
  missingConnectionIndexes: number[];
}

function key(partId: string, pinId: string): string {
  return `${partId}::${pinId}`;
}

function buildConnectivityMap(
  parts: CircuitPart[],
  wires: CircuitWire[],
  traverseResistors: boolean
): Map<string, Set<string>> {
  const adj = new Map<string, string[]>();
  const add = (a: string, b: string) => {
    if (!adj.has(a)) adj.set(a, []);
    if (!adj.has(b)) adj.set(b, []);
    adj.get(a)!.push(b);
    adj.get(b)!.push(a);
  };

  const validIds = new Set(parts.map((p) => p.id));
  for (const w of wires) {
    if (!validIds.has(w.fromPartId) || !validIds.has(w.toPartId)) continue;
    add(key(w.fromPartId, w.fromPin), key(w.toPartId, w.toPin));
  }

  for (const p of parts) {
    if (p.type === 'arduino-uno') {
      // All GND pins on Arduino Uno are tied together internally
      add(key(p.id, 'GND_TOP'), key(p.id, 'GND1'));
      add(key(p.id, 'GND1'), key(p.id, 'GND2'));
    } else if (p.type === 'breadboard') {
      for (let col = 1; col <= BREADBOARD_COLS; col += 1) {
        add(key(p.id, `A_${col}`), key(p.id, `B_${col}`));
        add(key(p.id, `B_${col}`), key(p.id, `C_${col}`));
        add(key(p.id, `F_${col}`), key(p.id, `G_${col}`));
        add(key(p.id, `G_${col}`), key(p.id, `H_${col}`));
        if (col < BREADBOARD_COLS) {
          add(key(p.id, `TP_${col}`), key(p.id, `TP_${col + 1}`));
          add(key(p.id, `TN_${col}`), key(p.id, `TN_${col + 1}`));
          add(key(p.id, `BP_${col}`), key(p.id, `BP_${col + 1}`));
          add(key(p.id, `BN_${col}`), key(p.id, `BN_${col + 1}`));
        }
      }
    } else if (p.type === 'button') {
      add(key(p.id, '1A'), key(p.id, '1B'));
      add(key(p.id, '2A'), key(p.id, '2B'));
      // Treat button as pass-through when checking static wiring
      add(key(p.id, '1A'), key(p.id, '2A'));
    } else if (traverseResistors && p.type === 'resistor') {
      add(key(p.id, '1'), key(p.id, '2'));
    }
  }

  const reachable = new Map<string, Set<string>>();
  for (const start of adj.keys()) {
    const visited = new Set<string>();
    const stack = [start];
    while (stack.length > 0) {
      const cur = stack.pop()!;
      if (visited.has(cur)) continue;
      visited.add(cur);
      for (const nxt of adj.get(cur) ?? []) {
        if (!visited.has(nxt)) stack.push(nxt);
      }
    }
    reachable.set(start, visited);
  }
  return reachable;
}

function getAlternativePins(partType: PartType, pinId: string): string[] {
  if (partType === 'arduino-uno' && (pinId === 'GND1' || pinId === 'GND2' || pinId === 'GND_TOP')) {
    return ['GND_TOP', 'GND1', 'GND2'];
  }
  if (partType === 'button' && (pinId === '1A' || pinId === '1B')) {
    return ['1A', '1B'];
  }
  if (partType === 'button' && (pinId === '2A' || pinId === '2B')) {
    return ['2A', '2B'];
  }
  return [pinId];
}

export function checkExperimentWiring(
  parts: CircuitPart[],
  wires: CircuitWire[],
  req: WiringRequirement,
  juniorMode: boolean
): WiringCheckResult {
  const messages: { ok: boolean; text: string }[] = [];
  const missingConnectionIndexes: number[] = [];
  let passed = true;

  // 1. Required part counts
  for (const [partType, minCount] of Object.entries(req.requiredPartCounts)) {
    const count = parts.filter((p) => p.type === partType).length;
    const needed = minCount ?? 1;
    if (count < needed) {
      passed = false;
      messages.push({
        ok: false,
        text: `Add ${needed} ${partType.replace(/-/g, ' ')} part${needed > 1 ? 's' : ''} (found ${count}).`,
      });
    } else {
      messages.push({
        ok: true,
        text: `Has ${count} ${partType.replace(/-/g, ' ')} part${count > 1 ? 's' : ''}.`,
      });
    }
  }

  // 2. Electrical connectivity checks (supports direct OR breadboard wiring)
  const mapDirect = buildConnectivityMap(parts, wires, false);
  const mapViaR = buildConnectivityMap(parts, wires, true);

  req.connections.forEach((conn, connIdx) => {
    const fromParts = parts.filter((p) => p.type === conn.fromType);
    const toParts = parts.filter((p) => p.type === conn.toType);
    const fromPinAlts = getAlternativePins(conn.fromType, conn.fromPin);
    const toPinAlts = getAlternativePins(conn.toType, conn.toPin);
    const graph = conn.allowViaResistor ? mapViaR : mapDirect;

    let found = false;
    for (const fp of fromParts) {
      for (const fPin of fromPinAlts) {
        const reach = graph.get(key(fp.id, fPin));
        if (!reach) continue;
        for (const tp of toParts) {
          for (const tPin of toPinAlts) {
            if (reach.has(key(tp.id, tPin))) {
              found = true;
              break;
            }
          }
          if (found) break;
        }
        if (found) break;
      }
      if (found) break;
    }

    const label = juniorMode ? conn.juniorLabel : conn.label;
    if (found) {
      messages.push({ ok: true, text: label });
    } else {
      passed = false;
      missingConnectionIndexes.push(connIdx);
      messages.push({ ok: false, text: `Missing: ${label}` });
    }
  });

  // 3. Safety & electrical check (no shorts, missing resistor on LED, etc.)
  if (req.mustPassElectricalChecks !== false) {
    const warnings = analyzeCircuit(parts, wires);
    if (warnings.length > 0) {
      passed = false;
      for (const w of warnings) {
        messages.push({
          ok: false,
          text: `${w.severity === 'error' ? 'Error' : 'Check'}: ${w.title}`,
        });
      }
    } else {
      messages.push({
        ok: true,
        text: 'Electrical safety check passed (no shorts or unprotected LEDs).',
      });
    }
  }

  return { passed, messages, missingConnectionIndexes };
}
