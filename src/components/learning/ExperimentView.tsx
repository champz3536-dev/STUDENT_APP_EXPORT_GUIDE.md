import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpenCheck,
  Check,
  CheckCircle2,
  Code2,
  Copy,
  HeartHandshake,
  HelpCircle,
  Lock,
  Play,
  RotateCcw,
  Sparkles,
  Square,
  Volume2,
  VolumeX,
  Wrench,
  XCircle,
} from 'lucide-react';
import { CircuitCanvas } from '../CircuitCanvas';
import { compileArduinoSketch, type CompileDiagnostic } from '../../lib/arduinoCompiler';
import { createBoardRuntime, type BoardRuntime, type BoardSnapshot } from '../../lib/arduinoEngine';
import {
  BuzzerAudioPlayer,
  computeBoardInputs,
  solveSimVisuals,
} from '../../lib/circuitSim';
import { checkExperimentWiring, type WiringCheckResult } from '../../lib/learningChecker';
import type { CircuitPart, CircuitWire } from '../../types/project';
import type {
  CodingBlock,
  FullExperimentLesson,
  LearnerProgress,
  LearningMode,
} from '../../types/learning';
import { authedFetch } from '../../lib/apiClient';
import { BLOCK_INFO, blocksToArduinoCode, JuniorBlocksEditor } from './JuniorBlocksEditor';
import { PartIllustration } from './PartIllustration';
import { ReferenceDiagramSvg } from './ReferenceDiagramSvg';
import { getComponentDefinition } from '../../data/componentDefinitions';

interface ExperimentViewProps {
  lesson: FullExperimentLesson;
  mode: LearningMode;
  progress: LearnerProgress;
  hasNextExperiment: boolean;
  isAdminPreview?: boolean;
  isCapstoneProject?: boolean;
  capstoneCompleted?: boolean;
  onCompleteCapstone?: () => void;
  onBack: () => void;
  onCompleteTask: (taskKey: string, points: number) => void;
  onPassQuiz: (expId: string, scorePct: number, points: number) => void;
  onGoNext: () => void;
}

const STEP_LABELS = [
  '1. Aim',
  '2. Parts',
  '3. Diagram',
  '4. Build It',
  '5. Code',
  '6. Run It',
  '7. Tasks',
  '8. Quiz',
];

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

function getInitialBuildParts(lesson: FullExperimentLesson): CircuitPart[] {
  // Level 1 pre-places parts so beginners focus on wiring.
  // Levels 2-4 (Basic, Intermediate, Advanced) start empty so students drag & drop from Components.
  return lesson.level >= 2 ? [] : lesson.starterParts();
}

