import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type DragEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Cpu,
  Maximize2,
  Minus,
  PanelLeft,
  Plus,
  Redo2,
  Search,
  Trash2,
  Undo2,
  X,
  XCircle,
} from 'lucide-react';
import { analyzeCircuit } from '../lib/circuitCheck';
import {
  CAPACITOR_VALUES,
  createPartInstance,
  getAbsolutePinPos,
  getPinDef,
  LED_COLORS,
  PART_CATEGORIES,
  PART_DEFINITIONS,
  PART_LIST,
  RESISTOR_VALUES,
  WIRE_COLORS,
} from '../lib/parts';
import type {
  CircuitPart,
  CircuitWire,
  ElectricalWarning,
  LedColor,
  PartType,
} from '../types/project';
import type { SimVisualState } from '../lib/circuitSim';
import { CircuitPartGraphic } from './CircuitPartGraphic';

interface CircuitCanvasProps {
  parts: CircuitPart[];
  wires: CircuitWire[];
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onChange: (nextParts: CircuitPart[], nextWires: CircuitWire[]) => void;
  simVisuals?: SimVisualState | null;
  pressedButtonIds?: Set<string>;
  closedSwitchIds?: Set<string>;
  onButtonPressChange?: (partId: string, pressed: boolean) => void;
  onToggleButtonLatch?: (partId: string) => void;
  onToggleSwitch?: (partId: string) => void;
  onKeypadPress?: (partId: string, key: string) => void;
  defaultShowChecks?: boolean;
  defaultShowPalette?: boolean;
}

function buildWirePath(x1: number, y1: number, x2: number, y2: number): string {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const absX = Math.abs(dx);
  const absY = Math.abs(dy);
  const bend = Math.max(28, Math.min(84, Math.hypot(absX, absY) * 0.35));
  if (absY > absX) {
    return `M ${x1} ${y1} C ${x1} ${y1 + (dy >= 0 ? bend : -bend)}, ${x2} ${y2 - (dy >= 0 ? bend : -bend)}, ${x2} ${y2}`;
  }
  return `M ${x1} ${y1} C ${x1 + (dx >= 0 ? bend : -bend)} ${y1}, ${x2 - (dx >= 0 ? bend : -bend)} ${y2}, ${x2} ${y2}`;
}

function describePin(parts: CircuitPart[], partId: string, pinId: string): string {
  const part = parts.find((p) => p.id === partId);
  if (!part) return pinId;
  const def = getPinDef(part.type, pinId);
  return `${part.label} · ${def?.label ?? pinId}`;
}

