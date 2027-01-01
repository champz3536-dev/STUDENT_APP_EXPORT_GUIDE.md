import type { CircuitPart, CircuitWire, ElectricalWarning } from '../types/project';
import { BREADBOARD_COLS, getPinDef } from './parts';

function nodeKey(partId: string, pinId: string): string {
  return `${partId}::${pinId}`;
}

function parseNodeKey(key: string): { partId: string; pinId: string } {
  const [partId, pinId] = key.split('::');
  return { partId, pinId };
}

function formatPinLabel(parts: CircuitPart[], partId: string, pinId: string): string {
  const part = parts.find((p) => p.id === partId);
  if (!part) return pinId;
  const def = getPinDef(part.type, pinId);
  return `${part.label} ${def?.label ?? pinId}`;
}

interface GraphEdge {
  to: string;
  wireId?: string;
}

function buildAdjacency(
  parts: CircuitPart[],
  wires: CircuitWire[],
  options: { includeResistors: boolean; includeButtonsClosed: boolean }
): Map<string, GraphEdge[]> {
  const adj = new Map<string, GraphEdge[]>();
  const addEdge = (a: string, b: string, wireId?: string) => {
    if (!adj.has(a)) adj.set(a, []);
    if (!adj.has(b)) adj.set(b, []);
    adj.get(a)!.push({ to: b, wireId });
    adj.get(b)!.push({ to: a, wireId });
  };

  const validPartIds = new Set(parts.map((p) => p.id));
  for (const w of wires) {
    if (!validPartIds.has(w.fromPartId) || !validPartIds.has(w.toPartId)) continue;
    addEdge(nodeKey(w.fromPartId, w.fromPin), nodeKey(w.toPartId, w.toPin), w.id);
  }

  for (const p of parts) {
    if (p.type === 'arduino-uno') {
      addEdge(nodeKey(p.id, 'GND_TOP'), nodeKey(p.id, 'GND1'));
      addEdge(nodeKey(p.id, 'GND1'), nodeKey(p.id, 'GND2'));
    } else if (p.type === 'breadboard') {
      // Horizontal power rails connected end to end
      for (let col = 1; col < BREADBOARD_COLS; col += 1) {
        addEdge(nodeKey(p.id, `TP_${col}`), nodeKey(p.id, `TP_${col + 1}`));
        addEdge(nodeKey(p.id, `TN_${col}`), nodeKey(p.id, `TN_${col + 1}`));
        addEdge(nodeKey(p.id, `BP_${col}`), nodeKey(p.id, `BP_${col + 1}`));
        addEdge(nodeKey(p.id, `BN_${col}`), nodeKey(p.id, `BN_${col + 1}`));
      }
      // Vertical 3-hole terminal strips per column (split across center ravine)
      for (let col = 1; col <= BREADBOARD_COLS; col += 1) {
        addEdge(nodeKey(p.id, `A_${col}`), nodeKey(p.id, `B_${col}`));
        addEdge(nodeKey(p.id, `B_${col}`), nodeKey(p.id, `C_${col}`));
        addEdge(nodeKey(p.id, `F_${col}`), nodeKey(p.id, `G_${col}`));
        addEdge(nodeKey(p.id, `G_${col}`), nodeKey(p.id, `H_${col}`));
      }
    } else if (p.type === 'button') {
      addEdge(nodeKey(p.id, '1A'), nodeKey(p.id, '1B'));
      addEdge(nodeKey(p.id, '2A'), nodeKey(p.id, '2B'));
      if (options.includeButtonsClosed) {
        addEdge(nodeKey(p.id, '1A'), nodeKey(p.id, '2A'));
      }
    } else if (p.type === 'resistor' && options.includeResistors) {
      addEdge(nodeKey(p.id, '1'), nodeKey(p.id, '2'));
    }
  }

  return adj;
}

function bfsReachable(
  adj: Map<string, GraphEdge[]>,
  startNodes: string[]
): {
  visited: Set<string>;
  parentWire: Map<string, string | undefined>;
  parentNode: Map<string, string | null>;
} {
  const visited = new Set<string>();
  const parentWire = new Map<string, string | undefined>();
  const parentNode = new Map<string, string | null>();
  const queue: string[] = [];

  for (const s of startNodes) {
    if (!visited.has(s)) {
      visited.add(s);
      parentNode.set(s, null);
      queue.push(s);
    }
  }

  while (queue.length > 0) {
    const curr = queue.shift()!;
    const edges = adj.get(curr) ?? [];
    for (const edge of edges) {
      if (!visited.has(edge.to)) {
        visited.add(edge.to);
        parentNode.set(edge.to, curr);
        parentWire.set(edge.to, edge.wireId);
        queue.push(edge.to);
      }
    }
  }

  return { visited, parentWire, parentNode };
}

