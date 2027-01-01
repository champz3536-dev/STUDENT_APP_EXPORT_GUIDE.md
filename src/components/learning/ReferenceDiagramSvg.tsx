import { useMemo } from 'react';
import { CircuitPartGraphic } from '../CircuitPartGraphic';
import { getAbsolutePinPos, getPinDef, PART_DEFINITIONS } from '../../lib/parts';
import type { CircuitPart, CircuitWire } from '../../types/project';

interface ReferenceDiagramSvgProps {
  parts: CircuitPart[];
  wires: CircuitWire[];
  title: string;
  /** Optional wire index to highlight as a wiring hint (does not auto-connect student canvas) */
  highlightWireIndex?: number | null;
  compact?: boolean;
}

function buildSmoothWirePath(x1: number, y1: number, x2: number, y2: number, curveOffset = 0): string {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const absX = Math.abs(dx);
  const absY = Math.abs(dy);
  const bend = Math.max(32, Math.min(92, Math.hypot(absX, absY) * 0.36)) + curveOffset;
  if (absY >= absX) {
    const sy = dy >= 0 ? bend : -bend;
    return `M ${x1} ${y1} C ${x1} ${y1 + sy}, ${x2} ${y2 - sy}, ${x2} ${y2}`;
  }
  const sx = dx >= 0 ? bend : -bend;
  return `M ${x1} ${y1} C ${x1 + sx} ${y1}, ${x2 - sx} ${y2}, ${x2} ${y2}`;
}

function formatPinBadge(part: CircuitPart, pinId: string): string {
  const def = getPinDef(part.type, pinId);
  if (!def) return pinId;
  if (part.type === 'arduino-uno') {
    if (pinId.startsWith('GND')) return 'GND';
    if (pinId.startsWith('D')) return pinId;
    return def.label;
  }
  return def.label;
}

const noop = () => {};