export function CircuitCanvas({
  parts,
  wires,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onChange,
  simVisuals,
  pressedButtonIds,
  closedSwitchIds,
  onButtonPressChange,
  onToggleButtonLatch,
  onToggleSwitch,
  onKeypadPress,
  defaultShowChecks = true,
  defaultShowPalette = true,
}: CircuitCanvasProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [zoom, setZoom] = useState(1);
  const [selectedPartId, setSelectedPartId] = useState<string | null>(null);
  const [selectedWireId, setSelectedWireId] = useState<string | null>(null);
  const [hoveredWireId, setHoveredWireId] = useState<string | null>(null);
  const [wireColor, setWireColor] = useState<string>(WIRE_COLORS[0].value);
  const [activeWirePin, setActiveWirePin] = useState<{ partId: string; pinId: string } | null>(null);
  const [hoveredPin, setHoveredPin] = useState<{ partId: string; pinId: string } | null>(null);
  const [pointerSvgPos, setPointerSvgPos] = useState<{ x: number; y: number } | null>(null);
  const [showChecks, setShowChecks] = useState(defaultShowChecks);
  const [showPalette, setShowPalette] = useState(defaultShowPalette);
  const [focusedWarningId, setFocusedWarningId] = useState<string | null>(null);
  const [partSearch, setPartSearch] = useState('');
  const prevWarningCountRef = useRef(0);

  useEffect(() => {
    setShowPalette(defaultShowPalette);
  }, [defaultShowPalette]);

  // Dragging state (only commits & captures after moving > 3px so clicks always select cleanly)
  const dragRef = useRef<{
    partId: string;
    pointerId: number;
    startClientX: number;
    startClientY: number;
    offsetX: number;
    offsetY: number;
    startParts: CircuitPart[];
    moved: boolean;
  } | null>(null);
  const [dragPreviewParts, setDragPreviewParts] = useState<CircuitPart[] | null>(null);

  const displayParts = dragPreviewParts ?? parts;

  const warnings = useMemo(
    () => analyzeCircuit(displayParts, wires),
    [displayParts, wires]
  );

  // Auto-open checks panel whenever a new issue appears
  useEffect(() => {
    if (warnings.length > prevWarningCountRef.current) {
      setShowChecks(true);
    }
    prevWarningCountRef.current = warnings.length;
  }, [warnings.length]);

  const errorCount = warnings.filter((w) => w.severity === 'error').length;
  const warningCount = warnings.filter((w) => w.severity === 'warning').length;

  const focusedWarning: ElectricalWarning | undefined = warnings.find(
    (w) => w.id === focusedWarningId
  );
  const activeWarnings = focusedWarning ? [focusedWarning] : warnings;

  const warnedPartIds = useMemo(() => {
    const s = new Set<string>();
    activeWarnings
      .filter((w) => w.severity === 'warning')
      .forEach((w) => w.partIds.forEach((id) => s.add(id)));
    return s;
  }, [activeWarnings]);

  const erroredPartIds = useMemo(() => {
    const s = new Set<string>();
    activeWarnings
      .filter((w) => w.severity === 'error')
      .forEach((w) => w.partIds.forEach((id) => s.add(id)));
    return s;
  }, [activeWarnings]);

  const flaggedWireIds = useMemo(() => {
    const s = new Set<string>();
    activeWarnings.forEach((w) => w.wireIds.forEach((id) => s.add(id)));
    return s;
  }, [activeWarnings]);

  // Deduplicated pin-level issue badges drawn directly on offending pins
  const pinCallouts = useMemo(() => {
    const map = new Map<
      string,
      { partId: string; pinId: string; badge: string; severity: 'error' | 'warning' }
    >();
    for (const w of activeWarnings) {
      for (const target of w.pinTargets) {
        const key = `${target.partId}::${target.pinId}`;
        const prev = map.get(key);
        if (!prev || (prev.severity === 'warning' && w.severity === 'error')) {
          map.set(key, {
            partId: target.partId,
            pinId: target.pinId,
            badge: target.badge,
            severity: w.severity,
          });
        }
      }
    }
    return Array.from(map.values());
  }, [activeWarnings]);

  const selectedPart = displayParts.find((p) => p.id === selectedPartId) ?? null;
  const selectedWire = wires.find((w) => w.id === selectedWireId) ?? null;

  // Dynamic canvas bounds so parts placed far right/bottom are never clipped
  const canvasSize = useMemo(() => {
    let maxX = 960;
    let maxY = 580;
    for (const p of displayParts) {
      const def = PART_DEFINITIONS[p.type];
      maxX = Math.max(maxX, p.x + def.width + 160);
      maxY = Math.max(maxY, p.y + def.height + 160);
    }
    return { width: maxX, height: maxY };
  }, [displayParts]);

  const clientToSvg = (clientX: number, clientY: number): { x: number; y: number } => {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const rect = svg.getBoundingClientRect();
    return {
      x: (clientX - rect.left) / zoom,
      y: (clientY - rect.top) / zoom,
    };
  };

  // Delete, Escape, Undo/Redo keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inInput =
        target &&
        (target.tagName === 'TEXTAREA' ||
          target.tagName === 'INPUT' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);
      if (inInput) return;

      if (e.key === 'Escape') {
        setActiveWirePin(null);
        setSelectedPartId(null);
        setSelectedWireId(null);
        setFocusedWarningId(null);
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selectedPartId) {
          e.preventDefault();
          const nextParts = parts.filter((p) => p.id !== selectedPartId);
          const nextWires = wires.filter(
            (w) => w.fromPartId !== selectedPartId && w.toPartId !== selectedPartId
          );
          onChange(nextParts, nextWires);
          setSelectedPartId(null);
        } else if (selectedWireId) {
          e.preventDefault();
          onChange(
            parts,
            wires.filter((w) => w.id !== selectedWireId)
          );
          setSelectedWireId(null);
        }
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) {
          if (canRedo) onRedo();
        } else if (canUndo) {
          onUndo();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedPartId, selectedWireId, parts, wires, onChange, canUndo, canRedo, onUndo, onRedo]);

  const handleAddPart = (type: PartType, x?: number, y?: number) => {
    const def = PART_DEFINITIONS[type];
    const existingCount = parts.filter((p) => p.type === type).length;
    const offset = (existingCount % 5) * 28;
    const defaultX =
      type === 'arduino-uno'
        ? 80
        : type === 'breadboard'
          ? 410
          : 220 + offset;
    const defaultY =
      type === 'arduino-uno'
        ? 180
        : type === 'breadboard'
          ? 170
          : 70 + offset;

    const targetX = x !== undefined ? x - def.width / 2 : defaultX;
    const targetY = y !== undefined ? y - def.height / 2 : defaultY;
    const next = createPartInstance(type, targetX, targetY, parts);
    onChange([...parts, next], wires);
    setSelectedPartId(next.id);
    setSelectedWireId(null);
    setActiveWirePin(null);
  };

  const handlePaletteDragStart = (e: DragEvent<HTMLButtonElement>, type: PartType) => {
    e.dataTransfer.setData('application/electrolab-part', type);
    e.dataTransfer.effectAllowed = 'copy';
  };

  const handleCanvasDragOver = (e: DragEvent<SVGSVGElement>) => {
    if (e.dataTransfer.types.includes('application/electrolab-part')) {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'copy';
    }
  };

  const handleCanvasDrop = (e: DragEvent<SVGSVGElement>) => {
    e.preventDefault();
    const type = e.dataTransfer.getData('application/electrolab-part') as PartType;
    if (!type || !PART_DEFINITIONS[type]) return;
    const pos = clientToSvg(e.clientX, e.clientY);
    handleAddPart(type, pos.x, pos.y);
  };

  const handlePartPointerDown = (
    e: ReactPointerEvent<SVGGElement>,
    part: CircuitPart
  ) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    const pos = clientToSvg(e.clientX, e.clientY);
    setSelectedPartId(part.id);
    setSelectedWireId(null);
    setActiveWirePin(null);
    dragRef.current = {
      partId: part.id,
      pointerId: e.pointerId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      offsetX: pos.x - part.x,
      offsetY: pos.y - part.y,
      startParts: parts,
      moved: false,
    };
  };

  const handleSvgPointerMove = (e: ReactPointerEvent<SVGSVGElement>) => {
    const pos = clientToSvg(e.clientX, e.clientY);
    setPointerSvgPos(pos);

    const drag = dragRef.current;
    if (!drag) return;
    const dist = Math.hypot(
      e.clientX - drag.startClientX,
      e.clientY - drag.startClientY
    );
    if (!drag.moved && dist < 4) return;

    if (!drag.moved) {
      drag.moved = true;
      svgRef.current?.setPointerCapture?.(drag.pointerId);
    }

    const snapX = Math.max(10, Math.round((pos.x - drag.offsetX) / 10) * 10);
    const snapY = Math.max(10, Math.round((pos.y - drag.offsetY) / 10) * 10);
    const updated = drag.startParts.map((p) =>
      p.id === drag.partId ? { ...p, x: snapX, y: snapY } : p
    );
    setDragPreviewParts(updated);
  };

  const handleSvgPointerUp = () => {
    const drag = dragRef.current;
    if (!drag) return;
    dragRef.current = null;
    if (drag.moved && svgRef.current?.hasPointerCapture?.(drag.pointerId)) {
      svgRef.current.releasePointerCapture(drag.pointerId);
    }
    if (drag.moved && dragPreviewParts) {
      const movedPart = dragPreviewParts.find((p) => p.id === drag.partId);
      const origPart = drag.startParts.find((p) => p.id === drag.partId);
      if (movedPart && origPart && (movedPart.x !== origPart.x || movedPart.y !== origPart.y)) {
        onChange(dragPreviewParts, wires);
      }
    }
    setDragPreviewParts(null);
  };

  const handlePinClick = (partId: string, pinId: string) => {
    if (!activeWirePin) {
      setActiveWirePin({ partId, pinId });
      setSelectedPartId(null);
      setSelectedWireId(null);
      return;
    }

    if (activeWirePin.partId === partId && activeWirePin.pinId === pinId) {
      setActiveWirePin(null);
      return;
    }

    const duplicate = wires.some(
      (w) =>
        (w.fromPartId === activeWirePin.partId &&
          w.fromPin === activeWirePin.pinId &&
          w.toPartId === partId &&
          w.toPin === pinId) ||
        (w.fromPartId === partId &&
          w.fromPin === pinId &&
          w.toPartId === activeWirePin.partId &&
          w.toPin === activeWirePin.pinId)
    );

    if (!duplicate) {
      const newWire: CircuitWire = {
        id: `wire_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
        fromPartId: activeWirePin.partId,
        fromPin: activeWirePin.pinId,
        toPartId: partId,
        toPin: pinId,
        color: wireColor,
      };
      onChange(parts, [...wires, newWire]);
      setSelectedWireId(newWire.id);
    }
    setActiveWirePin(null);
  };

  const handleDeletePartById = (partId: string) => {
    onChange(
      parts.filter((p) => p.id !== partId),
      wires.filter((w) => w.fromPartId !== partId && w.toPartId !== partId)
    );
    if (selectedPartId === partId) setSelectedPartId(null);
  };

  const handleDeleteSelected = () => {
    if (selectedPartId) {
      handleDeletePartById(selectedPartId);
    } else if (selectedWireId) {
      onChange(
        parts,
        wires.filter((w) => w.id !== selectedWireId)
      );
      setSelectedWireId(null);
    }
  };

  const handleUpdateLedColor = (color: LedColor) => {
    if (!selectedPart || selectedPart.type !== 'led') return;
    onChange(
      parts.map((p) =>
        p.id === selectedPart.id ? { ...p, props: { ...p.props, ledColor: color } } : p
      ),
      wires
    );
  };

  const handleUpdateResistorOhms = (ohms: number) => {
    if (!selectedPart || selectedPart.type !== 'resistor') return;
    onChange(
      parts.map((p) =>
        p.id === selectedPart.id
          ? { ...p, props: { ...p.props, resistanceOhms: ohms } }
          : p
      ),
      wires
    );
  };

  const handleUpdatePartPropById = (
    partId: string,
    patch: Partial<NonNullable<CircuitPart['props']>>
  ) => {
    onChange(
      parts.map((p) =>
        p.id === partId ? { ...p, props: { ...p.props, ...patch } } : p
      ),
      wires
    );
  };

  const handleUpdatePartProp = (patch: Partial<NonNullable<CircuitPart['props']>>) => {
    if (!selectedPart) return;
    handleUpdatePartPropById(selectedPart.id, patch);
  };

  const handleUpdateWireColor = (color: string) => {
    setWireColor(color);
    if (selectedWireId) {
      onChange(
        parts,
        wires.map((w) => (w.id === selectedWireId ? { ...w, color } : w))
      );
    }
  };

  const handleFitView = () => {
    setZoom(1);
    const scroller = scrollRef.current;
    if (!scroller) return;
    if (displayParts.length === 0) {
      scroller.scrollTo({ left: 0, top: 0, behavior: 'smooth' });
      return;
    }
    const minX = Math.min(...displayParts.map((p) => p.x));
    const minY = Math.min(...displayParts.map((p) => p.y));
    scroller.scrollTo({
      left: Math.max(0, minX - 40),
      top: Math.max(0, minY - 40),
      behavior: 'smooth',
    });
  };

  const handleFocusWarning = (w: ElectricalWarning) => {
    const nextId = focusedWarningId === w.id ? null : w.id;
    setFocusedWarningId(nextId);
    if (nextId && w.partIds.length > 0 && scrollRef.current) {
      const part = displayParts.find((p) => p.id === w.partIds[0]);
      if (part) {
        const def = PART_DEFINITIONS[part.type];
        scrollRef.current.scrollTo({
          left: Math.max(0, (part.x + def.width / 2) * zoom - scrollRef.current.clientWidth / 2),
          top: Math.max(0, (part.y + def.height / 2) * zoom - scrollRef.current.clientHeight / 2),
          behavior: 'smooth',
        });
      }
    }
  };

  const activeStartPos = useMemo(() => {
    if (!activeWirePin) return null;
    const part = displayParts.find((p) => p.id === activeWirePin.partId);
    if (!part) return null;
    return getAbsolutePinPos(part, activeWirePin.pinId);
  }, [activeWirePin, displayParts]);

  const checkBadgeText =
    errorCount > 0
      ? `${errorCount} ${errorCount === 1 ? 'error' : 'errors'}${warningCount > 0 ? `, ${warningCount} warn` : ''}`
      : warningCount > 0
        ? `${warningCount} ${warningCount === 1 ? 'warning' : 'warnings'}`
        : 'No issues';

  const hoveredWire = hoveredWireId
    ? wires.find((w) => w.id === hoveredWireId) ?? null
    : null;

  return (
    <div className="flex flex-1 min-h-0 overflow-hidden bg-slate-50">
      {/* Left Collapsible Components Sidebar */}
      {showPalette && (
        <aside
          aria-label="Circuit components panel"
          className="w-60 shrink-0 bg-white border-r border-slate-200 flex flex-col overflow-hidden"
        >
          <div className="px-3.5 py-3 border-b border-slate-200 space-y-2 shrink-0">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <h2 className="text-xs font-semibold text-slate-900">Components</h2>
                <span className="text-[11px] text-slate-500 tabular-nums">{PART_LIST.length}</span>
              </div>
              <button
                type="button"
                onClick={() => setShowPalette(false)}
                aria-label="Close components panel"
                title="Hide components panel"
                className="p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-md"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={partSearch}
                onChange={(e) => setPartSearch(e.target.value)}
                placeholder="Search components..."
                aria-label="Search components"
                className="w-full pl-8 pr-2.5 py-1.5 text-xs text-slate-900 bg-slate-50 border border-slate-200 rounded-md focus:bg-white focus:outline-none focus:border-sky-700"
              />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-2.5 space-y-4">
            {PART_CATEGORIES.map((category) => {
              const q = partSearch.trim().toLowerCase();
              const items = PART_LIST.filter(
                (def) =>
                  def.category === category &&
                  (!q ||
                    def.name.toLowerCase().includes(q) ||
                    def.shortDesc.toLowerCase().includes(q) ||
                    category.toLowerCase().includes(q))
              );
              if (items.length === 0) return null;
              return (
                <div key={category}>
                  <h3 className="px-1 mb-1.5 text-[11px] font-medium text-slate-500">
                    {category}
                  </h3>
                  <div className="space-y-1.5">
                    {items.map((def) => (
                      <button
                        key={def.type}
                        type="button"
                        draggable
                        onDragStart={(e) => handlePaletteDragStart(e, def.type)}
                        onClick={() => handleAddPart(def.type)}
                        className="w-full text-left px-2.5 py-2 rounded-lg border border-slate-200 bg-white hover:border-sky-600 hover:bg-sky-50/40 transition-colors group"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-slate-900 group-hover:text-sky-800 truncate">
                            {def.name}
                          </span>
                          <Plus className="w-3.5 h-3.5 text-slate-400 group-hover:text-sky-700 shrink-0" />
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5 leading-snug truncate">
                          {def.shortDesc}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="p-3 border-t border-slate-200 shrink-0">
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Drag or click to add. Click any pin to draw a wire.
            </p>
          </div>
        </aside>
      )}

      {/* Main Canvas Area */}
      <div className="flex-1 flex flex-col min-w-0 relative">
        {/* Canvas Toolbar */}
        <div className="h-11 bg-white border-b border-slate-200 px-3 flex items-center justify-between gap-3 overflow-x-auto">
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setShowPalette((v) => !v)}
              aria-pressed={showPalette}
              title={showPalette ? 'Hide Components sidebar' : 'Open Components sidebar to search and add parts'}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-md border transition-colors whitespace-nowrap ${
                showPalette
                  ? 'bg-sky-50 border-sky-200 text-sky-800'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <PanelLeft className="w-3.5 h-3.5" />
              Components
            </button>

            <span className="h-4 w-px bg-slate-200" aria-hidden="true" />

            <div className="flex items-center gap-1" role="group" aria-label="Wire color">
              <span className="text-[11px] text-slate-500 mr-1">Wire</span>
              {WIRE_COLORS.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  title={c.label}
                  aria-label={`${c.label} wire color`}
                  aria-pressed={wireColor === c.value}
                  onClick={() => handleUpdateWireColor(c.value)}
                  className={`w-4.5 h-4.5 rounded-full transition-transform ${
                    wireColor === c.value
                      ? 'ring-2 ring-offset-1 ring-slate-900 scale-105'
                      : 'border border-slate-300'
                  }`}
                  style={{ backgroundColor: c.value }}
                />
              ))}
            </div>

            <span className="h-4 w-px bg-slate-200" aria-hidden="true" />

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={onUndo}
                disabled={!canUndo}
                title="Undo (Ctrl+Z)"
                aria-label="Undo"
                className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 disabled:opacity-35 rounded-md transition-colors"
              >
                <Undo2 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={onRedo}
                disabled={!canRedo}
                title="Redo (Ctrl+Shift+Z)"
                aria-label="Redo"
                className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 disabled:opacity-35 rounded-md transition-colors"
              >
                <Redo2 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={handleDeleteSelected}
                disabled={!selectedPartId && !selectedWireId}
                title="Delete selected (Del)"
                aria-label="Delete selected"
                className="p-1.5 text-slate-600 hover:text-red-700 hover:bg-red-50 disabled:opacity-35 rounded-md transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <div className="flex items-center gap-1 text-xs text-slate-600 tabular-nums">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.6, Number((z - 0.1).toFixed(1))))}
                aria-label="Zoom out"
                className="p-1 hover:bg-slate-100 rounded"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="w-10 text-center">{Math.round(zoom * 100)}%</span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(1.6, Number((z + 0.1).toFixed(1))))}
                aria-label="Zoom in"
                className="p-1 hover:bg-slate-100 rounded"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={handleFitView}
                title="Center on parts"
                aria-label="Center on parts"
                className="p-1 hover:bg-slate-100 rounded text-slate-500 hover:text-slate-900"
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </button>
            </div>

            <span className="h-4 w-px bg-slate-200" aria-hidden="true" />

            <button
              type="button"
              onClick={() => setShowChecks((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                errorCount > 0
                  ? 'text-red-700 bg-red-50 hover:bg-red-100'
                  : warningCount > 0
                    ? 'text-amber-800 bg-amber-50 hover:bg-amber-100'
                    : 'text-emerald-700 bg-emerald-50 hover:bg-emerald-100'
              }`}
            >
              {errorCount > 0 ? (
                <XCircle className="w-3.5 h-3.5" />
              ) : warningCount > 0 ? (
                <AlertTriangle className="w-3.5 h-3.5" />
              ) : (
                <CheckCircle2 className="w-3.5 h-3.5" />
              )}
              {checkBadgeText}
            </button>
          </div>
        </div>

        {/* SVG Workbench Surface */}
        <div
          ref={scrollRef}
          className="flex-1 overflow-auto relative workbench-grid"
        >
          <svg
            ref={svgRef}
            className="block"
            style={{
              width: `${Math.round(canvasSize.width * zoom)}px`,
              height: `${Math.round(canvasSize.height * zoom)}px`,
            }}
            onDragOver={handleCanvasDragOver}
            onDrop={handleCanvasDrop}
            onPointerMove={handleSvgPointerMove}
            onPointerUp={handleSvgPointerUp}
            onClick={(e) => {
              if (e.target !== svgRef.current) return;
              setSelectedPartId(null);
              setSelectedWireId(null);
              setActiveWirePin(null);
              setFocusedWarningId(null);
            }}
          >
            <g transform={`scale(${zoom})`}>
              {/* LAYER 1: Parts (underneath wires so pin connections are ALWAYS visible!) */}
              {displayParts.map((part) => (
                <CircuitPartGraphic
                  key={part.id}
                  part={part}
                  isSelected={selectedPartId === part.id}
                  hasWarning={warnedPartIds.has(part.id)}
                  hasError={erroredPartIds.has(part.id)}
                  activeWirePin={activeWirePin}
                  hoveredPin={hoveredPin}
                  onPartPointerDown={handlePartPointerDown}
                  onPinClick={handlePinClick}
                  onPinHover={setHoveredPin}
                  ledBrightness={simVisuals?.ledBrightness[part.id] ?? 0}
                  rgbLevel={simVisuals?.rgbLevels[part.id]}
                  buzzerFreq={simVisuals?.buzzerFreq[part.id] ?? 0}
                  motorActive={simVisuals?.motorActive[part.id] ?? false}
                  relayActive={simVisuals?.relayActive[part.id] ?? false}
                  unoLed13={simVisuals?.unoLed13[part.id] ?? 0}
                  unoTxActive={simVisuals?.unoTxActive[part.id] ?? false}
                  servoAngleOverride={simVisuals?.servoAngles[part.id]}
                  lcdLines={simVisuals?.lcdLines[part.id]}
                  isPressed={pressedButtonIds?.has(part.id) ?? false}
                  isSwitchClosed={closedSwitchIds?.has(part.id) ?? false}
                  onButtonPressChange={onButtonPressChange}
                  onToggleSwitch={onToggleSwitch}
                  multimeterVolts={simVisuals?.multimeterVolts[part.id]}
                  scopeReading={simVisuals?.scopeReadings[part.id]}
                  onToggleSupply={(id) => {
                    const target = parts.find((p) => p.id === id);
                    handleUpdatePartPropById(id, {
                      supplyOn: !(target?.props?.supplyOn !== false),
                    });
                  }}
                  onDirectPropChange={handleUpdatePartPropById}
                  sevenSegMask={simVisuals?.sevenSegMasks[part.id]}
                  shiftBits={simVisuals?.shiftBits[part.id]}
                  stepperAngle={simVisuals?.stepperAngles[part.id]}
                  driverState={simVisuals?.driverStates[part.id]}
                  rtcText={simVisuals?.rtcTexts[part.id]}
                  sdBytes={simVisuals?.sdBytes[part.id]}
                  oledLines={simVisuals?.oledLines[part.id]}
                  onKeypadPress={onKeypadPress}
                />
              ))}

              {/* LAYER 2: Wires rendered ON TOP of parts with crisp white halo and endpoint caps */}
              {wires.map((wire) => {
                const fromPart = displayParts.find((p) => p.id === wire.fromPartId);
                const toPart = displayParts.find((p) => p.id === wire.toPartId);
                if (!fromPart || !toPart) return null;
                const p1 = getAbsolutePinPos(fromPart, wire.fromPin);
                const p2 = getAbsolutePinPos(toPart, wire.toPin);
                if (!p1 || !p2) return null;
                const d = buildWirePath(p1.x, p1.y, p2.x, p2.y);
                const isSelected = selectedWireId === wire.id;
                const isHovered = hoveredWireId === wire.id;
                const isFlagged = flaggedWireIds.has(wire.id);

                return (
                  <g
                    key={wire.id}
                    className="cursor-pointer"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedWireId(wire.id);
                      setSelectedPartId(null);
                      setActiveWirePin(null);
                    }}
                    onPointerEnter={() => setHoveredWireId(wire.id)}
                    onPointerLeave={() => setHoveredWireId(null)}
                  >
                    {/* Wide transparent click hitbox */}
                    <path d={d} fill="none" stroke="transparent" strokeWidth={12} />
                    {/* White contrast casing so wires remain readable over PCB/breadboard */}
                    <path
                      d={d}
                      fill="none"
                      stroke={
                        isSelected
                          ? '#bae6fd'
                          : isFlagged
                            ? '#fecaca'
                            : '#ffffff'
                      }
                      strokeWidth={isSelected || isFlagged || isHovered ? 7 : 5}
                      strokeLinecap="round"
                      opacity={0.9}
                    />
                    {/* Actual wire color */}
                    <path
                      d={d}
                      fill="none"
                      stroke={wire.color}
                      strokeWidth={isSelected || isHovered ? 3.2 : 2.75}
                      strokeLinecap="round"
                    />
                    {/* Visible pin plug-in caps at both ends */}
                    <circle
                      cx={p1.x}
                      cy={p1.y}
                      r={4.2}
                      fill={wire.color}
                      stroke="#ffffff"
                      strokeWidth={1.6}
                    />
                    <circle
                      cx={p2.x}
                      cy={p2.y}
                      r={4.2}
                      fill={wire.color}
                      stroke="#ffffff"
                      strokeWidth={1.6}
                    />
                  </g>
                );
              })}

              {/* LAYER 3: Pin-level warning / error callouts showing exact problem locations */}
              {pinCallouts.map((c) => {
                const part = displayParts.find((p) => p.id === c.partId);
                if (!part) return null;
                const pos = getAbsolutePinPos(part, c.pinId);
                if (!pos) return null;
                const isErr = c.severity === 'error';
                const color = isErr ? '#dc2626' : '#d97706';
                const bg = isErr ? '#fef2f2' : '#fffbeb';
                const badgeWidth = Math.max(54, c.badge.length * 6.5 + 14);
                const def = getPinDef(part.type, c.pinId);
                const placeBelow = def?.side === 'bottom';
                const badgeY = placeBelow ? pos.y + 12 : pos.y - 28;

                return (
                  <g key={`${c.partId}_${c.pinId}`} pointerEvents="none">
                    <circle
                      cx={pos.x}
                      cy={pos.y}
                      r={8.5}
                      fill="none"
                      stroke={color}
                      strokeWidth={2}
                      strokeDasharray="3 2"
                    />
                    <rect
                      x={pos.x - badgeWidth / 2}
                      y={badgeY}
                      width={badgeWidth}
                      height={16}
                      rx={4}
                      fill={bg}
                      stroke={color}
                      strokeWidth={1.2}
                    />
                    <text
                      x={pos.x}
                      y={badgeY + 11}
                      textAnchor="middle"
                      fill={color}
                      fontSize={8.5}
                      fontWeight={700}
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {c.badge}
                    </text>
                  </g>
                );
              })}

              {/* LAYER 4: Inline floating delete button right next to selected component */}
              {selectedPart && (
                <g
                  transform={`translate(${selectedPart.x + PART_DEFINITIONS[selectedPart.type].width + 12}, ${selectedPart.y - 6})`}
                  className="cursor-pointer"
                  role="button"
                  aria-label={`Delete ${selectedPart.label}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeletePartById(selectedPart.id);
                  }}
                >
                  <circle cx={0} cy={0} r={11} fill="#dc2626" stroke="#ffffff" strokeWidth={2} />
                  <path
                    d="M -3.5 -3.5 L 3.5 3.5 M 3.5 -3.5 L -3.5 3.5"
                    stroke="#ffffff"
                    strokeWidth={2}
                    strokeLinecap="round"
                  />
                </g>
              )}

              {/* LAYER 5: Active Wire Preview */}
              {activeStartPos && pointerSvgPos && (
                <g pointerEvents="none">
                  <path
                    d={buildWirePath(
                      activeStartPos.x,
                      activeStartPos.y,
                      pointerSvgPos.x,
                      pointerSvgPos.y
                    )}
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth={5}
                    strokeDasharray="6 4"
                    strokeLinecap="round"
                    opacity={0.75}
                  />
                  <path
                    d={buildWirePath(
                      activeStartPos.x,
                      activeStartPos.y,
                      pointerSvgPos.x,
                      pointerSvgPos.y
                    )}
                    fill="none"
                    stroke={wireColor}
                    strokeWidth={2.5}
                    strokeDasharray="6 4"
                    strokeLinecap="round"
                  />
                </g>
              )}
            </g>
          </svg>

          {/* Empty Canvas Prompt */}
          {displayParts.length === 0 && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-6">
              <div className="pointer-events-auto max-w-sm w-full bg-white border border-slate-200 rounded-xl p-6 text-center shadow-xs">
                <div className="w-10 h-10 rounded-lg bg-slate-100 text-sky-700 flex items-center justify-center mx-auto mb-3">
                  <Cpu className="w-5 h-5" />
                </div>
                <h3 className="font-display text-base font-semibold text-slate-900">
                  Start your circuit
                </h3>
                <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                  Add an Arduino Uno, breadboard, and parts from the left panel, then click pins to wire them together.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2 mt-5">
                  <button
                    type="button"
                    onClick={() => handleAddPart('arduino-uno')}
                    className="px-4 py-2 text-xs font-medium text-white bg-sky-700 hover:bg-sky-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    Add Arduino Uno
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Active Wiring Hint */}
          {activeWirePin && (
            <div className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-xs px-3 py-1.5 rounded-lg shadow-sm whitespace-nowrap">
              From {describePin(displayParts, activeWirePin.partId, activeWirePin.pinId)} · Click target pin (Esc cancels)
            </div>
          )}

          {/* Hovered Wire Endpoint Tooltip */}
          {!activeWirePin && hoveredWire && (
            <div className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-xs px-3 py-1.5 rounded-lg shadow-sm whitespace-nowrap tabular-nums">
              {describePin(displayParts, hoveredWire.fromPartId, hoveredWire.fromPin)} →{' '}
              {describePin(displayParts, hoveredWire.toPartId, hoveredWire.toPin)}
            </div>
          )}

          {/* Electrical Checks Drawer */}
          {showChecks && (
            <div className="fixed md:absolute bottom-3 right-3 w-80 max-w-[calc(100%-1.5rem)] bg-white border border-slate-200 rounded-xl shadow-md overflow-hidden z-10">
              <div className="px-3.5 py-2.5 border-b border-slate-200 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-900">
                  Electrical checks ({warnings.length})
                </span>
                <button
                  type="button"
                  onClick={() => setShowChecks(false)}
                  aria-label="Hide electrical checks"
                  className="p-0.5 text-slate-400 hover:text-slate-700 rounded"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="max-h-52 overflow-y-auto divide-y divide-slate-100">
                {warnings.length === 0 ? (
                  <div className="p-3.5 flex items-start gap-2.5 text-xs text-slate-600">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>
                      No missing grounds, reversed polarity, unprotected LEDs, or short circuits detected.
                    </span>
                  </div>
                ) : (
                  warnings.map((w) => (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => handleFocusWarning(w)}
                      className={`w-full text-left p-3 flex items-start gap-2.5 hover:bg-slate-50 transition-colors ${
                        focusedWarningId === w.id ? 'bg-sky-50/70' : ''
                      }`}
                    >
                      {w.severity === 'error' ? (
                        <XCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                      ) : (
                        <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      )}
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-slate-900">
                          {w.severity === 'error' ? 'Error: ' : 'Warning: '}
                          {w.title}
                        </p>
                        <p className="text-[11px] text-slate-600 mt-0.5 leading-snug">
                          {w.detail}
                        </p>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Always-accessible Live Sensors Strip when sensors are on the canvas */}
        {displayParts.some(
          (p) =>
            p.type === 'hcsr04' ||
            p.type === 'potentiometer' ||
            p.type === 'ldr' ||
            p.type === 'dht22' ||
            p.type === 'ir-sensor' ||
            p.type === 'pir' ||
            p.type === 'flame-sensor'
        ) && (
          <div className="h-10 bg-slate-50/90 border-t border-slate-200 px-4 flex items-center gap-5 text-xs overflow-x-auto">
            <span className="text-[11px] font-semibold text-slate-500 whitespace-nowrap shrink-0">
              Live sensors
            </span>
            {displayParts
              .filter((p) => p.type === 'hcsr04')
              .map((us) => (
                <label key={us.id} className="flex items-center gap-2 whitespace-nowrap shrink-0">
                  <span className="font-semibold text-slate-800">{us.label}</span>
                  <span className="text-slate-500">Dist</span>
                  <input
                    type="range"
                    min={2}
                    max={400}
                    value={us.props?.distanceCm ?? 100}
                    onChange={(e) =>
                      handleUpdatePartPropById(us.id, { distanceCm: Number(e.target.value) })
                    }
                    aria-label={`${us.label} distance in cm`}
                    className="w-28 accent-sky-700"
                  />
                  <span
                    className={`font-mono tabular-nums w-14 font-semibold ${
                      (us.props?.distanceCm ?? 100) < 25
                        ? 'text-red-600'
                        : (us.props?.distanceCm ?? 100) < 60
                          ? 'text-amber-700'
                          : 'text-slate-900'
                    }`}
                  >
                    {us.props?.distanceCm ?? 100} cm
                  </span>
                </label>
              ))}
            {displayParts
              .filter((p) => p.type === 'potentiometer')
              .map((pot) => (
                <label key={pot.id} className="flex items-center gap-2 whitespace-nowrap shrink-0">
                  <span className="font-semibold text-slate-800">{pot.label}</span>
                  <span className="text-slate-500">Dial</span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={pot.props?.potPercent ?? 50}
                    onChange={(e) =>
                      handleUpdatePartPropById(pot.id, { potPercent: Number(e.target.value) })
                    }
                    aria-label={`${pot.label} dial percent`}
                    className="w-24 accent-sky-700"
                  />
                  <span className="font-mono tabular-nums w-10 text-slate-900">
                    {pot.props?.potPercent ?? 50}%
                  </span>
                </label>
              ))}
            {displayParts
              .filter((p) => p.type === 'ldr')
              .map((ldr) => (
                <label key={ldr.id} className="flex items-center gap-2 whitespace-nowrap shrink-0">
                  <span className="font-semibold text-slate-800">{ldr.label}</span>
                  <span className="text-slate-500">Light</span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={ldr.props?.lightPct ?? 50}
                    onChange={(e) =>
                      handleUpdatePartPropById(ldr.id, { lightPct: Number(e.target.value) })
                    }
                    aria-label={`${ldr.label} light percent`}
                    className="w-24 accent-amber-500"
                  />
                  <span className="font-mono tabular-nums w-10 text-slate-900">
                    {ldr.props?.lightPct ?? 50}%
                  </span>
                </label>
              ))}
            {displayParts
              .filter((p) => p.type === 'dht22')
              .map((dht) => (
                <label key={dht.id} className="flex items-center gap-2 whitespace-nowrap shrink-0">
                  <span className="font-semibold text-slate-800">{dht.label}</span>
                  <span className="text-slate-500">Temp</span>
                  <input
                    type="range"
                    min={-10}
                    max={60}
                    value={dht.props?.tempC ?? 24}
                    onChange={(e) =>
                      handleUpdatePartPropById(dht.id, { tempC: Number(e.target.value) })
                    }
                    aria-label={`${dht.label} temperature in Celsius`}
                    className="w-20 accent-sky-700"
                  />
                  <span className="font-mono tabular-nums w-10 text-slate-900">
                    {dht.props?.tempC ?? 24}°C
                  </span>
                </label>
              ))}
            {displayParts
              .filter(
                (p) =>
                  p.type === 'ir-sensor' || p.type === 'pir' || p.type === 'flame-sensor'
              )
              .map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() =>
                    handleUpdatePartPropById(s.id, { detected: !s.props?.detected })
                  }
                  className={`px-2 py-0.5 rounded border text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                    s.props?.detected
                      ? 'border-emerald-700 bg-emerald-700 text-white'
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {s.label}: {s.props?.detected ? 'Triggered' : 'Clear'}
                </button>
              ))}
          </div>
        )}

        {/* Context Inspector Strip */}
        {(selectedPart || selectedWire) && (
          <div className="h-11 bg-white border-t border-slate-200 px-4 flex items-center justify-between gap-4 text-xs">
            <div className="flex items-center gap-4 min-w-0 overflow-x-auto">
              {selectedPart && (
                <>
                  <span className="font-semibold text-slate-900 whitespace-nowrap">
                    {selectedPart.label} · {PART_DEFINITIONS[selectedPart.type].name}
                  </span>

                  {selectedPart.type === 'button' && onToggleButtonLatch && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onPointerDown={() => onButtonPressChange?.(selectedPart.id, true)}
                        onPointerUp={() => onButtonPressChange?.(selectedPart.id, false)}
                        onPointerLeave={() => {
                          if (pressedButtonIds?.has(selectedPart.id)) {
                            onButtonPressChange?.(selectedPart.id, false);
                          }
                        }}
                        className={`px-2.5 py-1 rounded border text-[11px] font-medium transition-colors whitespace-nowrap ${
                          pressedButtonIds?.has(selectedPart.id)
                            ? 'border-red-700 bg-red-600 text-white'
                            : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {pressedButtonIds?.has(selectedPart.id) ? 'Pressed' : 'Hold to Press'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleButtonLatch(selectedPart.id)}
                        className="px-2 py-1 rounded border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 text-[11px] font-medium whitespace-nowrap"
                      >
                        Toggle Latch
                      </button>
                    </div>
                  )}

                  {selectedPart.type === 'slide-switch' && onToggleSwitch && (
                    <button
                      type="button"
                      onClick={() => onToggleSwitch(selectedPart.id)}
                      className={`px-2.5 py-1 rounded border text-[11px] font-medium transition-colors whitespace-nowrap ${
                        closedSwitchIds?.has(selectedPart.id)
                          ? 'border-sky-700 bg-sky-700 text-white'
                          : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {closedSwitchIds?.has(selectedPart.id) ? 'Position 2 (COM → 2)' : 'Position 1 (COM → 1)'}
                    </button>
                  )}

                  {selectedPart.type === 'led' && (
                    <div className="flex items-center gap-1.5">
                      <span className="text-slate-500">Color</span>
                      {LED_COLORS.map((c) => (
                        <button
                          key={c.value}
                          type="button"
                          onClick={() => handleUpdateLedColor(c.value)}
                          aria-label={`${c.label} LED`}
                          className={`px-2 py-0.5 rounded border text-[11px] font-medium transition-colors whitespace-nowrap ${
                            (selectedPart.props?.ledColor ?? 'red') === c.value
                              ? 'border-slate-900 bg-slate-900 text-white'
                              : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          {c.label}
                        </button>
                      ))}
                    </div>
                  )}

                  {selectedPart.type === 'resistor' && (
                    <div className="flex items-center gap-1.5">
                      <span className="text-slate-500">Value</span>
                      {RESISTOR_VALUES.map((r) => (
                        <button
                          key={r.ohms}
                          type="button"
                          onClick={() => handleUpdateResistorOhms(r.ohms)}
                          className={`px-2 py-0.5 rounded border text-[11px] font-medium tabular-nums transition-colors whitespace-nowrap ${
                            (selectedPart.props?.resistanceOhms ?? 220) === r.ohms
                              ? 'border-slate-900 bg-slate-900 text-white'
                              : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          {r.label}
                        </button>
                      ))}
                    </div>
                  )}

                  {selectedPart.type === 'capacitor' && (
                    <div className="flex items-center gap-1.5">
                      <span className="text-slate-500">Value</span>
                      {CAPACITOR_VALUES.map((cap) => (
                        <button
                          key={cap.uf}
                          type="button"
                          onClick={() => handleUpdatePartProp({ capacitanceUf: cap.uf })}
                          className={`px-2 py-0.5 rounded border text-[11px] font-medium tabular-nums transition-colors whitespace-nowrap ${
                            (selectedPart.props?.capacitanceUf ?? 100) === cap.uf
                              ? 'border-slate-900 bg-slate-900 text-white'
                              : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          {cap.label}
                        </button>
                      ))}
                    </div>
                  )}

                  {selectedPart.type === 'hcsr04' && (
                    <label className="flex items-center gap-2 whitespace-nowrap">
                      <span className="text-slate-500">Distance</span>
                      <input
                        type="range"
                        min={2}
                        max={400}
                        value={selectedPart.props?.distanceCm ?? 100}
                        onChange={(e) =>
                          handleUpdatePartProp({ distanceCm: Number(e.target.value) })
                        }
                        className="w-28 accent-sky-700"
                      />
                      <span className="font-mono tabular-nums text-slate-900 w-14">
                        {selectedPart.props?.distanceCm ?? 100} cm
                      </span>
                    </label>
                  )}

                  {selectedPart.type === 'potentiometer' && (
                    <label className="flex items-center gap-2 whitespace-nowrap">
                      <span className="text-slate-500">Dial</span>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={selectedPart.props?.potPercent ?? 50}
                        onChange={(e) =>
                          handleUpdatePartProp({ potPercent: Number(e.target.value) })
                        }
                        className="w-28 accent-sky-700"
                      />
                      <span className="font-mono tabular-nums text-slate-900 w-10">
                        {selectedPart.props?.potPercent ?? 50}%
                      </span>
                    </label>
                  )}

                  {selectedPart.type === 'ldr' && (
                    <label className="flex items-center gap-2 whitespace-nowrap">
                      <span className="text-slate-500">Light</span>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={selectedPart.props?.lightPct ?? 50}
                        onChange={(e) =>
                          handleUpdatePartProp({ lightPct: Number(e.target.value) })
                        }
                        className="w-28 accent-amber-500"
                      />
                      <span className="font-mono tabular-nums text-slate-900 w-10">
                        {selectedPart.props?.lightPct ?? 50}%
                      </span>
                    </label>
                  )}

                  {selectedPart.type === 'power-supply' && (
                    <div className="flex items-center gap-2 whitespace-nowrap">
                      <span className="text-slate-500">Voltage</span>
                      {[3.3, 5, 9, 12].map((v) => (
                        <button
                          key={v}
                          type="button"
                          onClick={() => handleUpdatePartProp({ supplyVolts: v })}
                          className={`px-2 py-0.5 rounded border text-[11px] font-medium tabular-nums transition-colors whitespace-nowrap ${
                            (selectedPart.props?.supplyVolts ?? 5) === v
                              ? 'border-slate-900 bg-slate-900 text-white'
                              : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          {v}V
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() =>
                          handleUpdatePartProp({
                            supplyOn: !(selectedPart.props?.supplyOn !== false),
                          })
                        }
                        aria-pressed={selectedPart.props?.supplyOn !== false}
                        className={`px-2.5 py-0.5 rounded border text-[11px] font-semibold transition-colors whitespace-nowrap ${
                          selectedPart.props?.supplyOn !== false
                            ? 'border-emerald-700 bg-emerald-700 text-white'
                            : 'border-slate-300 bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {selectedPart.props?.supplyOn !== false ? 'Output ON' : 'Output OFF'}
                      </button>
                    </div>
                  )}

                  {selectedPart.type === 'multimeter' && (
                    <div className="flex items-center gap-3 whitespace-nowrap">
                      <span className="font-mono font-semibold text-slate-900 tabular-nums">
                        {(simVisuals?.multimeterVolts[selectedPart.id] ?? 0).toFixed(2)} V
                      </span>
                      <span className="text-slate-500">
                        Wire V+ and COM to measure DC volts
                      </span>
                    </div>
                  )}

                  {selectedPart.type === 'logic-probe' && (() => {
                    const rd = simVisuals?.scopeReadings[selectedPart.id];
                    return (
                      <div className="flex items-center gap-3 whitespace-nowrap">
                        <span className="font-mono font-semibold text-slate-900 tabular-nums">
                          {rd
                            ? `${rd.voltage.toFixed(2)} V · ${rd.freqHz > 0 ? `${rd.freqHz} Hz` : `PWM ${Math.round(rd.duty * 100)}%`}`
                            : '0.00 V · DC'}
                        </span>
                        <span className="text-slate-500">
                          Wire CH1 and GND to view waveform
                        </span>
                      </div>
                    );
                  })()}

                  {selectedPart.type === 'servo' && (() => {
                    const drivenAngle = simVisuals?.servoAngles[selectedPart.id];
                    const isDriven = drivenAngle !== undefined;
                    return (
                      <div className="flex items-center gap-2 whitespace-nowrap">
                        <label className="flex items-center gap-2">
                          <span className="text-slate-500">Angle</span>
                          <input
                            type="range"
                            min={0}
                            max={180}
                            disabled={isDriven}
                            value={isDriven ? drivenAngle : (selectedPart.props?.servoAngle ?? 90)}
                            onChange={(e) =>
                              handleUpdatePartProp({ servoAngle: Number(e.target.value) })
                            }
                            className={`w-28 accent-sky-700 ${isDriven ? 'opacity-45 cursor-not-allowed' : ''}`}
                          />
                          <span className="font-mono tabular-nums text-slate-900 w-10">
                            {isDriven ? drivenAngle : (selectedPart.props?.servoAngle ?? 90)}°
                          </span>
                        </label>
                        {isDriven && (
                          <span className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded">
                            Driven by sketch — adjust input sensor/code to move
                          </span>
                        )}
                      </div>
                    );
                  })()}

                  {(selectedPart.type === 'ir-sensor' ||
                    selectedPart.type === 'pir' ||
                    selectedPart.type === 'flame-sensor') && (
                    <button
                      type="button"
                      onClick={() =>
                        handleUpdatePartProp({ detected: !selectedPart.props?.detected })
                      }
                      aria-pressed={Boolean(selectedPart.props?.detected)}
                      className={`px-2.5 py-1 rounded border text-[11px] font-medium transition-colors whitespace-nowrap ${
                        selectedPart.props?.detected
                          ? 'border-emerald-700 bg-emerald-700 text-white'
                          : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {selectedPart.type === 'pir'
                        ? selectedPart.props?.detected
                          ? 'Motion detected'
                          : 'No motion'
                        : selectedPart.type === 'flame-sensor'
                          ? selectedPart.props?.detected
                            ? 'Flame detected'
                            : 'No flame'
                          : selectedPart.props?.detected
                            ? 'Obstacle detected'
                            : 'Clear'}
                    </button>
                  )}

                  {selectedPart.type === 'dht22' && (
                    <div className="flex items-center gap-4 whitespace-nowrap">
                      <label className="flex items-center gap-1.5">
                        <span className="text-slate-500">Temp</span>
                        <input
                          type="range"
                          min={-20}
                          max={60}
                          value={selectedPart.props?.tempC ?? 24}
                          onChange={(e) =>
                            handleUpdatePartProp({ tempC: Number(e.target.value) })
                          }
                          className="w-20 accent-sky-700"
                        />
                        <span className="font-mono tabular-nums text-slate-900 w-9">
                          {selectedPart.props?.tempC ?? 24}°C
                        </span>
                      </label>
                      <label className="flex items-center gap-1.5">
                        <span className="text-slate-500">Hum</span>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          value={selectedPart.props?.humidityPct ?? 55}
                          onChange={(e) =>
                            handleUpdatePartProp({ humidityPct: Number(e.target.value) })
                          }
                          className="w-20 accent-sky-700"
                        />
                        <span className="font-mono tabular-nums text-slate-900 w-8">
                          {selectedPart.props?.humidityPct ?? 55}%
                        </span>
                      </label>
                    </div>
                  )}

                  {selectedPart.type === 'mq2' && (
                    <label className="flex items-center gap-2 whitespace-nowrap">
                      <span className="text-slate-500">Gas</span>
                      <input
                        type="range"
                        min={50}
                        max={1000}
                        step={10}
                        value={selectedPart.props?.gasPpm ?? 120}
                        onChange={(e) =>
                          handleUpdatePartProp({ gasPpm: Number(e.target.value) })
                        }
                        className="w-28 accent-sky-700"
                      />
                      <span className="font-mono tabular-nums text-slate-900 w-16">
                        {selectedPart.props?.gasPpm ?? 120} ppm
                      </span>
                    </label>
                  )}

                  {selectedPart.type === 'soil-moisture' && (
                    <label className="flex items-center gap-2 whitespace-nowrap">
                      <span className="text-slate-500">Moisture</span>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={selectedPart.props?.moisturePct ?? 45}
                        onChange={(e) =>
                          handleUpdatePartProp({ moisturePct: Number(e.target.value) })
                        }
                        className="w-28 accent-sky-700"
                      />
                      <span className="font-mono tabular-nums text-slate-900 w-10">
                        {selectedPart.props?.moisturePct ?? 45}%
                      </span>
                    </label>
                  )}

                  <span className="text-slate-400 tabular-nums whitespace-nowrap hidden sm:inline">
                    ({selectedPart.x}, {selectedPart.y})
                  </span>
                </>
              )}

              {selectedWire && (
                <>
                  <span className="font-semibold text-slate-900 whitespace-nowrap tabular-nums">
                    Wire: {describePin(displayParts, selectedWire.fromPartId, selectedWire.fromPin)} →{' '}
                    {describePin(displayParts, selectedWire.toPartId, selectedWire.toPin)}
                  </span>
                  <div className="flex items-center gap-1">
                    {WIRE_COLORS.map((c) => (
                      <button
                        key={c.value}
                        type="button"
                        onClick={() => handleUpdateWireColor(c.value)}
                        aria-label={`Change wire to ${c.label}`}
                        className={`w-4 h-4 rounded-full ${
                          selectedWire.color === c.value
                            ? 'ring-2 ring-offset-1 ring-slate-900'
                            : 'border border-slate-300'
                        }`}
                        style={{ backgroundColor: c.value }}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={handleDeleteSelected}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-50 rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Delete
            </button>
          </div>
        )}


      </div>
    </div>
  );
}