function collectPathWires(
  target: string,
  parentNode: Map<string, string | null>,
  parentWire: Map<string, string | undefined>
): string[] {
  const wires: string[] = [];
  let curr: string | null | undefined = target;
  while (curr) {
    const wid = parentWire.get(curr);
    if (wid) wires.push(wid);
    curr = parentNode.get(curr);
  }
  return Array.from(new Set(wires));
}

export function analyzeCircuit(
  parts: CircuitPart[],
  wires: CircuitWire[]
): ElectricalWarning[] {
  const warnings: ElectricalWarning[] = [];
  const unos = parts.filter((p) => p.type === 'arduino-uno');

  const gndNodes: string[] = [];
  const powerNodes: { key: string; label: string; partId: string; pinId: string }[] = [];

  for (const uno of unos) {
    gndNodes.push(
      nodeKey(uno.id, 'GND_TOP'),
      nodeKey(uno.id, 'GND1'),
      nodeKey(uno.id, 'GND2')
    );
    for (const pPin of ['5V', '3V3', 'VIN'] as const) {
      powerNodes.push({
        key: nodeKey(uno.id, pPin),
        label: `${uno.label} ${pPin === '3V3' ? '3.3V' : pPin}`,
        partId: uno.id,
        pinId: pPin,
      });
    }
  }
  for (const psu of parts.filter((p) => p.type === 'power-supply')) {
    gndNodes.push(nodeKey(psu.id, 'NEG'));
    powerNodes.push({
      key: nodeKey(psu.id, 'POS'),
      label: `${psu.label} +${psu.props?.supplyVolts ?? 5}V`,
      partId: psu.id,
      pinId: 'POS',
    });
  }

  // 1. Direct short circuits (no resistors, buttons open)
  const wireOnlyAdj = buildAdjacency(parts, wires, {
    includeResistors: false,
    includeButtonsClosed: false,
  });

  const gndReachDirect = bfsReachable(wireOnlyAdj, gndNodes);
  for (const pwr of powerNodes) {
    if (gndReachDirect.visited.has(pwr.key)) {
      const pathWires = collectPathWires(
        pwr.key,
        gndReachDirect.parentNode,
        gndReachDirect.parentWire
      );
      if (pathWires.length > 0) {
        const firstWire = wires.find((w) => w.id === pathWires[0]);
        warnings.push({
          id: `short_${pwr.key}`,
          severity: 'error',
          code: 'short-circuit',
          title: `Short circuit: ${pwr.label} to GND`,
          detail: firstWire
            ? `Wire from ${formatPinLabel(parts, firstWire.fromPartId, firstWire.fromPin)} to ${formatPinLabel(parts, firstWire.toPartId, firstWire.toPin)} shorts power straight to ground.`
            : `${pwr.label} is wired directly to GND with no load or resistor.`,
          partIds: [pwr.partId],
          wireIds: pathWires,
          pinTargets: [{ partId: pwr.partId, pinId: pwr.pinId, badge: 'SHORT' }],
        });
      }
    }
  }

  // Shorts between 5V / 3.3V / VIN rails
  for (let i = 0; i < powerNodes.length; i += 1) {
    for (let j = i + 1; j < powerNodes.length; j += 1) {
      const a = powerNodes[i];
      const b = powerNodes[j];
      if (a.partId !== b.partId) continue;
      const reachA = bfsReachable(wireOnlyAdj, [a.key]);
      if (reachA.visited.has(b.key)) {
        const pathWires = collectPathWires(b.key, reachA.parentNode, reachA.parentWire);
        warnings.push({
          id: `short_${a.key}_${b.key}`,
          severity: 'error',
          code: 'short-circuit',
          title: `Short circuit: ${a.label} to ${b.label}`,
          detail: 'Two different voltage rails are wired together directly.',
          partIds: [a.partId],
          wireIds: pathWires,
          pinTargets: [
            { partId: a.partId, pinId: a.pinId, badge: 'SHORT' },
            { partId: b.partId, pinId: b.pinId, badge: 'SHORT' },
          ],
        });
      }
    }
  }

  // Push-button induced short when pressed
  const closedBtnAdj = buildAdjacency(parts, wires, {
    includeResistors: false,
    includeButtonsClosed: true,
  });
  const gndReachClosed = bfsReachable(closedBtnAdj, gndNodes);
  for (const pwr of powerNodes) {
    if (!gndReachDirect.visited.has(pwr.key) && gndReachClosed.visited.has(pwr.key)) {
      const pathWires = collectPathWires(
        pwr.key,
        gndReachClosed.parentNode,
        gndReachClosed.parentWire
      );
      const involvedButtons = parts
        .filter((p) => p.type === 'button')
        .filter((btn) =>
          pathWires.some((wid) => {
            const w = wires.find((item) => item.id === wid);
            return w && (w.fromPartId === btn.id || w.toPartId === btn.id);
          })
        );
      warnings.push({
        id: `btn_short_${pwr.key}`,
        severity: 'error',
        code: 'button-short',
        title: `Short when button pressed (${pwr.label})`,
        detail: `Pressing ${involvedButtons.map((b) => b.label).join(', ') || 'the button'} bridges ${pwr.label} straight to GND. Add a 10 kΩ resistor in series.`,
        partIds: [pwr.partId, ...involvedButtons.map((b) => b.id)],
        wireIds: pathWires,
        pinTargets: [{ partId: pwr.partId, pinId: pwr.pinId, badge: 'BTN SHORT' }],
      });
    }
  }

  const fullAdj = buildAdjacency(parts, wires, {
    includeResistors: true,
    includeButtonsClosed: true,
  });
  const gndReachFull = bfsReachable(fullAdj, gndNodes);

  const isSourcePin = (key: string): { isSource: boolean; label: string; partId: string; pinId: string } => {
    const { partId, pinId } = parseNodeKey(key);
    const p = parts.find((item) => item.id === partId);
    if (!p) return { isSource: false, label: '', partId, pinId };
    if (p.type === 'power-supply' && pinId === 'POS') {
      return { isSource: true, label: `${p.label} +${p.props?.supplyVolts ?? 5}V`, partId, pinId };
    }
    if (p.type === 'battery-9v' && pinId === 'POS') {
      return { isSource: true, label: `${p.label} +9V`, partId, pinId };
    }
    if (p.type !== 'arduino-uno') return { isSource: false, label: '', partId, pinId };
    const def = getPinDef(p.type, pinId);
    if (!def) return { isSource: false, label: '', partId, pinId };
    if (def.kind === 'power' || def.kind === 'digital' || def.kind === 'analog') {
      return { isSource: true, label: `${p.label} ${def.label}`, partId, pinId };
    }
    return { isSource: false, label: '', partId, pinId };
  };

  // 2. Check missing ground globally when active components exist
  const leds = parts.filter((p) => p.type === 'led');
  const buzzers = parts.filter((p) => p.type === 'buzzer');
  const hasActiveParts = leds.length > 0 || buzzers.length > 0;

  if (unos.length > 0 && hasActiveParts) {
    const anyGndWired = wires.some((w) => {
      const fp = parts.find((p) => p.id === w.fromPartId);
      const tp = parts.find((p) => p.id === w.toPartId);
      const fromIsGnd = fp?.type === 'arduino-uno' && getPinDef(fp.type, w.fromPin)?.kind === 'ground';
      const toIsGnd = tp?.type === 'arduino-uno' && getPinDef(tp.type, w.toPin)?.kind === 'ground';
      return fromIsGnd || toIsGnd;
    });

    if (!anyGndWired) {
      warnings.push({
        id: 'missing_gnd_global',
        severity: 'warning',
        code: 'missing-ground',
        title: 'Missing ground (GND) on Arduino',
        detail: `No wire is connected to ${unos[0].label} GND. Connect component (-) pins back to GND to complete the circuit.`,
        partIds: unos.map((u) => u.id),
        wireIds: [],
        pinTargets: [{ partId: unos[0].id, pinId: 'GND_TOP', badge: 'NO GND' }],
      });
    }
  }

  // 3. LED checks: missing resistor, reversed polarity, missing ground
  for (const led of leds) {
    const anodeKey = nodeKey(led.id, 'A');
    const cathodeKey = nodeKey(led.id, 'K');

    const reachAnodeNoRes = bfsReachable(closedBtnAdj, [anodeKey]);
    const reachCathodeNoRes = bfsReachable(closedBtnAdj, [cathodeKey]);
    const reachAnodeFull = bfsReachable(fullAdj, [anodeKey]);
    const reachCathodeFull = bfsReachable(fullAdj, [cathodeKey]);

    const anodeSourcesNoRes = Array.from(reachAnodeNoRes.visited)
      .map((k) => ({ key: k, info: isSourcePin(k) }))
      .filter((x) => x.info.isSource);
    const cathodeSourcesNoRes = Array.from(reachCathodeNoRes.visited)
      .map((k) => ({ key: k, info: isSourcePin(k) }))
      .filter((x) => x.info.isSource);
    const cathodeSourcesFull = Array.from(reachCathodeFull.visited)
      .map((k) => ({ key: k, info: isSourcePin(k) }))
      .filter((x) => x.info.isSource);
    const anodeSourcesFull = Array.from(reachAnodeFull.visited)
      .map((k) => ({ key: k, info: isSourcePin(k) }))
      .filter((x) => x.info.isSource);

    // Check reversed polarity (cathode - wired to signal/power)
    if (cathodeSourcesFull.length > 0 && anodeSourcesFull.length === 0) {
      const src = cathodeSourcesFull[0];
      const badWires = collectPathWires(
        src.key,
        reachCathodeFull.parentNode,
        reachCathodeFull.parentWire
      );
      warnings.push({
        id: `polarity_${led.id}`,
        severity: 'error',
        code: 'reversed-polarity',
        title: `${led.label} (-) wired to ${src.info.label}`,
        detail: `Reversed polarity: ${src.info.label} should connect to ${led.label} A (+) through a resistor, and ${led.label} K (-) should go to GND.`,
        partIds: [led.id, src.info.partId],
        wireIds: badWires,
        pinTargets: [
          { partId: led.id, pinId: 'K', badge: 'WRONG PIN' },
          { partId: src.info.partId, pinId: src.info.pinId, badge: 'CHECK' },
        ],
      });
      continue;
    }

    const cathodeHasDirectGnd = gndNodes.some((g) => reachCathodeNoRes.visited.has(g));
    const directPowerOnly = anodeSourcesNoRes.some(
      (s) => s.info.label.includes('5V') || s.info.label.includes('3.3V')
    );

    if (anodeSourcesNoRes.length > 0 && (cathodeHasDirectGnd || directPowerOnly)) {
      const src = anodeSourcesNoRes[0];
      const involvedWires = collectPathWires(
        src.key,
        reachAnodeNoRes.parentNode,
        reachAnodeNoRes.parentWire
      );
      const gndMatch = gndNodes.find((g) => reachCathodeNoRes.visited.has(g));
      if (gndMatch) {
        involvedWires.push(
          ...collectPathWires(gndMatch, reachCathodeNoRes.parentNode, reachCathodeNoRes.parentWire)
        );
      }
      warnings.push({
        id: `led_no_res_${led.id}`,
        severity: 'warning',
        code: 'led-no-resistor',
        title: `${led.label} missing resistor on ${src.info.label}`,
        detail: `${src.info.label} connects directly to ${led.label} A (+). Add a 220 Ω – 330 Ω resistor in series to protect the LED.`,
        partIds: [led.id, src.info.partId],
        wireIds: Array.from(new Set(involvedWires)),
        pinTargets: [{ partId: led.id, pinId: 'A', badge: 'NO RESISTOR' }],
      });
    } else if (anodeSourcesFull.length > 0 && !gndReachFull.visited.has(cathodeKey)) {
      warnings.push({
        id: `missing_gnd_${led.id}`,
        severity: 'warning',
        code: 'missing-ground',
        title: `${led.label} K (-) is not connected to GND`,
        detail: `${led.label} A (+) is powered by ${anodeSourcesFull[0].info.label}, but its cathode K (-) has no return path to Arduino GND.`,
        partIds: [led.id],
        wireIds: [],
        pinTargets: [{ partId: led.id, pinId: 'K', badge: 'NEED GND' }],
      });
    }
  }

  // 4. Buzzer checks: reversed polarity & missing ground
  for (const bz of buzzers) {
    const posKey = nodeKey(bz.id, 'POS');
    const negKey = nodeKey(bz.id, 'NEG');
    const reachPos = bfsReachable(fullAdj, [posKey]);
    const reachNeg = bfsReachable(fullAdj, [negKey]);

    const posSources = Array.from(reachPos.visited)
      .map((k) => ({ key: k, info: isSourcePin(k) }))
      .filter((x) => x.info.isSource);
    const negSources = Array.from(reachNeg.visited)
      .map((k) => ({ key: k, info: isSourcePin(k) }))
      .filter((x) => x.info.isSource);

    if (negSources.length > 0 && posSources.length === 0) {
      const src = negSources[0];
      const badWires = collectPathWires(src.key, reachNeg.parentNode, reachNeg.parentWire);
      warnings.push({
        id: `polarity_${bz.id}`,
        severity: 'error',
        code: 'reversed-polarity',
        title: `${bz.label} (-) wired to ${src.info.label}`,
        detail: `Reversed polarity: ${src.info.label} should connect to ${bz.label} (+), and ${bz.label} (-) should connect to Arduino GND.`,
        partIds: [bz.id, src.info.partId],
        wireIds: badWires,
        pinTargets: [
          { partId: bz.id, pinId: 'NEG', badge: 'WRONG PIN' },
          { partId: src.info.partId, pinId: src.info.pinId, badge: 'CHECK' },
        ],
      });
      continue;
    }

    if (posSources.length > 0 && !gndReachFull.visited.has(negKey)) {
      warnings.push({
        id: `missing_gnd_${bz.id}`,
        severity: 'warning',
        code: 'missing-ground',
        title: `${bz.label} (-) is not connected to GND`,
        detail: `${bz.label} (+) is wired to ${posSources[0].info.label}, so connect ${bz.label} (-) to an Arduino GND pin.`,
        partIds: [bz.id],
        wireIds: [],
        pinTargets: [{ partId: bz.id, pinId: 'NEG', badge: 'NEED GND' }],
      });
    }
  }

  // 5. RGB LED checks (common cathode GND + resistors on R/G/B)
  for (const rgb of parts.filter((p) => p.type === 'rgb-led')) {
    const gndKey = nodeKey(rgb.id, 'GND');
    const colorPins: ('R' | 'G' | 'B')[] = ['R', 'G', 'B'];
    const anyColorPowered = colorPins.some((cp) => {
      const reach = bfsReachable(fullAdj, [nodeKey(rgb.id, cp)]);
      return Array.from(reach.visited).some((k) => isSourcePin(k).isSource);
    });
    if (anyColorPowered && !gndReachFull.visited.has(gndKey)) {
      warnings.push({
        id: `missing_gnd_${rgb.id}`,
        severity: 'warning',
        code: 'missing-ground',
        title: `${rgb.label} GND is not connected`,
        detail: `Connect the common cathode (GND) pin of ${rgb.label} to an Arduino GND pin.`,
        partIds: [rgb.id],
        wireIds: [],
        pinTargets: [{ partId: rgb.id, pinId: 'GND', badge: 'NEED GND' }],
      });
    }
    for (const cp of colorPins) {
      const reachNoRes = bfsReachable(closedBtnAdj, [nodeKey(rgb.id, cp)]);
      const src = Array.from(reachNoRes.visited)
        .map((k) => ({ key: k, info: isSourcePin(k) }))
        .find((x) => x.info.isSource);
      if (src) {
        warnings.push({
          id: `rgb_no_res_${rgb.id}_${cp}`,
          severity: 'warning',
          code: 'led-no-resistor',
          title: `${rgb.label} ${cp} channel missing resistor`,
          detail: `${src.info.label} connects directly to ${rgb.label} ${cp}. Add a 220 Ω resistor in series.`,
          partIds: [rgb.id, src.info.partId],
          wireIds: collectPathWires(src.key, reachNoRes.parentNode, reachNoRes.parentWire),
          pinTargets: [{ partId: rgb.id, pinId: cp, badge: 'NO RESISTOR' }],
        });
      }
    }
  }

  // 6. Powered modules (sensors, displays, relays, comms): ensure VCC and GND when wired
  const POWERED_MODULE_TYPES = new Set([
    'hcsr04',
    'servo',
    'lcd16x2',
    'oled',
    'relay',
    'ir-sensor',
    'dht22',
    'pir',
    'mq2',
    'soil-moisture',
    'flame-sensor',
    'mpu6050',
    'gsm-sim800l',
    'gps-neo6m',
    'hc05',
    'esp8266',
    'rfid-rc522',
  ]);
  const espDevs = parts.filter((p) => p.type === 'esp32-devkit');
  const bat9vs = parts.filter((p) => p.type === 'battery-9v');
  const extraGndNodes: string[] = [...gndNodes];
  for (const esp of espDevs) {
    extraGndNodes.push(nodeKey(esp.id, 'GND1'), nodeKey(esp.id, 'GND2'));
  }
  for (const bat of bat9vs) {
    extraGndNodes.push(nodeKey(bat.id, 'NEG'));
  }
  const allGndReach = bfsReachable(fullAdj, extraGndNodes);

  for (const mod of parts.filter((p) => POWERED_MODULE_TYPES.has(p.type))) {
    const vccKey = nodeKey(mod.id, 'VCC');
    const gndKey = nodeKey(mod.id, 'GND');
    const anyWire = wires.some((w) => w.fromPartId === mod.id || w.toPartId === mod.id);
    if (!anyWire) continue;

    const reachVcc = bfsReachable(fullAdj, [vccKey]);
    const hasPower = Array.from(reachVcc.visited).some((k) => {
      const { partId, pinId } = parseNodeKey(k);
      const p = parts.find((item) => item.id === partId);
      if (p?.type === 'arduino-uno' && (pinId === '5V' || pinId === '3V3' || pinId === 'VIN')) return true;
      if (p?.type === 'esp32-devkit' && (pinId === '3V3' || pinId === '5V')) return true;
      if (p?.type === 'battery-9v' && pinId === 'POS') return true;
      if (p?.type === 'power-supply' && pinId === 'POS') return true;
      return false;
    });
    const hasGnd = allGndReach.visited.has(gndKey);
    const needs3v3 = mod.type === 'esp8266' || mod.type === 'rfid-rc522';

    if (!hasPower) {
      warnings.push({
        id: `missing_vcc_${mod.id}`,
        severity: 'warning',
        code: 'missing-ground',
        title: `${mod.label} power (${needs3v3 ? '3.3V' : 'VCC'}) is not connected`,
        detail: needs3v3
          ? `Connect ${mod.label} 3.3V to a 3.3V supply pin (avoid 5V to protect the module).`
          : `Connect ${mod.label} VCC/5V to an Arduino or ESP32 power pin.`,
        partIds: [mod.id],
        wireIds: [],
        pinTargets: [{ partId: mod.id, pinId: 'VCC', badge: needs3v3 ? 'NEED 3.3V' : 'NEED VCC' }],
      });
    }
    if (!hasGnd) {
      warnings.push({
        id: `missing_gnd_${mod.id}`,
        severity: 'warning',
        code: 'missing-ground',
        title: `${mod.label} GND is not connected`,
        detail: `Connect ${mod.label} GND to a GND pin on your board or battery.`,
        partIds: [mod.id],
        wireIds: [],
        pinTargets: [{ partId: mod.id, pinId: 'GND', badge: 'NEED GND' }],
      });
    }
  }

  // 7. Capacitor reversed polarity check
  for (const cap of parts.filter((p) => p.type === 'capacitor')) {
    const reachNeg = bfsReachable(fullAdj, [nodeKey(cap.id, 'NEG')]);
    const negSrc = Array.from(reachNeg.visited)
      .map((k) => ({ key: k, info: isSourcePin(k) }))
      .find(
        (x) =>
          x.info.isSource &&
          (x.info.label.includes('5V') ||
            x.info.label.includes('3.3V') ||
            x.info.label.includes('VIN'))
      );
    if (negSrc) {
      warnings.push({
        id: `polarity_${cap.id}`,
        severity: 'error',
        code: 'reversed-polarity',
        title: `${cap.label} (-) wired to ${negSrc.info.label}`,
        detail: `Electrolytic capacitor polarity is reversed. Connect ${cap.label} (+) to power and (-) to GND.`,
        partIds: [cap.id, negSrc.info.partId],
        wireIds: collectPathWires(negSrc.key, reachNeg.parentNode, reachNeg.parentWire),
        pinTargets: [{ partId: cap.id, pinId: 'NEG', badge: 'WRONG PIN' }],
      });
    }
  }

  return warnings;
}
