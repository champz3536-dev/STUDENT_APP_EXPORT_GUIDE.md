import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  Check,
  Code2,
  Pencil,
  Play,
  Save,
  Square,
} from 'lucide-react';
import type { CompileResult } from '../lib/arduinoCompiler';
import { createBoardRuntime, type BoardRuntime, type BoardSnapshot } from '../lib/arduinoEngine';
import {
  BuzzerAudioPlayer,
  computeBoardInputs,
  solveSimVisuals,
} from '../lib/circuitSim';
import { VALIDATION, validateProjectCode } from '../lib/validation';
import type { CircuitPart, CircuitWire, Project } from '../types/project';
import { authedFetch } from '../lib/apiClient';
import { CircuitCanvas } from './CircuitCanvas';
import { CodeEditorPanel, type SimStatus } from './CodeEditorPanel';
import { UserGuide } from './learning/UserGuide';

interface ProjectWorkspaceProps {
  project: Project;
  isAdminPreview?: boolean;
  onBack: () => void;
  onRenameClick: () => void;
  onSaveWorkspace: (
    code: string,
    circuitParts: CircuitPart[],
    circuitWires: CircuitWire[]
  ) => Promise<void>;
}

interface CircuitSnapshot {
  parts: CircuitPart[];
  wires: CircuitWire[];
}

const EMPTY_SNAPSHOT: BoardSnapshot = {
  running: false,
  mode: 'builtin-sim',
  elapsedMs: 0,
  pinModes: {},
  digitalOut: {},
  toneFreq: {},
  servoAngles: {},
  lcdLines: ['', ''],
  oledLines: ['', '', ''],
  shiftByte: 0,
  stepperAngle: 0,
  sdBytes: 0,
  rtcText: '',
  lastTxMs: -10000,
  runtimeError: null,
};