export function ExperimentView({
  lesson,
  mode,
  progress,
  hasNextExperiment,
  isAdminPreview = false,
  isCapstoneProject = false,
  capstoneCompleted = false,
  onCompleteCapstone,
  onBack,
  onCompleteTask,
  onPassQuiz,
  onGoNext,
}: ExperimentViewProps) {
  const isJunior = mode === 'junior';
  const [step, setStep] = useState(0);

  // Build It circuit state (Level 1 pre-placed, Level 2-4 empty for drag-and-drop)
  const [parts, setParts] = useState<CircuitPart[]>(() => getInitialBuildParts(lesson));
  const [wires, setWires] = useState<CircuitWire[]>([]);
  const [checkResult, setCheckResult] = useState<WiringCheckResult | null>(null);
  const [wiringPassed, setWiringPassed] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [hintWireIndex, setHintWireIndex] = useState(0);

  // Code / Blocks state (Junior reads block guide first; Standard writes/pastes into blank editor)
  const [juniorInstructionsRead, setJuniorInstructionsRead] = useState(false);
  const [blocks, setBlocks] = useState<CodingBlock[]>(() => lesson.defaultBlocks);
  const [sketchCode, setSketchCode] = useState<string>('');
  const [codeDiagnostics, setCodeDiagnostics] = useState<CompileDiagnostic[]>([]);
  const [codeCheckedOk, setCodeCheckedOk] = useState(false);
  const [codeCheckedOnce, setCodeCheckedOnce] = useState(false);
  const [copiedRef, setCopiedRef] = useState(false);

  // Simulation state (Step 6)
  const [isRunning, setIsRunning] = useState(false);
  const [simCompleted, setSimCompleted] = useState(false);
  const [compileErr, setCompileErr] = useState<string | null>(null);
  const [boardSnapshot, setBoardSnapshot] = useState<BoardSnapshot>(EMPTY_SNAPSHOT);
  const [serialLog, setSerialLog] = useState('');
  const [pressedIds, setPressedIds] = useState<Set<string>>(() => new Set());
  const [closedSwitchIds, setClosedSwitchIds] = useState<Set<string>>(() => new Set());
  const [muted, setMuted] = useState(false);

  // Tasks & Quiz local state
  const [taskChoices, setTaskChoices] = useState<Record<string, number>>({});
  const [taskFeedback, setTaskFeedback] = useState<Record<string, boolean>>({});
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const runtimeRef = useRef<BoardRuntime | null>(null);
  const audioRef = useRef<BuzzerAudioPlayer | null>(null);
  const runIdRef = useRef(0);
  const circuitRef = useRef({ parts, wires });
  const pressedRef = useRef(pressedIds);
  const switchRef = useRef(closedSwitchIds);

  useEffect(() => {
    circuitRef.current = { parts, wires };
  }, [parts, wires]);
  useEffect(() => {
    pressedRef.current = pressedIds;
  }, [pressedIds]);
  useEffect(() => {
    switchRef.current = closedSwitchIds;
  }, [closedSwitchIds]);

  // FULL clean reset when switching to a different experiment
  useEffect(() => {
    runIdRef.current += 1;
    runtimeRef.current?.dispose();
    runtimeRef.current = null;
    audioRef.current?.stop();
    setStep(0);
    setParts(getInitialBuildParts(lesson));
    setWires([]);
    setCheckResult(null);
    setWiringPassed(false);
    setShowHint(false);
    setHintWireIndex(0);
    setJuniorInstructionsRead(false);
    setBlocks(lesson.defaultBlocks);
    setSketchCode('');
    setCodeDiagnostics([]);
    setCodeCheckedOk(false);
    setCodeCheckedOnce(false);
    setCopiedRef(false);
    setIsRunning(false);
    setSimCompleted(false);
    setCompileErr(null);
    setBoardSnapshot(EMPTY_SNAPSHOT);
    setSerialLog('');
    setPressedIds(new Set());
    setClosedSwitchIds(new Set());
    setTaskChoices({});
    setTaskFeedback({});
    setQuizAnswers({});
    setQuizSubmitted(false);
  }, [lesson.id, lesson]);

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
    audioRef.current?.setMuted(muted);
  }, [muted]);

  const activeCode = useMemo(
    () =>
      isJunior
        ? blocksToArduinoCode(blocks, lesson.number, lesson.blockPins)
        : sketchCode,
    [isJunior, blocks, lesson.number, lesson.blockPins, sketchCode]
  );

  const pushInputs = useCallback((snap: BoardSnapshot) => {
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
      circuitRef.current.parts,
      circuitRef.current.wires,
      snap,
      pressedRef.current,
      switchRef.current
    );
    for (const [p, v] of Object.entries(digitalInputs)) rt.setDigitalInput(Number(p), v);
    for (const [ch, v] of Object.entries(analogInputs)) rt.setAnalogInput(Number(ch), v);
    for (const [p, us] of Object.entries(pulseUs)) rt.setPulseUs(Number(p), us);
    if (dhtTempC !== undefined && dhtHumidity !== undefined) {
      rt.setDhtValues?.(dhtTempC, dhtHumidity);
    }
    if (i2cAddresses) {
      rt.setI2cDevices?.(i2cAddresses);
    }
  }, []);

  const handleKeypadPress = useCallback((partId: string, key: string) => {
    setParts((prev) =>
      prev.map((p) => (p.id === partId ? { ...p, props: { ...p.props, pressedKey: key } } : p))
    );
    runtimeRef.current?.setKeypadKey?.(key);
    window.setTimeout(() => {
      setParts((prev) =>
        prev.map((p) =>
          p.id === partId && p.props?.pressedKey === key
            ? { ...p, props: { ...p.props, pressedKey: '' } }
            : p
        )
      );
    }, 280);
  }, []);

  const pinModesKey = JSON.stringify(boardSnapshot.pinModes);
  useEffect(() => {
    if (boardSnapshot.running) pushInputs(boardSnapshot);
  }, [parts, wires, pressedIds, closedSwitchIds, boardSnapshot.running, pinModesKey, pushInputs]);

  const simVisuals = useMemo(
    () => solveSimVisuals(parts, wires, boardSnapshot, pressedIds, closedSwitchIds),
    [parts, wires, boardSnapshot, pressedIds, closedSwitchIds]
  );

  useEffect(() => {
    audioRef.current?.update(isRunning && boardSnapshot.running ? simVisuals.activeAudioFreq : 0);
  }, [isRunning, boardSnapshot.running, simVisuals.activeAudioFreq]);

  // Unlock Tasks once simulation runs cleanly for at least 1.5s
  useEffect(() => {
    if (isRunning && !compileErr && wiringPassed && boardSnapshot.elapsedMs >= 1500) {
      setSimCompleted(true);
    }
  }, [isRunning, compileErr, wiringPassed, boardSnapshot.elapsedMs]);

  const handleStopSim = useCallback(() => {
    runIdRef.current += 1;
    runtimeRef.current?.dispose();
    runtimeRef.current = null;
    audioRef.current?.stop();
    setIsRunning(false);
    setPressedIds(new Set());
    setBoardSnapshot(EMPTY_SNAPSHOT);
  }, []);

  const handleCheckCode = useCallback(() => {
    setCodeCheckedOnce(true);
    if (!sketchCode.trim()) {
      setCodeDiagnostics([
        {
          severity: 'error',
          line: 1,
          column: 1,
          message: 'Your editor is empty. Copy or type the reference Arduino sketch first.',
        },
      ]);
      setCodeCheckedOk(false);
      return;
    }
    const result = compileArduinoSketch(sketchCode);
    setCodeDiagnostics(result.diagnostics);
    setCodeCheckedOk(result.ok);
    if (result.ok) {
      setCompileErr(null);
    }
  }, [sketchCode]);

  const handleCopyReference = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(lesson.code);
      setCopiedRef(true);
      window.setTimeout(() => setCopiedRef(false), 1800);
    } catch {
      // Clipboard API may be blocked in restricted contexts; user can still select manually.
    }
  }, [lesson.code]);

  const handleRunSim = useCallback(async () => {
    const myRunId = runIdRef.current + 1;
    runIdRef.current = myRunId;

    runtimeRef.current?.dispose();
    runtimeRef.current = null;
    audioRef.current?.stop();
    setCompileErr(null);
    setSerialLog('');
    setBoardSnapshot(EMPTY_SNAPSHOT);

    if (!wiringPassed) {
      setCompileErr('Please complete and verify your circuit wiring in Step 4 (Build It) first.');
      return;
    }
    if (!isJunior && !activeCode.trim()) {
      setCompileErr('Your code editor is empty. Write or paste the sketch in Step 5 (Code) first.');
      return;
    }

    const res = await authedFetch('/api/compile', {
      method: 'POST',
      body: JSON.stringify({ code: activeCode, board: 'arduino-uno' }),
    });
    const compiled = await res.json();
    // Ignore stale compile response if user pressed Stop or switched experiments.
    if (myRunId !== runIdRef.current) return;

    if (!compiled.ok) {
      const diags = (compiled.diagnostics ?? []) as CompileDiagnostic[];
      const first = diags[0];
      const firstMsg = first ? `Line ${first.line}: ${first.message}` : 'Please check your code for errors.';
      if (!isJunior) {
        setCodeDiagnostics(diags);
        setCodeCheckedOk(false);
        setCodeCheckedOnce(true);
      }
      setCompileErr(firstMsg);
      setIsRunning(false);
      return;
    }

    const rt = createBoardRuntime(compiled, {
      onSnapshot: (snap) => {
        if (myRunId !== runIdRef.current) return;
        setBoardSnapshot(snap);
        if (snap.running) {
          pushInputs(snap);
        }
        if (snap.runtimeError) {
          audioRef.current?.stop();
          setCompileErr(snap.runtimeError);
          setIsRunning(false);
        } else if (!snap.running) {
          audioRef.current?.stop();
          setIsRunning(false);
        }
      },
      onSerialText: (chunk) => {
        if (myRunId !== runIdRef.current) return;
        setSerialLog((prev) => (prev + chunk).slice(-8000));
      },
    });
    if (!rt) {
      setCompileErr('Could not start simulation runtime.');
      return;
    }
    runtimeRef.current = rt;
    setIsRunning(true);
    rt.start();
  }, [activeCode, isJunior, pushInputs, wiringPassed]);

  const handleBuildCanvasChange = (np: CircuitPart[], nw: CircuitWire[]) => {
    // Only invalidate wiringPassed if wire connections or part counts actually changed
    const wireSig = (list: CircuitWire[]) =>
      list
        .map((w) => `${w.fromPartId}:${w.fromPin}-${w.toPartId}:${w.toPin}`)
        .sort()
        .join('|');
    const partSig = (list: CircuitPart[]) =>
      list
        .map((p) => `${p.id}:${p.type}`)
        .sort()
        .join('|');

    if (wireSig(nw) !== wireSig(wires) || partSig(np) !== partSig(parts)) {
      setWiringPassed(false);
      setSimCompleted(false);
      setCheckResult(null);
    }
    setParts(np);
    setWires(nw);
  };

  const handleCheckWiring = () => {
    const res = checkExperimentWiring(parts, wires, lesson.wiringCheck, isJunior);
    setCheckResult(res);
    setWiringPassed(res.passed);
    if (res.passed) {
      setShowHint(false);
    } else if (res.missingConnectionIndexes.length > 0 && showHint) {
      setHintWireIndex(res.missingConnectionIndexes[0] % Math.max(1, solutionDiagram.wires.length));
    }
  };

  const handleShowHint = () => {
    const wireCount = Math.max(1, solutionDiagram.wires.length);
    if (!showHint) {
      const nextMissing = checkResult?.missingConnectionIndexes?.[0];
      setHintWireIndex(nextMissing !== undefined ? nextMissing % wireCount : 0);
      setShowHint(true);
      return;
    }
    setHintWireIndex((prev) => (prev + 1) % wireCount);
  };

  const handleResetBuild = () => {
    handleStopSim();
    setParts(getInitialBuildParts(lesson));
    setWires([]);
    setCheckResult(null);
    setWiringPassed(false);
    setSimCompleted(false);
    setShowHint(false);
    setHintWireIndex(0);
  };

  const isExpCompleted = isCapstoneProject
    ? capstoneCompleted
    : progress.completedExperiments.includes(lesson.id);
  const completedTasksCount = lesson.tasks.filter((t) =>
    progress.completedTasks.includes(`${lesson.id}:${t.id}`)
  ).length;
  const allTasksCompleted = completedTasksCount === lesson.tasks.length;
  const codeReadyForRun = isJunior || codeCheckedOk;

  // Hard step gates (admin preview lets admin inspect all steps without unlocking records)
  const isStepUnlocked = (idx: number): boolean => {
    if (isAdminPreview || isExpCompleted) return true;
    if (idx <= 3) return true; // Steps 1–4 open
    if (idx === 4) return wiringPassed; // Step 5 requires verified correct wiring
    if (idx === 5) return wiringPassed && codeReadyForRun; // Step 6 requires checked code in Standard mode
    if (idx === 6) return wiringPassed && codeReadyForRun && simCompleted; // Step 7 (Tasks) requires running sim
    if (idx === 7) return wiringPassed && codeReadyForRun && simCompleted && allTasksCompleted; // Step 8 (Quiz) requires ALL tasks
    return false;
  };

  const getLockReason = (idx: number): string | null => {
    if (isStepUnlocked(idx)) return null;
    if (!wiringPassed) return 'Complete and verify the circuit connection in Step 4 (Build It) first.';
    if (!codeReadyForRun) return 'Write or paste the sketch and pass Check Code in Step 5 first.';
    if (!simCompleted) return 'Run your simulation in Step 6 (Run It) for at least 1.5 seconds first.';
    if (!allTasksCompleted) return `Complete all ${lesson.tasks.length} tasks in Step 7 first (${completedTasksCount}/${lesson.tasks.length} done).`;
    return 'Complete the previous step first.';
  };

  const solutionDiagram = useMemo(() => lesson.solutionCircuit(), [lesson]);
  const activeHintWire = useMemo(() => {
    if (!showHint || solutionDiagram.wires.length === 0) return null;
    const w = solutionDiagram.wires[hintWireIndex % solutionDiagram.wires.length];
    const fp = solutionDiagram.parts.find((p) => p.id === w.fromPartId);
    const tp = solutionDiagram.parts.find((p) => p.id === w.toPartId);
    return {
      index: (hintWireIndex % solutionDiagram.wires.length) + 1,
      total: solutionDiagram.wires.length,
      color: w.color,
      fromLabel: `${fp?.label ?? w.fromPartId} · ${w.fromPin}`,
      toLabel: `${tp?.label ?? w.toPartId} · ${w.toPin}`,
    };
  }, [showHint, solutionDiagram, hintWireIndex]);
  const activeHintStep =
    showHint && lesson.wireSteps.length > 0
      ? lesson.wireSteps[hintWireIndex % lesson.wireSteps.length]
      : null;

  const quizCorrectCount = lesson.quiz.filter(
    (q) => quizAnswers[q.id] === q.correctIndex
  ).length;
  // Strict pass: ALL quiz questions answered AND ALL correct!
  const quizPassed = quizSubmitted && quizCorrectCount === lesson.quiz.length;

  const canAdvanceNext =
    step < STEP_LABELS.length - 1 && isStepUnlocked(step + 1);
  const nextLockReason =
    step < STEP_LABELS.length - 1 ? getLockReason(step + 1) : null;

  const fullInstructionsList = isJunior
    ? lesson.juniorFullInstructions ?? [lesson.juniorAim]
    : lesson.fullInstructions ?? [lesson.aim];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200">
        <div className="max-w-[1440px] mx-auto px-5 h-15 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              {isCapstoneProject ? 'Projects' : 'Lessons'}
            </button>
            <span className="text-slate-300" aria-hidden="true">/</span>
            <h1 className="font-display text-base font-semibold text-slate-900 truncate">
              {isCapstoneProject
                ? `Level ${lesson.level} Project: ${isJunior ? lesson.juniorTitle : lesson.title}`
                : `Exp ${lesson.number}: ${isJunior ? lesson.juniorTitle : lesson.title}`}
            </h1>
            {isAdminPreview && (
              <span className="px-2 py-0.5 rounded bg-amber-100 border border-amber-300 text-[10px] font-bold uppercase tracking-wider text-amber-950 whitespace-nowrap shrink-0">
                Admin Preview
              </span>
            )}
            {isExpCompleted && !isAdminPreview && (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-label="Completed" />
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-semibold whitespace-nowrap ${
                isJunior
                  ? 'bg-amber-50 border-amber-200 text-amber-900'
                  : 'bg-sky-50 border-sky-200 text-sky-900'
              }`}
            >
              {isJunior ? (
                <>
                  <Sparkles className="w-3.5 h-3.5" />
                  Junior · Blocks
                </>
              ) : (
                <>
                  <Code2 className="w-3.5 h-3.5" />
                  Standard · Code
                </>
              )}
            </span>
          </div>
        </div>

        {/* 8-Step Navigation Bar with Hard Gates */}
        <div className="border-t border-slate-100 bg-slate-50/70">
          <div className="max-w-[1440px] mx-auto px-5 py-2 flex items-center gap-1.5 overflow-x-auto">
            {STEP_LABELS.map((label, idx) => {
              const unlocked = isStepUnlocked(idx);
              const lockTip = getLockReason(idx);
              return (
                <button
                  key={label}
                  type="button"
                  disabled={!unlocked}
                  title={lockTip ?? undefined}
                  onClick={() => {
                    if (unlocked) setStep(idx);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    step === idx
                      ? 'bg-sky-700 text-white'
                      : !unlocked
                        ? 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
                        : idx < step
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                          : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {!unlocked && <Lock className="w-3 h-3 shrink-0" />}
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Main Step Content */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-5 lg:px-7 py-6">
        {/* STEP 1: AIM, FULL INSTRUCTIONS & WHAT YOU WILL LEARN */}
        {step === 0 && (
          <div className="max-w-3xl mx-auto space-y-5">
            <div className="bg-white border border-slate-200 rounded-2xl p-7 space-y-5">
              <div>
                <p className="text-xs font-semibold text-sky-700 uppercase tracking-wide">
                  Level {lesson.level} · Experiment {lesson.number} · +{lesson.points} pts
                </p>
                <h2 className={`font-display font-semibold text-slate-900 mt-1 ${isJunior ? 'text-3xl' : 'text-2xl'}`}>
                  {isJunior ? lesson.juniorTitle : lesson.title}
                </h2>
                <p className={`text-slate-700 leading-relaxed mt-2 ${isJunior ? 'text-lg' : 'text-sm'}`}>
                  {isJunior ? lesson.juniorAim : lesson.aim}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-100">
                <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2.5">
                  Complete instructions for this experiment
                </h3>
                <ol className="space-y-2 list-decimal list-inside">
                  {fullInstructionsList.map((inst, i) => (
                    <li key={i} className={`text-slate-800 leading-relaxed ${isJunior ? 'text-base' : 'text-sm'}`}>
                      {inst}
                    </li>
                  ))}
                </ol>
              </div>

              <div className="pt-4 border-t border-slate-100">
                <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2.5">
                  What you will learn
                </h3>
                <ul className="space-y-2">
                  {(isJunior ? lesson.juniorWhatYouLearn : lesson.whatYouLearn).map((item) => (
                    <li key={item} className={`flex items-start gap-2.5 text-slate-800 ${isJunior ? 'text-base' : 'text-sm'}`}>
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-1" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {isJunior && (
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 flex items-start gap-3">
                <HeartHandshake className="w-5 h-5 text-amber-800 shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-amber-900">Adult Helper Note</h3>
                  <p className="text-xs text-amber-900/90 mt-1 leading-relaxed">
                    {lesson.adultHelperNote}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* STEP 2: COMPONENTS EXPLAINED */}
        {step === 1 && (
          <div className="max-w-5xl mx-auto space-y-4">
            <div>
              <h2 className={`font-display font-semibold text-slate-900 ${isJunior ? 'text-2xl' : 'text-xl'}`}>
                Parts you will use, what each is &amp; what it is used for
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                Learn what each component is, its role in this circuit, and its pin names before building.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {lesson.components.map((comp) => {
                const def = getComponentDefinition(comp.partType);
                return (
                  <div
                    key={comp.name}
                    className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col gap-3"
                  >
                    <div className="bg-slate-50 border border-slate-100 rounded-xl py-4 flex items-center justify-center">
                      <PartIllustration partType={comp.partType} large={isJunior} />
                    </div>
                    <h3 className={`font-display font-semibold text-slate-900 ${isJunior ? 'text-lg' : 'text-base'}`}>
                      {isJunior ? comp.juniorName : comp.name}
                    </h3>
                    <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                      <p className="text-[10.5px] font-bold text-slate-600 uppercase tracking-wide mb-0.5">
                        What it is
                      </p>
                      <p className={`text-slate-700 leading-relaxed ${isJunior ? 'text-sm' : 'text-xs'}`}>
                        {isJunior ? def.juniorWhat : def.what}
                      </p>
                    </div>
                    <div className="p-2.5 rounded-lg bg-sky-50/70 border border-sky-100">
                      <p className="text-[10.5px] font-bold text-sky-800 uppercase tracking-wide mb-0.5">
                        What it is used for
                      </p>
                      <p className={`text-slate-700 leading-relaxed ${isJunior ? 'text-sm' : 'text-xs'}`}>
                        {isJunior ? comp.juniorPurpose : comp.purpose}
                      </p>
                    </div>
                    <div className="pt-2 border-t border-slate-100 space-y-1.5 mt-auto">
                      <p className="text-[11px] font-semibold text-slate-500 uppercase">Pin names</p>
                      {comp.pins.map((pin) => (
                        <div key={pin.name} className="text-xs flex items-start gap-2">
                          <span className="font-mono font-semibold text-sky-800 bg-sky-50 px-1.5 py-0.5 rounded shrink-0">
                            {pin.name}
                          </span>
                          <span className="text-slate-600">{pin.role}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 3: CIRCUIT DIAGRAM WIRE BY WIRE */}
        {step === 2 && (
          <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-5 gap-6">
            <div className="lg:col-span-3 bg-white border border-slate-200 rounded-2xl p-5">
              <h2 className="font-display text-lg font-semibold text-slate-900 mb-3">
                Reference Circuit Diagram
              </h2>
              <ReferenceDiagramSvg
                parts={solutionDiagram.parts}
                wires={solutionDiagram.wires}
                title={lesson.title}
              />
            </div>

            <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
              <h2 className="font-display text-lg font-semibold text-slate-900">
                Wire-by-wire guide
              </h2>
              {lesson.wireSteps.map((ws, idx) => (
                <div key={ws.id} className="p-3 rounded-xl border border-slate-200 bg-slate-50/70 space-y-1">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
                    <span className="w-4 h-4 rounded-full border border-white shadow-xs shrink-0" style={{ backgroundColor: ws.color }} />
                    <span>Wire {idx + 1}: {ws.colorName}</span>
                  </div>
                  <p className="font-mono text-[11px] text-sky-900">
                    {ws.from} → {ws.to}
                  </p>
                  <p className={`text-slate-600 ${isJunior ? 'text-xs' : 'text-[11.5px]'}`}>
                    {isJunior ? ws.juniorWhy : ws.why}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* STEP 4: BUILD IT (WITH DIAGRAM + INSTRUCTIONS + HARD GATE!) */}
        {step === 3 && (
          <div className="space-y-4">
            {/* Reference Diagram & Wire Instructions right inside Build It */}
            <div className="bg-white border border-slate-200 rounded-2xl p-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
              <div className="lg:col-span-5">
                <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wide mb-1.5">
                  Reference diagram to copy
                </p>
                <div className="rounded-xl overflow-hidden">
                  <ReferenceDiagramSvg
                    parts={solutionDiagram.parts}
                    wires={solutionDiagram.wires}
                    title={lesson.title}
                    highlightWireIndex={showHint ? hintWireIndex % Math.max(1, solutionDiagram.wires.length) : null}
                    compact
                  />
                </div>
              </div>
              <div className="lg:col-span-7 space-y-2">
                <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wide">
                  Step-by-step wiring instructions
                </p>
                <ol className="space-y-1.5">
                  {lesson.wireSteps.map((ws, idx) => (
                    <li
                      key={ws.id}
                      className="flex items-start gap-2 text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5"
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-white shadow-xs shrink-0 mt-0.5"
                        style={{ backgroundColor: ws.color }}
                      />
                      <span>
                        <strong>Wire {idx + 1}:</strong>{' '}
                        <span className="font-mono text-sky-900">{ws.from} → {ws.to}</span>{' '}
                        — {isJunior ? ws.juniorWhy : ws.why}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            {lesson.level >= 2 && (
              <div className="rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-xs text-sky-900 flex flex-wrap items-center gap-2">
                <Sparkles className="w-4 h-4 text-sky-700 shrink-0" />
                <span>
                  <strong>Level {lesson.level} Drag-and-Drop Challenge:</strong> Click{' '}
                  <strong>Components</strong> in the toolbar below to search and drag each part shown in the Reference Diagram onto the canvas, then wire them.
                </span>
              </div>
            )}

            <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-base font-semibold text-slate-900">
                  {lesson.level >= 2
                    ? 'Build it from scratch — add components & connect wires'
                    : 'Build it yourself — click pins to connect wires'}
                </h2>
                <p className="text-xs text-slate-600">
                  You must pass <strong>Check My Wiring</strong> before moving to Step 5 (Code).
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleResetBuild}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset
                </button>
                <button
                  type="button"
                  onClick={handleShowHint}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-amber-800 bg-amber-50 border border-amber-200 hover:bg-amber-100 rounded-lg"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  {showHint ? 'Next Wiring Hint' : 'Show Wiring Hint'}
                </button>
                <button
                  type="button"
                  onClick={handleCheckWiring}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-lg"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Check My Wiring
                </button>
              </div>
            </div>

            {showHint && activeHintWire && (
              <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 flex flex-wrap items-start justify-between gap-3 text-xs text-amber-950">
                <div className="space-y-1">
                  <p className="font-semibold flex items-center gap-2 text-sm text-amber-900">
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-white shadow-xs shrink-0"
                      style={{ backgroundColor: activeHintWire.color }}
                    />
                    Hint {activeHintWire.index} of {activeHintWire.total} — Connect this wire yourself on the canvas below:
                  </p>
                  <p className="font-mono text-xs bg-white/80 border border-amber-200 rounded-lg px-2.5 py-1 inline-block text-sky-900">
                    {activeHintWire.fromLabel} → {activeHintWire.toLabel}
                  </p>
                  {activeHintStep && (
                    <p className="text-amber-900/90 leading-relaxed">
                      {isJunior ? activeHintStep.juniorWhy : activeHintStep.why}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setShowHint(false)}
                  className="text-xs font-medium text-amber-800 hover:underline shrink-0"
                >
                  Hide hint
                </button>
              </div>
            )}

            {checkResult && (
              <div
                className={`rounded-xl border p-4 space-y-1.5 text-xs ${
                  checkResult.passed
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-amber-50 border-amber-200 text-amber-900'
                }`}
              >
                <p className="font-semibold flex items-center gap-1.5 text-sm">
                  {checkResult.passed ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                      Circuit connection is correct! You can proceed to Step 5 (Code).
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="w-4 h-4 text-amber-700" />
                      Circuit connection is not correct yet — fix the items below and check again.
                    </>
                  )}
                </p>
                <ul className="space-y-1 pt-1">
                  {checkResult.messages.map((m, i) => (
                    <li key={i} className="flex items-center gap-2">
                      {m.ok ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      ) : (
                        <XCircle className="w-3.5 h-3.5 text-red-600 shrink-0" />
                      )}
                      <span>{m.text}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="h-[540px] rounded-2xl border border-slate-200 overflow-hidden flex flex-col bg-white">
              <CircuitCanvas
                parts={parts}
                wires={wires}
                canUndo={false}
                canRedo={false}
                onUndo={() => {}}
                onRedo={() => {}}
                onChange={handleBuildCanvasChange}
                simVisuals={null}
                defaultShowChecks={false}
                defaultShowPalette={true}
              />
            </div>
          </div>
        )}

        {/* STEP 5: CODE (JUNIOR READS BLOCK GUIDE; STANDARD WRITES/PASTES WITH LIVE ERROR CHECK!) */}
        {step === 4 && (
          <div className="max-w-[1400px] mx-auto space-y-5">
            {isJunior && !juniorInstructionsRead ? (
              <div className="max-w-2xl mx-auto bg-white border-2 border-amber-300 rounded-2xl p-6 space-y-4">
                <div className="flex items-start gap-3">
                  <BookOpenCheck className="w-6 h-6 text-amber-700 shrink-0 mt-0.5" />
                  <div>
                    <h2 className="font-display text-xl font-semibold text-slate-900">
                      Read what each block does first!
                    </h2>
                    <p className="text-sm text-slate-600 mt-0.5">
                      Before building with blocks, read what happens when you click each block below.
                    </p>
                  </div>
                </div>

                <div className="space-y-2.5">
                  {lesson.allowedBlockKinds.map((kind) => {
                    const info = BLOCK_INFO[kind];
                    return (
                      <div
                        key={kind}
                        className={`p-3.5 rounded-xl border-2 ${info.bg} ${info.border} ${info.text}`}
                      >
                        <p className="font-semibold text-sm">{info.title}</p>
                        <p className="text-xs mt-1 leading-relaxed">{info.whatItDoes}</p>
                      </div>
                    );
                  })}
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setJuniorInstructionsRead(true)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-lg"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    I read the instructions — start coding
                  </button>
                </div>
              </div>
            ) : isJunior ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-lg font-semibold text-slate-900">
                      Build with Blocks
                    </h2>
                    <button
                      type="button"
                      onClick={() => setJuniorInstructionsRead(false)}
                      className="text-xs font-medium text-sky-700 hover:underline"
                    >
                      View block guide again
                    </button>
                  </div>
                  <JuniorBlocksEditor
                    blocks={blocks}
                    allowedKinds={lesson.allowedBlockKinds}
                    pinChoices={lesson.blockPins}
                    onChange={setBlocks}
                  />
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
                  <h2 className="font-display text-lg font-semibold text-slate-900">
                    What your blocks tell the Arduino
                  </h2>
                  <pre className="p-3.5 rounded-xl bg-slate-900 text-slate-100 font-mono text-xs leading-5 overflow-x-auto">
                    {activeCode}
                  </pre>
                  <div className="space-y-2.5">
                    {lesson.codeLines.map((cl) => (
                      <div key={cl.line} className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                        <code className="text-[11.5px] font-mono font-semibold text-sky-800 block">
                          {cl.line}
                        </code>
                        <p className="text-slate-600 text-sm">{cl.juniorExplain}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-5">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  {/* Left: Student Blank Editable Terminal/Editor with Live Error Check */}
                  <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-5 space-y-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h2 className="font-display text-lg font-semibold text-slate-900">
                          Your Code Editor (sketch.ino)
                        </h2>
                        <p className="text-xs text-slate-500">
                          Type or copy-paste the reference code here, then click <strong>Check Code</strong>.
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        {sketchCode.length > 0 && (
                          <button
                            type="button"
                            onClick={() => {
                              setSketchCode('');
                              setCodeDiagnostics([]);
                              setCodeCheckedOk(false);
                              setCodeCheckedOnce(false);
                            }}
                            className="px-2.5 py-1.5 text-xs font-medium text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg"
                          >
                            Clear
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={handleCheckCode}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-lg"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Check Code
                        </button>
                      </div>
                    </div>

                    <div className="flex rounded-xl border border-slate-300 bg-slate-950 overflow-hidden focus-within:border-sky-500 focus-within:ring-2 focus-within:ring-sky-200">
                      <div
                        aria-hidden="true"
                        className="select-none py-3.5 px-2.5 bg-slate-900 border-r border-slate-800 text-right font-mono text-[11px] leading-6 text-slate-500 min-w-[2.5rem]"
                      >
                        {Array.from({ length: Math.max(14, sketchCode.split('\n').length) }).map((_, i) => {
                          const hasErr = codeDiagnostics.some((d) => d.severity === 'error' && d.line === i + 1);
                          return (
                            <div
                              key={i}
                              className={hasErr ? 'text-red-400 font-bold' : ''}
                            >
                              {i + 1}
                            </div>
                          );
                        })}
                      </div>
                      <textarea
                        value={sketchCode}
                        onChange={(e) => {
                          setSketchCode(e.target.value);
                          setCodeCheckedOk(false);
                        }}
                        placeholder={'// Type or paste your Arduino sketch here...\n// Example: copy from the Reference Code panel on the right,\n// then click "Check Code" to test for errors.'}
                        spellCheck={false}
                        aria-label="Experiment Arduino code editor"
                        className="flex-1 min-h-[340px] p-3.5 font-mono [font-variant-ligatures:none] text-xs leading-6 bg-slate-950 text-slate-100 placeholder:text-slate-500 focus:outline-none resize-y"
                      />
                    </div>

                    {/* Inline Compiler Terminal / Diagnostics */}
                    <div
                      className={`rounded-xl border p-3.5 text-xs ${
                        !codeCheckedOnce
                          ? 'bg-slate-50 border-slate-200 text-slate-600'
                          : codeCheckedOk
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                            : 'bg-red-50 border-red-200 text-red-900'
                      }`}
                    >
                      {!codeCheckedOnce ? (
                        <p className="flex items-center gap-2 font-medium">
                          <Wrench className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                          Compiler ready — click <strong>Check Code</strong> to verify syntax and unlock Step 6 (Run It).
                        </p>
                      ) : codeCheckedOk ? (
                        <div className="space-y-1">
                          <p className="font-semibold flex items-center gap-1.5 text-emerald-800">
                            <CheckCircle2 className="w-4 h-4 shrink-0" />
                            Code compiled with 0 errors! Step 6 (Run It) is unlocked.
                          </p>
                          {codeDiagnostics.filter((d) => d.severity === 'warning').map((w, i) => (
                            <p key={i} className="text-amber-800 font-mono text-[11px]">
                              Warning (line {w.line}): {w.message}
                            </p>
                          ))}
                        </div>
                      ) : (
                        <div className="space-y-1.5">
                          <p className="font-semibold flex items-center gap-1.5 text-red-800">
                            <XCircle className="w-4 h-4 shrink-0" />
                            Found {codeDiagnostics.filter((d) => d.severity === 'error').length} error(s) — fix them below and check again:
                          </p>
                          <ul className="space-y-1 font-mono text-[11.5px]">
                            {codeDiagnostics.map((d, i) => (
                              <li key={i} className="flex items-start gap-2">
                                <span className="px-1.5 py-0.5 rounded bg-red-100 text-red-800 font-semibold shrink-0">
                                  Line {d.line}
                                </span>
                                <span className="text-red-900">{d.message}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right: Reference Code with Copy Button + Line-by-Line Explanation */}
                  <div className="lg:col-span-6 space-y-4">
                    <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <h2 className="font-display text-lg font-semibold text-slate-900">
                            Reference Code
                          </h2>
                          <p className="text-xs text-slate-500">
                            Copy and paste into your editor on the left to practice writing Arduino code.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => void handleCopyReference()}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors shrink-0 ${
                            copiedRef
                              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                              : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          {copiedRef ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                          {copiedRef ? 'Copied!' : 'Copy Code'}
                        </button>
                      </div>

                      <pre className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 font-mono text-xs leading-6 overflow-x-auto max-h-[300px] overflow-y-auto select-all">
                        {lesson.code}
                      </pre>
                    </div>

                    <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-2.5">
                      <h3 className="text-sm font-semibold text-slate-900">
                        Line-by-line explanation
                      </h3>
                      <div className="space-y-2">
                        {lesson.codeLines.map((cl) => (
                          <div key={cl.line} className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                            <code className="text-[11.5px] font-mono font-semibold text-sky-800 block">
                              {cl.line}
                            </code>
                            <p className="text-slate-600 text-xs">{cl.explain}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* STEP 6: RUN IT LIVE (COMPLETES AFTER >= 1.5s CLEAN RUN!) */}
        {step === 5 && (
          <div className="space-y-4">
            <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1 max-w-3xl">
                <h2 className="font-display text-lg font-semibold text-slate-900">
                  Run your experiment live
                </h2>
                <p className={`text-slate-700 ${isJunior ? 'text-base' : 'text-sm'}`}>
                  <strong>What happens:</strong> {isJunior ? lesson.juniorRunExpectation : lesson.runExpectation}
                </p>
                <p className="text-xs text-slate-500">
                  <strong>Why:</strong> {isJunior ? lesson.juniorRunWhy : lesson.runWhy}
                </p>
                {simCompleted ? (
                  <p className="text-xs font-semibold text-emerald-700 pt-1 inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    Simulation finished! Step 7 (Tasks) is now unlocked.
                  </p>
                ) : (
                  <p className="text-xs font-medium text-amber-800 pt-1">
                    Press Run and watch your circuit run for at least 1.5 seconds to unlock Tasks & Quiz.
                  </p>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {isRunning ? (
                  <button
                    type="button"
                    onClick={handleStopSim}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg"
                  >
                    <Square className="w-3.5 h-3.5 fill-current" />
                    Stop
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => void handleRunSim()}
                    className="inline-flex items-center gap-1.5 px-5 py-2 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    Run
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setMuted((m) => !m)}
                  aria-label={muted ? 'Unmute sound' : 'Mute sound'}
                  className="p-2 text-slate-600 hover:bg-slate-100 border border-slate-200 rounded-lg"
                >
                  {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {compileErr && (
              <div role="alert" className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 flex items-center gap-2">
                <Wrench className="w-4 h-4 shrink-0 text-red-600" />
                <span>Code error: {compileErr}</span>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-8 h-[540px] rounded-2xl border border-slate-200 overflow-hidden flex flex-col bg-white">
                <CircuitCanvas
                  parts={parts}
                  wires={wires}
                  canUndo={false}
                  canRedo={false}
                  onUndo={() => {}}
                  onRedo={() => {}}
                  onChange={handleBuildCanvasChange}
                  simVisuals={isRunning && boardSnapshot.running ? simVisuals : null}
                  defaultShowChecks={false}
                  defaultShowPalette={false}
                  pressedButtonIds={pressedIds}
                  closedSwitchIds={closedSwitchIds}
                  onButtonPressChange={(id, p) => {
                    setPressedIds((prev) => {
                      const next = new Set(prev);
                      if (p) next.add(id);
                      else next.delete(id);
                      return next;
                    });
                  }}
                  onToggleButtonLatch={(id) => {
                    setPressedIds((prev) => {
                      const next = new Set(prev);
                      if (next.has(id)) next.delete(id);
                      else next.add(id);
                      return next;
                    });
                  }}
                  onToggleSwitch={(id) => {
                    setClosedSwitchIds((prev) => {
                      const next = new Set(prev);
                      if (next.has(id)) next.delete(id);
                      else next.add(id);
                      return next;
                    });
                  }}
                  onKeypadPress={handleKeypadPress}
                />
              </div>

              <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl flex flex-col h-[540px] overflow-hidden">
                <div className="px-4 py-2.5 border-b border-slate-200 bg-slate-50 flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-800">Serial Monitor</span>
                  <span className="font-mono text-slate-500 tabular-nums">
                    {isRunning ? `${(boardSnapshot.elapsedMs / 1000).toFixed(1)}s` : 'Stopped'}
                  </span>
                </div>
                <div className="flex-1 p-4 overflow-y-auto font-mono text-xs leading-6 text-slate-800 whitespace-pre-wrap">
                  {serialLog ||
                    (isRunning
                      ? 'Simulation running — waiting for Serial output...'
                      : 'Press Run to see live Serial output here.')}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STEP 7: HANDS-ON TASKS (ALL MUST BE COMPLETED BEFORE QUIZ!) */}
        {step === 6 && (
          <div className="max-w-3xl mx-auto space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-xl font-semibold text-slate-900">
                  {isCapstoneProject
                    ? 'Complete these project tasks'
                    : 'Do these tasks yourself (+5 points each)'}
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  {isJunior
                    ? 'Try each block change yourself in Step 5, predict what will happen, then check! Complete ALL tasks to unlock the final check.'
                    : 'Complete the change in Step 5 / Step 6 yourself, predict what happens, and check every task to unlock the final check.'}
                </p>
              </div>
              <span className="text-xs font-semibold text-sky-800 tabular-nums">
                {completedTasksCount} / {lesson.tasks.length} completed
              </span>
            </div>

            {lesson.tasks.map((task, idx) => {
              const taskKey = `${lesson.id}:${task.id}`;
              const alreadyDone = progress.completedTasks.includes(taskKey);
              const picked = taskChoices[task.id];
              const checked = taskFeedback[task.id];

              return (
                <div key={task.id} className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-base font-semibold text-slate-900">
                      Task {idx + 1}: {task.title}
                    </h3>
                    {alreadyDone ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                        <CheckCircle2 className="w-4 h-4" />
                        {task.points > 0 ? `Done (+${task.points} pts)` : 'Done'}
                      </span>
                    ) : (
                      <span className="text-xs font-medium text-slate-500">
                        {task.points > 0 ? `+${task.points} pts` : 'Required'}
                      </span>
                    )}
                  </div>
                  <p className={`text-slate-700 ${isJunior ? 'text-base' : 'text-sm'}`}>
                    <strong>{isJunior ? 'Try with blocks:' : 'Change & test:'}</strong>{' '}
                    {isJunior ? task.juniorChangePrompt : task.changePrompt}
                  </p>
                  <p className="text-xs font-semibold text-slate-800">
                    Predict: {task.predictQuestion}
                  </p>
                  <div className="space-y-2">
                    {task.predictOptions.map((opt, oi) => (
                      <label
                        key={opt}
                        className={`flex items-center gap-2.5 px-3 py-2 rounded-lg border text-xs cursor-pointer transition-colors ${
                          picked === oi
                            ? 'border-sky-700 bg-sky-50 text-sky-900'
                            : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        <input
                          type="radio"
                          name={`task_${lesson.id}_${task.id}`}
                          checked={picked === oi}
                          onChange={() => setTaskChoices((prev) => ({ ...prev, [task.id]: oi }))}
                          className="accent-sky-700"
                        />
                        <span>{opt}</span>
                      </label>
                    ))}
                  </div>
                  <div className="flex items-center justify-between gap-3 pt-1">
                    <button
                      type="button"
                      disabled={picked === undefined}
                      onClick={() => {
                        const ok = picked === task.correctPredictionIndex;
                        setTaskFeedback((prev) => ({ ...prev, [task.id]: ok }));
                        if (ok && !alreadyDone && !isAdminPreview) {
                          onCompleteTask(taskKey, task.points);
                        }
                      }}
                      className="px-4 py-1.5 text-xs font-semibold text-white bg-sky-700 hover:bg-sky-800 disabled:bg-slate-200 disabled:text-slate-500 rounded-lg"
                    >
                      Check Prediction
                    </button>
                    {checked === false && (
                      <span className="text-xs text-amber-800">Try another option and check again!</span>
                    )}
                  </div>
                  {(checked === true || alreadyDone) && (
                    <p className="text-xs text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-lg p-3">
                      <strong>Why:</strong> {task.explanation}
                    </p>
                  )}
                </div>
              );
            })}

            {allTasksCompleted && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-xs font-semibold text-emerald-900 flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                  All tasks completed! You can now take the Quiz.
                </span>
                <button
                  type="button"
                  onClick={() => setStep(7)}
                  className="px-4 py-1.5 rounded-lg bg-emerald-700 text-white hover:bg-emerald-800"
                >
                  Go to Quiz →
                </button>
              </div>
            )}
          </div>
        )}

        {/* STEP 8: SHORT QUIZ (ALL QUESTIONS MUST BE CORRECT TO UNLOCK NEXT!) */}
        {step === 7 && (
          <div className="max-w-3xl mx-auto space-y-5">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
              <div>
                <h2 className="font-display text-xl font-semibold text-slate-900">
                  {isCapstoneProject
                    ? 'Final Check — Complete Your Project'
                    : 'Short Quiz — Unlock the Next Experiment'}
                </h2>
                <p className="text-xs text-slate-600 mt-1">
                  {isCapstoneProject ? (
                    <>
                      Answer <strong>all {lesson.quiz.length} out of {lesson.quiz.length}</strong> questions correctly to unlock the <strong>Mark Project Complete (+{lesson.points} points)</strong> button.
                    </>
                  ) : (
                    <>
                      Answer <strong>all {lesson.quiz.length} out of {lesson.quiz.length}</strong> questions correctly to earn <strong>+{lesson.points} points</strong> and unlock the next experiment.
                    </>
                  )}
                </p>
              </div>

              {lesson.quiz.map((q, qi) => {
                const chosen = quizAnswers[q.id];
                const isRight = chosen === q.correctIndex;
                return (
                  <div key={`${lesson.id}_${q.id}`} className="space-y-2 pb-4 border-b border-slate-100 last:border-b-0 last:pb-0">
                    <p className={`font-semibold text-slate-900 ${isJunior ? 'text-base' : 'text-sm'}`}>
                      {qi + 1}. {isJunior ? q.juniorQuestion : q.question}
                    </p>
                    <div className="space-y-1.5">
                      {q.options.map((opt, oi) => (
                        <label
                          key={opt}
                          className={`flex items-center gap-2.5 px-3 py-2 rounded-lg border text-xs cursor-pointer ${
                            chosen === oi
                              ? 'border-sky-700 bg-sky-50 text-sky-900'
                              : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                          }`}
                        >
                          <input
                            type="radio"
                            name={`quiz_${lesson.id}_${q.id}`}
                            checked={chosen === oi}
                            onChange={() => {
                              setQuizAnswers((prev) => ({ ...prev, [q.id]: oi }));
                              setQuizSubmitted(false);
                            }}
                            className="accent-sky-700"
                          />
                          <span>{opt}</span>
                        </label>
                      ))}
                    </div>
                    {quizSubmitted && (
                      <p className={`text-xs rounded-lg p-2.5 ${isRight ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-red-800'}`}>
                        {isRight ? 'Correct! ' : 'Not quite — try again! '}{q.why}
                      </p>
                    )}
                  </div>
                );
              })}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  disabled={Object.keys(quizAnswers).length < lesson.quiz.length}
                  onClick={() => {
                    setQuizSubmitted(true);
                    const score = lesson.quiz.filter((q) => quizAnswers[q.id] === q.correctIndex).length;
                    const pct = Math.round((score / lesson.quiz.length) * 100);
                    if (score === lesson.quiz.length && !isCapstoneProject && !isAdminPreview) {
                      onPassQuiz(lesson.id, pct, lesson.points);
                    }
                  }}
                  className="px-5 py-2 text-sm font-semibold text-white bg-sky-700 hover:bg-sky-800 disabled:bg-slate-200 disabled:text-slate-500 rounded-lg"
                >
                  {isCapstoneProject ? 'Check Final Answers' : 'Submit Quiz'}
                </button>

                {isCapstoneProject && quizPassed && !capstoneCompleted && !isAdminPreview && (
                  <button
                    type="button"
                    onClick={() => onCompleteCapstone?.()}
                    className="inline-flex items-center gap-1.5 px-5 py-2 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Mark Project Complete (+{lesson.points} pts)
                  </button>
                )}

                {isAdminPreview && (
                  <span className="px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-300 text-xs font-semibold text-amber-950">
                    ADMIN PREVIEW — progress &amp; unlocks are not saved
                  </span>
                )}

                {isCapstoneProject && capstoneCompleted && (
                  <div className="flex items-center gap-3">
                    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700">
                      <Sparkles className="w-4 h-4" />
                      Project Completed (+{lesson.points} pts)!
                    </span>
                    <button
                      type="button"
                      onClick={onBack}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg"
                    >
                      Back to Learning
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                )}

                {!isCapstoneProject && (quizPassed || isExpCompleted) && (
                  <div className="flex items-center gap-3">
                    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700">
                      <Sparkles className="w-4 h-4" />
                      {quizSubmitted ? `Score: ${quizCorrectCount}/${lesson.quiz.length} · ` : ''}Experiment Completed!
                    </span>
                    {hasNextExperiment && (
                      <button
                        type="button"
                        onClick={onGoNext}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg"
                      >
                        Next Experiment
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                )}

                {quizSubmitted && !quizPassed && !isExpCompleted && (
                  <span className="text-xs font-medium text-red-700">
                    You scored {quizCorrectCount}/{lesson.quiz.length}. All {lesson.quiz.length} answers must be correct to {isCapstoneProject ? 'unlock Mark Project Complete' : 'unlock the next experiment'}!
                  </span>
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Bottom Step Navigation with Gate Message */}
      <footer className="sticky bottom-0 bg-white border-t border-slate-200 px-5 py-3">
        <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-4">
          <button
            type="button"
            disabled={step === 0}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40 rounded-lg"
          >
            <ArrowLeft className="w-4 h-4" />
            Previous
          </button>

          <div className="text-center min-w-0">
            <span className="text-xs text-slate-500 font-medium tabular-nums">
              Step {step + 1} of {STEP_LABELS.length}
            </span>
            {nextLockReason && step < STEP_LABELS.length - 1 && (
              <p className="text-[11px] text-amber-800 font-medium truncate">
                {nextLockReason}
              </p>
            )}
          </div>

          <button
            type="button"
            disabled={!canAdvanceNext}
            title={nextLockReason ?? undefined}
            onClick={() => {
              if (canAdvanceNext) setStep((s) => Math.min(STEP_LABELS.length - 1, s + 1));
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-sky-700 hover:bg-sky-800 disabled:opacity-40 disabled:cursor-not-allowed rounded-lg"
          >
            Next
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </footer>
    </div>
  );
}