export function ReferenceDiagramSvg({
  parts,
  wires,
  title,
  highlightWireIndex = null,
  compact = false,
}: ReferenceDiagramSvgProps) {
  const layout = useMemo(() => {
    if (parts.length === 0) {
      return { minX: 0, minY: 0, width: 640, height: 340 };
    }
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const p of parts) {
      const def = PART_DEFINITIONS[p.type];
      minX = Math.min(minX, p.x);
      minY = Math.min(minY, p.y);
      maxX = Math.max(maxX, p.x + def.width);
      maxY = Math.max(maxY, p.y + def.height);
    }
    const padX = 56;
    const padTop = 44;
    const padBottom = 46;
    return {
      minX: minX - padX,
      minY: minY - padTop,
      width: Math.max(420, maxX - minX + padX * 2),
      height: Math.max(240, maxY - minY + padTop + padBottom),
    };
  }, [parts]);

  // Compute unique connected pin badges so we never duplicate a badge on shared GND pins
  const connectedPins = useMemo(() => {
    const map = new Map<
      string,
      { x: number; y: number; label: string; side: 'top' | 'bottom' | 'left' | 'right'; color: string; isHinted: boolean }
    >();
    wires.forEach((w, idx) => {
      const isHinted = highlightWireIndex === idx;
      const endpoints: Array<{ partId: string; pinId: string }> = [
        { partId: w.fromPartId, pinId: w.fromPin },
        { partId: w.toPartId, pinId: w.toPin },
      ];
      for (const ep of endpoints) {
        const part = parts.find((p) => p.id === ep.partId);
        if (!part) continue;
        const pos = getAbsolutePinPos(part, ep.pinId);
        const def = getPinDef(part.type, ep.pinId);
        if (!pos || !def) continue;
        const key = `${ep.partId}:${ep.pinId}`;
        const prev = map.get(key);
        if (!prev || isHinted) {
          map.set(key, {
            x: pos.x,
            y: pos.y,
            label: formatPinBadge(part, ep.pinId),
            side: def.side,
            color: isHinted ? '#d97706' : w.color,
            isHinted,
          });
        }
      }
    });
    return Array.from(map.entries());
  }, [parts, wires, highlightWireIndex]);

  return (
    <svg
      viewBox={`${layout.minX} ${layout.minY} ${layout.width} ${layout.height}`}
      className={`w-full rounded-xl border border-slate-200 bg-slate-50 ${compact ? 'max-h-56' : 'min-h-[280px] max-h-[430px]'}`}
      aria-label={`${title} realistic wiring diagram with pin labels`}
      role="img"
    >
      {/* Subtle blueprint dot grid */}
      <defs>
        <pattern id="ref-dot-grid" width="20" height="20" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1" fill="#cbd5e1" opacity="0.6" />
        </pattern>
      </defs>
      <rect
        x={layout.minX}
        y={layout.minY}
        width={layout.width}
        height={layout.height}
        fill="url(#ref-dot-grid)"
      />

      {/* Realistic SVG electronic components */}
      <g className="pointer-events-none">
        {parts.map((part) => (
          <CircuitPartGraphic
            key={part.id}
            part={part}
            isSelected={false}
            hasWarning={false}
            hasError={false}
            activeWirePin={null}
            hoveredPin={null}
            onPartPointerDown={noop}
            onPinClick={noop}
            onPinHover={noop}
          />
        ))}
      </g>

      {/* Curved jumper wires with halo casing */}
      <g className="pointer-events-none">
        {wires.map((w, idx) => {
          const fp = parts.find((p) => p.id === w.fromPartId);
          const tp = parts.find((p) => p.id === w.toPartId);
          if (!fp || !tp) return null;
          const p1 = getAbsolutePinPos(fp, w.fromPin);
          const p2 = getAbsolutePinPos(tp, w.toPin);
          if (!p1 || !p2) return null;
          const curveOffset = (idx % 3) * 14 - 14;
          const d = buildSmoothWirePath(p1.x, p1.y, p2.x, p2.y, curveOffset);
          const isHinted = highlightWireIndex === idx;
          const dimmed = highlightWireIndex !== null && !isHinted;
          return (
            <g key={w.id} opacity={dimmed ? 0.25 : 1}>
              <path d={d} fill="none" stroke="#ffffff" strokeWidth={isHinted ? 9 : 6.5} strokeLinecap="round" />
              {isHinted && (
                <path d={d} fill="none" stroke="#f59e0b" strokeWidth={7} strokeLinecap="round" opacity={0.45} />
              )}
              <path d={d} fill="none" stroke={w.color} strokeWidth={isHinted ? 4.2 : 3} strokeLinecap="round" />
              <circle cx={p1.x} cy={p1.y} r={isHinted ? 5.5 : 4.2} fill={w.color} stroke="#ffffff" strokeWidth={1.6} />
              <circle cx={p2.x} cy={p2.y} r={isHinted ? 5.5 : 4.2} fill={w.color} stroke="#ffffff" strokeWidth={1.6} />
            </g>
          );
        })}
      </g>

      {/* Explicit pin-number callout badges on connected pins */}
      <g className="pointer-events-none">
        {connectedPins.map(([key, pin]) => {
          const badgeW = Math.max(28, pin.label.length * 6.5 + 10);
          const badgeH = 16;
          let bx = pin.x - badgeW / 2;
          let by = pin.y - 24;
          if (pin.side === 'bottom') {
            by = pin.y + 8;
          } else if (pin.side === 'left') {
            bx = pin.x - badgeW - 9;
            by = pin.y - badgeH / 2;
          } else if (pin.side === 'right') {
            bx = pin.x + 9;
            by = pin.y - badgeH / 2;
          }
          return (
            <g key={key}>
              <rect
                x={bx}
                y={by}
                width={badgeW}
                height={badgeH}
                rx={4}
                fill={pin.isHinted ? '#fef3c7' : '#ffffff'}
                stroke={pin.isHinted ? '#d97706' : pin.color}
                strokeWidth={pin.isHinted ? 1.8 : 1.2}
              />
              <text
                x={bx + badgeW / 2}
                y={by + 11.2}
                textAnchor="middle"
                fill={pin.isHinted ? '#92400e' : '#0f172a'}
                fontSize="8.5"
                fontWeight="700"
                fontFamily="JetBrains Mono, monospace"
              >
                {pin.label}
              </text>
            </g>
          );
        })}
      </g>
    </svg>
  );
}