export function ProjectWorkspace({
  project,
  isAdminPreview = false,
  onBack,
  onRenameClick,
  onSaveWorkspace,
}: ProjectWorkspaceProps) {
  const [draftCode, setDraftCode] = useState(project.code);
  const [circuit, setCircuit] = useState<CircuitSnapshot>({
    parts: project.circuitParts,
    wires: project.circuitWires,
  });
  const [past, setPast] = useState<CircuitSnapshot[]>([]);
  const [future, setFuture] = useState<CircuitSnapshot[]>([]);
  const [showCodePanel, setShowCodePanel] = useState(true);

  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Simulation state
  const [simStatus, setSimStatus] = useState<SimStatus>('idle');
  const [compileResult, setCompileResult] = useState<CompileResult | null>(null);
  const [boardSnapshot, setBoardSnapshot] = useState<BoardSnapshot>(EMPTY_SNAPSHOT);
  const [serialOutput, setSerialOutput] = useState('');
  const [isMuted, setIsMuted] = useState(false);
  const [pressedButtonIds, setPressedButtonIds] = useState<Set<string>>(() => new Set());
  const [closedSwitchIds, setClosedSwitchIds] = useState<Set<string>>(() => new Set());

  const runtimeRef = useRef<BoardRuntime | null>(null);
  const audioRef = useRef<BuzzerAudioPlayer | null>(null);
  const latestCircuitRef = useRef(circuit);
  const latestPressedRef = useRef(pressedButtonIds);
  const latestSwitchesRef = useRef(closedSwitchIds);

  useEffect(() => {
    latestCircuitRef.current = circuit;
  }, [circuit]);

  useEffect(() => {
    latestPressedRef.current = pressedButtonIds;
  }, [pressedButtonIds]);

  useEffect(() => {
    latestSwitchesRef.current = closedSwitchIds;
  }, [closedSwitchIds]);

  // Create audio player once and clean up simulation on unmount
  useEffect(() => {
    audioRef.current = new BuzzerAudioPlayer();
    return () => {
      runtimeRef.current?.dispose();
      runtimeRef.current = null;
      audioRef.current?.dispose();
      audioRef.current = null;
    };
  }, []);

  useEffect(() => {
    audioRef.current?.setMuted(isMuted);
  }, [isMuted]);

  const pushInputsToRuntime = useCallback((snap: BoardSnapshot) => {
    const rt = runtimeRef.current;
    if (!rt) return;
    const {
      digitalInputs,
      analogInputs,
      pulseUs,
      dhtTempC,
      dhtHumidity,
      i2cAddresses,
    } = computeBoardInputs(
      latestCircuitRef.current.parts,
      latestCircuitRef.current.wires,
      snap,
      latestPressedRef.current,
      latestSwitchesRef.current
    );
    for (const [pin, high] of Object.entries(digitalInputs)) {
      rt.setDigitalInput(Number(pin), high);
    }
    for (const [ch, val] of Object.entries(analogInputs)) {
      rt.setAnalogInput(Number(ch), val);
    }
    for (const [pin, us] of Object.entries(pulseUs)) {
      rt.setPulseUs(Number(pin), us);
    }
    if (dhtTempC !== undefined && dhtHumidity !== undefined) {
      rt.setDhtValues?.(dhtTempC, dhtHumidity);
    }
    if (i2cAddresses) {
      rt.setI2cDevices?.(i2cAddresses);
    }
  }, []);

  // Re-feed electrical inputs immediately when circuit, button press, switch, sensors, or pinModes change
  const pinModesKey = JSON.stringify(boardSnapshot.pinModes);
  useEffect(() => {
    if (boardSnapshot.running) {
      pushInputsToRuntime(boardSnapshot);
    }
  }, [circuit, pressedButtonIds, closedSwitchIds, boardSnapshot.running, pinModesKey, pushInputsToRuntime]);

  const simVisuals = useMemo(
    () =>
      solveSimVisuals(
        circuit.parts,
        circuit.wires,
        boardSnapshot,
        pressedButtonIds,
        closedSwitchIds
      ),
    [circuit.parts, circuit.wires, boardSnapshot, pressedButtonIds, closedSwitchIds]
  );

  // Sync gentle buzzer audio tone
  useEffect(() => {
    audioRef.current?.update(boardSnapshot.running ? simVisuals.activeAudioFreq : 0);
  }, [boardSnapshot.running, simVisuals.activeAudioFreq]);

  const requestCompile = useCallback(async (sourceCode: string): Promise<CompileResult> => {
    const res = await authedFetch('/api/compile', {
      method: 'POST',
      body: JSON.stringify({ code: sourceCode, board: 'arduino-uno' }),
    });
    if (!res.ok) {
      const payload = (await res.json().catch(() => ({}))) as { error?: string };
      return {
        ok: false,
        mode: 'builtin-sim',
        board: 'arduino-uno',
        programBytes: 0,
        maxBytes: 32256,
        ramBytes: 0,
        maxRamBytes: 2048,
        diagnostics: [
          {
            severity: 'error',
            line: 1,
            column: 1,
            message: payload.error ?? `Compile request failed (HTTP ${res.status}).`,
          },
        ],
        compiledAt: new Date().toISOString(),
      };
    }
    return (await res.json()) as CompileResult;
  }, []);

  const handleStop = useCallback(() => {
    runtimeRef.current?.stop();
    audioRef.current?.stop();
    setSimStatus('stopped');
    setPressedButtonIds(new Set());
    setBoardSnapshot((prev) => ({
      ...prev,
      running: false,
      digitalOut: {},
      toneFreq: {},
      servoAngles: {},
      lcdLines: ['', ''],
      oledLines: ['', '', ''],
      shiftByte: 0,
      stepperAngle: 0,
      sdBytes: 0,
      rtcText: '',
    }));
  }, []);

  const handleCompileOnly = useCallback(async () => {
    setShowCodePanel(true);
    setSimStatus('compiling');
    const result = await requestCompile(draftCode);
    setCompileResult(result);
    setSimStatus(result.ok ? 'stopped' : 'error');
  }, [draftCode, requestCompile]);

  const handleRun = useCallback(async () => {
    setShowCodePanel(true);
    runtimeRef.current?.dispose();
    runtimeRef.current = null;
    audioRef.current?.stop();

    setSimStatus('compiling');
    setSerialOutput('');
    setBoardSnapshot(EMPTY_SNAPSHOT);

    const result = await requestCompile(draftCode);
    setCompileResult(result);

    if (!result.ok) {
      setSimStatus('error');
      return;
    }

    const rt = createBoardRuntime(result, {
      onSnapshot: (snap) => {
        setBoardSnapshot(snap);
        if (snap.running) {
          pushInputsToRuntime(snap);
        }
        if (snap.runtimeError) {
          setSimStatus('error');
        } else if (!snap.running) {
          audioRef.current?.stop();
          setSimStatus('stopped');
        }
      },
      onSerialText: (chunk) => {
        setSerialOutput((prev) => {
          const next = prev + chunk;
          return next.length > 16000 ? next.slice(next.length - 16000) : next;
        });
      },
    });

    if (!rt) {
      setSimStatus('error');
      return;
    }

    runtimeRef.current = rt;
    setSimStatus('running');
    rt.start();
  }, [draftCode, pushInputsToRuntime, requestCompile]);

  const handleReset = useCallback(() => {
    setSerialOutput('');
    if (runtimeRef.current) {
      runtimeRef.current.reset();
      pushInputsToRuntime(EMPTY_SNAPSHOT);
    } else {
      setBoardSnapshot(EMPTY_SNAPSHOT);
      setSimStatus('idle');
    }
  }, [pushInputsToRuntime]);

  const handleSendSerial = useCallback((text: string) => {
    runtimeRef.current?.sendSerialInput(text);
  }, []);

  const handleButtonPressChange = useCallback((partId: string, pressed: boolean) => {
    setPressedButtonIds((prev) => {
      const next = new Set(prev);
      if (pressed) next.add(partId);
      else next.delete(partId);
      return next;
    });
  }, []);

  const handleToggleButtonLatch = useCallback((partId: string) => {
    setPressedButtonIds((prev) => {
      const next = new Set(prev);
      if (next.has(partId)) next.delete(partId);
      else next.add(partId);
      return next;
    });
  }, []);

  const handleToggleSwitch = useCallback((partId: string) => {
    setClosedSwitchIds((prev) => {
      const next = new Set(prev);
      if (next.has(partId)) next.delete(partId);
      else next.add(partId);
      return next;
    });
  }, []);

  const handleKeypadPress = useCallback((partId: string, key: string) => {
    setCircuit((prev) => ({
      ...prev,
      parts: prev.parts.map((p) =>
        p.id === partId ? { ...p, props: { ...p.props, pressedKey: key } } : p
      ),
    }));
    runtimeRef.current?.setKeypadKey?.(key);
    window.setTimeout(() => {
      setCircuit((prev) => ({
        ...prev,
        parts: prev.parts.map((p) =>
          p.id === partId && p.props?.pressedKey === key
            ? { ...p, props: { ...p.props, pressedKey: '' } }
            : p
        ),
      }));
    }, 280);
  }, []);

  const [showGuide, setShowGuide] = useState(false);

  const normalizeForCompare = (
    code: string,
    parts: CircuitPart[],
    wires: CircuitWire[]
  ) =>
    JSON.stringify({
      code,
      parts: parts.map((p) => ({
        id: p.id,
        type: p.type,
        x: Math.round(p.x),
        y: Math.round(p.y),
        rotation: Math.round(p.rotation ?? 0),
        label: p.label,
        ledColor: p.props?.ledColor ?? null,
        resistanceOhms: p.props?.resistanceOhms ?? null,
        capacitanceUf: p.props?.capacitanceUf ?? null,
        distanceCm: p.props?.distanceCm ?? null,
        potPercent: p.props?.potPercent ?? null,
        servoAngle: p.props?.servoAngle ?? null,
        tempC: p.props?.tempC ?? null,
        humidityPct: p.props?.humidityPct ?? null,
        gasPpm: p.props?.gasPpm ?? null,
        moisturePct: p.props?.moisturePct ?? null,
        detected: p.props?.detected ?? null,
        supplyVolts: p.props?.supplyVolts ?? null,
        supplyOn: p.props?.supplyOn ?? null,
      })),
      wires: wires.map((w) => ({
        id: w.id,
        fromPartId: w.fromPartId,
        fromPin: w.fromPin,
        toPartId: w.toPartId,
        toPin: w.toPin,
        color: w.color,
      })),
    });

  const savedSerialized = useMemo(
    () => normalizeForCompare(project.code, project.circuitParts, project.circuitWires),
    [project.code, project.circuitParts, project.circuitWires]
  );

  const draftSerialized = useMemo(
    () => normalizeForCompare(draftCode, circuit.parts, circuit.wires),
    [draftCode, circuit.parts, circuit.wires]
  );

  const isDirty = draftSerialized !== savedSerialized;

  const handleCircuitChange = (nextParts: CircuitPart[], nextWires: CircuitWire[]) => {
    setPast((prev) => [...prev.slice(-29), circuit]);
    setFuture([]);
    setCircuit({ parts: nextParts, wires: nextWires });
  };

  const handleUndo = () => {
    setPast((prev) => {
      if (prev.length === 0) return prev;
      const previous = prev[prev.length - 1];
      setFuture((f) => [circuit, ...f.slice(0, 29)]);
      setCircuit(previous);
      return prev.slice(0, -1);
    });
  };

  const handleRedo = () => {
    setFuture((prev) => {
      if (prev.length === 0) return prev;
      const next = prev[0];
      setPast((p) => [...p.slice(-29), circuit]);
      setCircuit(next);
      return prev.slice(1);
    });
  };

  const handleSave = async () => {
    if (isAdminPreview) return;
    const err = validateProjectCode(draftCode);
    if (err) {
      setSaveError(err);
      return;
    }
    if (circuit.parts.length > VALIDATION.MAX_CIRCUIT_PARTS) {
      setSaveError(`Maximum of ${VALIDATION.MAX_CIRCUIT_PARTS} parts per project.`);
      return;
    }
    if (circuit.wires.length > VALIDATION.MAX_CIRCUIT_WIRES) {
      setSaveError(`Maximum of ${VALIDATION.MAX_CIRCUIT_WIRES} wires per project.`);
      return;
    }

    setSaveError(null);
    setSaveMessage(null);
    setIsSaving(true);
    try {
      await onSaveWorkspace(draftCode, circuit.parts, circuit.wires);
      setSaveMessage('Saved');
      window.setTimeout(() => setSaveMessage(null), 2500);
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : 'Failed to save changes.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="h-screen bg-slate-50 text-slate-900 flex flex-col overflow-hidden">
      {/* Workspace Header */}
      <header className="shrink-0 z-20 bg-white border-b border-slate-200">
        <div className="px-5 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              Projects
            </button>
            <span className="text-slate-300" aria-hidden="true">/</span>
            {isAdminPreview ? (
              <h1 className="font-display text-base font-semibold text-slate-900 truncate max-w-[200px] sm:max-w-sm">
                {project.name}
              </h1>
            ) : (
              <button
                type="button"
                onClick={onRenameClick}
                title="Rename project"
                className="group inline-flex items-center gap-2 min-w-0 text-left"
              >
                <h1 className="font-display text-base font-semibold text-slate-900 truncate max-w-[200px] sm:max-w-sm">
                  {project.name}
                </h1>
                <Pencil className="w-3.5 h-3.5 text-slate-400 group-hover:text-sky-700 shrink-0 transition-colors" />
              </button>
            )}
            <span className="hidden xl:inline text-xs text-slate-500 whitespace-nowrap tabular-nums">
              {circuit.parts.length} {circuit.parts.length === 1 ? 'part' : 'parts'} · {circuit.wires.length} {circuit.wires.length === 1 ? 'wire' : 'wires'}
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {isAdminPreview ? (
              <span className="px-2.5 py-1 rounded bg-amber-100 border border-amber-300 text-[11px] font-bold uppercase tracking-wider text-amber-950 whitespace-nowrap">
                Admin Preview · Read-only
              </span>
            ) : (
              <span className="hidden md:inline text-xs text-slate-500 whitespace-nowrap">
                {saveError ? (
                  <span className="text-red-700">Save failed</span>
                ) : isSaving ? (
                  'Saving...'
                ) : isDirty ? (
                  <span className="text-amber-700 font-medium">Unsaved changes</span>
                ) : saveMessage ? (
                  <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                    <Check className="w-3.5 h-3.5" />
                    Saved
                  </span>
                ) : (
                  'All saved'
                )}
              </span>
            )}

            {simStatus === 'running' ? (
              <button
                type="button"
                onClick={handleStop}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Square className="w-3 h-3 fill-current" />
                Stop
              </button>
            ) : (
              <button
                type="button"
                onClick={handleRun}
                disabled={simStatus === 'compiling'}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 disabled:bg-slate-300 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Play className="w-3 h-3 fill-current" />
                Run
              </button>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <BookOpen className="w-3.5 h-3.5" />
              Guide
            </button>

            <button
              type="button"
              onClick={() => setShowCodePanel((prev) => !prev)}
              aria-pressed={showCodePanel}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                showCodePanel
                  ? 'border-slate-900 bg-slate-900 text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Code2 className="w-3.5 h-3.5" />
              Code
            </button>

            {!isAdminPreview && (
              <button
                type="button"
                onClick={handleSave}
                disabled={isSaving || !isDirty}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 text-sm font-medium text-white bg-sky-700 hover:bg-sky-800 disabled:bg-slate-200 disabled:text-slate-500 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Save className="w-4 h-4" />
                {isSaving ? 'Saving...' : 'Save'}
              </button>
            )}
          </div>
        </div>
      </header>

      {saveError && (
        <div
          role="alert"
          className="shrink-0 px-5 py-2 bg-red-50 border-b border-red-200 text-xs text-red-800 flex items-center gap-2"
        >
          <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
          <span>{saveError}</span>
        </div>
      )}

      {/* Main Split: Circuit Canvas + Code & Simulation Drawer */}
      <main className="flex-1 flex min-h-0 overflow-hidden">
        <CircuitCanvas
          parts={circuit.parts}
          wires={circuit.wires}
          canUndo={past.length > 0}
          canRedo={future.length > 0}
          onUndo={handleUndo}
          onRedo={handleRedo}
          onChange={handleCircuitChange}
          simVisuals={simVisuals}
          pressedButtonIds={pressedButtonIds}
          closedSwitchIds={closedSwitchIds}
          onButtonPressChange={handleButtonPressChange}
          onToggleButtonLatch={handleToggleButtonLatch}
          onToggleSwitch={handleToggleSwitch}
          onKeypadPress={handleKeypadPress}
        />

        {showCodePanel && (
          <CodeEditorPanel
            code={draftCode}
            onChangeCode={setDraftCode}
            simStatus={simStatus}
            elapsedMs={boardSnapshot.elapsedMs}
            compileResult={compileResult}
            serialOutput={serialOutput}
            runtimeError={boardSnapshot.runtimeError}
            isMuted={isMuted}
            onToggleMute={() => setIsMuted((m) => !m)}
            onCompile={handleCompileOnly}
            onRun={handleRun}
            onStop={handleStop}
            onReset={handleReset}
            onClearSerial={() => setSerialOutput('')}
            onSendSerial={handleSendSerial}
          />
        )}
      </main>
      {showGuide && <UserGuide mode="standard" onClose={() => setShowGuide(false)} />}
    </div>
  );
}
