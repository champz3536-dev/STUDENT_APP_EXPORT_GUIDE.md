import { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  Award,
  BookOpen,
  CheckCircle2,
  Code2,
  Cpu,
  Eye,
  Gauge,
  Lock,
  Play,
  RotateCcw,
  Settings,
  Sparkles,
  Trash2,
  Zap,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import { CAPSTONE_LESSONS } from '../../data/capstoneLessons';
import {
  ALL_EXPERIMENTS,
  LEARNING_LEVELS,
  LEVEL_PROJECTS,
  SIMULATOR_GAPS,
  TOTAL_EXPERIMENTS_COUNT,
  TOTAL_PROJECTS_COUNT,
} from '../../data/learningCurriculum';
import {
  deleteLearnerData,
  emptyProgress,
  getLearnerProfile,
  getLearnerProgress,
  saveLearnerProgress,
} from '../../services/learningService';
import type { CertTierKey } from '../../lib/testingConfig';
import type { LearnerProfile, LearnerProgress } from '../../types/learning';
import { CertificatePreview } from './CertificatePreview';
import { ExperimentView } from './ExperimentView';
import { LearningSignUp } from './LearningSignUp';
import { UserGuide } from './UserGuide';
import { PWAInstallButton } from '../PWAInstallButton';

interface ArduinoLearningHubProps {
  user: User;
  isAdmin: boolean;
  onBackToProjects: () => void;
  onOpenVerify: (certId?: string) => void;
}

export function ArduinoLearningHub({
  user,
  isAdmin,
  onBackToProjects,
  onOpenVerify,
}: ArduinoLearningHubProps) {
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<LearnerProfile | null>(null);
  const [progress, setProgress] = useState<LearnerProgress>(() => emptyProgress(user.uid));
  const [error, setError] = useState<string | null>(null);

  const [activeExpId, setActiveExpId] = useState<string | null>(null);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [selectedLevel, setSelectedLevel] = useState<1 | 2 | 3 | 4>(1);
  const [showGuide, setShowGuide] = useState(false);
  const [showCert, setShowCert] = useState(false);
  const [certInitialKey, setCertInitialKey] = useState<'L1' | 'L2' | 'L3' | 'L4' | 'ALL'>('ALL');
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [p, prog] = await Promise.all([
        getLearnerProfile(user.uid),
        getLearnerProgress(user.uid),
      ]);
      setProfile(p);
      setProgress(prog);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load learning data.');
    } finally {
      setLoading(false);
    }
  }, [user.uid]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleCompleteTask = async (taskKey: string, points: number) => {
    if (isAdmin) return;
    if (progress.completedTasks.includes(taskKey)) return;
    const next: LearnerProgress = {
      ...progress,
      completedTasks: [...progress.completedTasks, taskKey],
      totalPoints: progress.totalPoints + points,
    };
    setProgress(next);
    try {
      await saveLearnerProgress(user.uid, next);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save task progress.');
    }
  };

  const handlePassQuiz = async (expId: string, scorePct: number, points: number) => {
    if (isAdmin) return;
    const alreadyCompleted = progress.completedExperiments.includes(expId);
    const prevScore = progress.quizScores[expId] ?? 0;
    const next: LearnerProgress = {
      ...progress,
      completedExperiments: alreadyCompleted
        ? progress.completedExperiments
        : [...progress.completedExperiments, expId],
      quizScores: {
        ...progress.quizScores,
        [expId]: Math.max(prevScore, scorePct),
      },
      totalPoints: alreadyCompleted ? progress.totalPoints : progress.totalPoints + points,
    };
    setProgress(next);
    try {
      await saveLearnerProgress(user.uid, next);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save quiz progress.');
    }
  };

  const handleCompleteProject = async (projectId: string, points: number) => {
    if (isAdmin) return;
    if (progress.completedProjects.includes(projectId)) return;
    const next: LearnerProgress = {
      ...progress,
      completedProjects: [...progress.completedProjects, projectId],
      totalPoints: progress.totalPoints + points,
    };
    setProgress(next);
    try {
      await saveLearnerProgress(user.uid, next);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save project progress.');
    }
  };

  const handleResetProject = async (projectId: string, points: number) => {
    if (isAdmin) return;
    if (!progress.completedProjects.includes(projectId)) return;
    const next: LearnerProgress = {
      ...progress,
      completedProjects: progress.completedProjects.filter((id) => id !== projectId),
      completedTasks: progress.completedTasks.filter((t) => !t.startsWith(`${projectId}:`)),
      totalPoints: Math.max(0, progress.totalPoints - points),
    };
    setProgress(next);
    try {
      await saveLearnerProgress(user.uid, next);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not reset project progress.');
    }
  };

  const handleCertificateIssued = (tier: CertTierKey, certId: string, issuedAtIso: string) => {
    setProgress((prev) => ({
      ...prev,
      certificateIds: { ...(prev.certificateIds ?? {}), [tier]: certId },
      certificateIssuedDates: { ...(prev.certificateIssuedDates ?? {}), [tier]: issuedAtIso },
      certificateId: tier === 'ALL' ? certId : prev.certificateId,
    }));
  };

  const handleDeleteProfile = async () => {
    try {
      await deleteLearnerData(user.uid);
      setProfile(null);
      setProgress(emptyProgress(user.uid));
      setShowDeleteConfirm(false);
      setShowEditProfile(false);
      onBackToProjects();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete learning data.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <p className="text-sm text-slate-600">Loading Arduino Learning...</p>
      </div>
    );
  }

  // Admin can enter without writing a learner profile doc.
  const effectiveProfile: LearnerProfile | null =
    profile ??
    (isAdmin
      ? {
          uid: user.uid,
          fullName: user.displayName || 'ElectroLab 360 Admin',
          email: user.email || 'electrolab360@gmail.com',
          age: 25,
          school: 'ElectroLab 360 HQ',
          learningMode: 'standard',
          createdAt: null,
          updatedAt: null,
        }
      : null);

  // Sign-up gate (skipped for admin preview unless admin explicitly opens Edit Profile)
  if (!effectiveProfile || showEditProfile) {
    return (
      <LearningSignUp
        user={user}
        existingProfile={profile}
        onComplete={(saved) => {
          setProfile(saved);
          setShowEditProfile(false);
        }}
        onCancel={() => {
          if (showEditProfile) setShowEditProfile(false);
          else onBackToProjects();
        }}
        onDeleted={() => {
          setProfile(null);
          setProgress(emptyProgress(user.uid));
          setShowEditProfile(false);
          onBackToProjects();
        }}
      />
    );
  }

  const activeLesson = ALL_EXPERIMENTS.find((e) => e.id === activeExpId) ?? null;

  if (activeLesson) {
    const idx = ALL_EXPERIMENTS.findIndex((e) => e.id === activeLesson.id);
    const nextLesson = ALL_EXPERIMENTS[idx + 1] ?? null;
    return (
      <ExperimentView
        key={activeLesson.id}
        lesson={activeLesson}
        mode={effectiveProfile.learningMode}
        progress={progress}
        isAdminPreview={isAdmin}
        hasNextExperiment={nextLesson !== null}
        onBack={() => setActiveExpId(null)}
        onCompleteTask={(k, pts) => void handleCompleteTask(k, pts)}
        onPassQuiz={(id, score, pts) => void handlePassQuiz(id, score, pts)}
        onGoNext={() => {
          if (nextLesson) {
            setSelectedLevel(nextLesson.level);
            setActiveExpId(nextLesson.id);
          }
        }}
      />
    );
  }

  const activeCapstone = CAPSTONE_LESSONS.find((p) => p.id === activeProjectId) ?? null;
  if (activeCapstone) {
    const alreadyDone = progress.completedProjects.includes(activeCapstone.id);
    return (
      <ExperimentView
        key={activeCapstone.id}
        lesson={activeCapstone}
        mode={effectiveProfile.learningMode}
        progress={progress}
        isAdminPreview={isAdmin}
        hasNextExperiment={false}
        isCapstoneProject
        capstoneCompleted={alreadyDone}
        onCompleteCapstone={() => void handleCompleteProject(activeCapstone.id, activeCapstone.points)}
        onBack={() => setActiveProjectId(null)}
        onCompleteTask={(k, pts) => void handleCompleteTask(k, pts)}
        onPassQuiz={() => {}}
        onGoNext={() => setActiveProjectId(null)}
      />
    );
  }

  const isExpUnlocked = (expNumber: number): boolean => {
    if (isAdmin) return true;
    if (expNumber === 1) return true;
    const prevId = `exp-${expNumber - 1}`;
    return progress.completedExperiments.includes(prevId);
  };

  const isJunior = effectiveProfile.learningMode === 'junior';

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onBackToProjects}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              Projects
            </button>
            <span className="text-slate-300" aria-hidden="true">/</span>
            <h1 className="font-display text-lg font-semibold text-slate-900 truncate">
              Arduino Learning
            </h1>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallButton compact />
            <button
              type="button"
              onClick={() => setShowGuide(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg whitespace-nowrap"
            >
              <BookOpen className="w-3.5 h-3.5" />
              User Guide
            </button>
            <button
              type="button"
              onClick={() => {
                setCertInitialKey('ALL');
                setShowCert(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-sky-800 bg-sky-50 border border-sky-200 hover:bg-sky-100 rounded-lg whitespace-nowrap"
            >
              <Award className="w-3.5 h-3.5" />
              Certificates
            </button>
            <button
              type="button"
              onClick={() => setShowEditProfile(true)}
              aria-label="Edit learner profile"
              className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-8 space-y-8">
        {error && (
          <div role="alert" className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800">
            {error}
          </div>
        )}

        {/* Admin Preview Banner */}
        {isAdmin && (
          <div className="bg-amber-50 border border-amber-300 rounded-2xl px-5 py-3.5 flex items-center gap-2.5 text-xs text-amber-950 font-semibold">
            <Eye className="w-4 h-4 text-amber-700 shrink-0" />
            <span>
              ADMIN PREVIEW MODE — All 60 experiments, 8 capstone projects, and 5 certificate previews are open for inspection without unlocking or saving any records.
            </span>
          </div>
        )}

        {/* Learner Summary Banner */}
        <section className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-1">
            <h2 className="font-display text-2xl font-semibold text-slate-900">
              Welcome, {effectiveProfile.fullName}
            </h2>
            <p className="text-xs text-slate-600">
              {effectiveProfile.school} · Age {effectiveProfile.age} · Private account (no ads, no tracking, no public profile)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="text-left md:text-right">
              <p className="text-xs text-slate-500">Points earned</p>
              <p className="font-display text-2xl font-bold text-sky-800 tabular-nums">
                {progress.totalPoints}
              </p>
            </div>
            <div className="h-9 w-px bg-slate-200 hidden sm:block" />
            <div className="text-left md:text-right">
              <p className="text-xs text-slate-500">Completed</p>
              <p className="font-display text-lg font-semibold text-slate-900 tabular-nums">
                {progress.completedExperiments.length} / {TOTAL_EXPERIMENTS_COUNT} exp · {progress.completedProjects.length} / {TOTAL_PROJECTS_COUNT} proj
              </p>
            </div>
            <div
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold ${
                isJunior
                  ? 'bg-amber-50 border-amber-200 text-amber-900'
                  : 'bg-sky-50 border-sky-200 text-sky-900'
              }`}
              title="Automatically assigned from your age (1–12 Junior, 13+ Standard)"
            >
              {isJunior ? (
                <>
                  <Sparkles className="w-3.5 h-3.5" />
                  Junior Mode · Blocks
                </>
              ) : (
                <>
                  <Code2 className="w-3.5 h-3.5" />
                  Standard Mode · Code
                </>
              )}
            </div>
          </div>
        </section>

        {/* 4-Level Selector & Progress Overview */}
        <section className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {LEARNING_LEVELS.map((lvl) => {
              const lvlExps = ALL_EXPERIMENTS.filter((e) => e.level === lvl.level);
              const lvlDone = lvlExps.filter((e) =>
                progress.completedExperiments.includes(e.id)
              ).length;
              const pct = Math.round((lvlDone / Math.max(1, lvlExps.length)) * 100);
              const active = selectedLevel === lvl.level;
              const accent =
                lvl.level === 1
                  ? { ring: 'border-emerald-600 bg-emerald-50/70', bar: 'bg-emerald-600', icon: 'text-emerald-700', tag: 'text-emerald-800' }
                  : lvl.level === 2
                    ? { ring: 'border-sky-600 bg-sky-50/70', bar: 'bg-sky-600', icon: 'text-sky-700', tag: 'text-sky-800' }
                    : lvl.level === 3
                      ? { ring: 'border-indigo-600 bg-indigo-50/70', bar: 'bg-indigo-600', icon: 'text-indigo-700', tag: 'text-indigo-800' }
                      : { ring: 'border-amber-600 bg-amber-50/70', bar: 'bg-amber-600', icon: 'text-amber-700', tag: 'text-amber-800' };
              const LevelIcon =
                lvl.level === 1 ? Sparkles : lvl.level === 2 ? Gauge : lvl.level === 3 ? Cpu : Zap;

              return (
                <button
                  key={lvl.level}
                  type="button"
                  onClick={() => setSelectedLevel(lvl.level)}
                  className={`text-left rounded-2xl border-2 p-4 transition-all flex flex-col gap-2.5 ${
                    active
                      ? accent.ring
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className={`text-[11px] font-bold uppercase tracking-wide ${accent.tag}`}>
                      Level {lvl.level}
                    </span>
                    <LevelIcon className={`w-4 h-4 ${accent.icon}`} />
                  </div>
                  <div>
                    <h2 className="font-display text-base font-semibold text-slate-900">
                      {lvl.title}
                    </h2>
                    <p className="text-[11px] text-slate-500">{lvl.range}</p>
                  </div>
                  <div className="space-y-1 mt-auto pt-1">
                    <div className="flex items-center justify-between text-[11px] font-medium text-slate-600 tabular-nums">
                      <span>{lvlDone} / {lvlExps.length} done</span>
                      <span>{pct}%</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-slate-200 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${accent.bar}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Active Level Experiments (15 Interactive Lessons) */}
        {(() => {
          const activeMeta = LEARNING_LEVELS.find((l) => l.level === selectedLevel)!;
          const levelExps = ALL_EXPERIMENTS.filter((e) => e.level === selectedLevel);
          const levelProjects = LEVEL_PROJECTS.filter((p) => p.level === selectedLevel);
          const levelDone = levelExps.filter((e) =>
            progress.completedExperiments.includes(e.id)
          ).length;

          return (
            <section className="space-y-6">
              <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold text-sky-700 uppercase tracking-wide">
                    Level {activeMeta.level} · {activeMeta.range}
                  </p>
                  <h2 className="font-display text-xl font-semibold text-slate-900 mt-0.5">
                    {activeMeta.title} Experiments
                  </h2>
                  <p className="text-xs text-slate-600 mt-1 max-w-2xl">
                    {activeMeta.description} Build and verify each circuit, run or preview the code, finish all 3 tasks (+5 pts each), and answer 3/3 quiz questions (+10 pts) to unlock the next experiment.
                  </p>
                </div>
                <div className="flex flex-wrap sm:flex-col items-start sm:items-end gap-2 shrink-0">
                  <div className="text-left sm:text-right">
                    <p className="text-[11px] text-slate-500">Level progress</p>
                    <p className="font-display text-lg font-bold text-slate-900 tabular-nums">
                      {levelDone} / {levelExps.length} Completed
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setCertInitialKey(`L${activeMeta.level}` as 'L1' | 'L2' | 'L3' | 'L4');
                      setShowCert(true);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-amber-900 bg-amber-50 border border-amber-200 hover:bg-amber-100 rounded-lg whitespace-nowrap"
                  >
                    <Award className="w-3.5 h-3.5" />
                    Level {activeMeta.level} Certificate
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {levelExps.map((exp) => {
                  const unlocked = isExpUnlocked(exp.number);
                  const done = progress.completedExperiments.includes(exp.id);
                  const tasksDone = exp.tasks.filter((t) =>
                    progress.completedTasks.includes(`${exp.id}:${t.id}`)
                  ).length;
                  const status = exp.simulatorStatus ?? 'supported';

                  return (
                    <div
                      key={exp.id}
                      className={`bg-white border rounded-2xl p-5 flex flex-col justify-between gap-4 transition-colors ${
                        done
                          ? 'border-emerald-300'
                          : unlocked
                            ? 'border-slate-200 hover:border-sky-400'
                            : 'border-slate-200 bg-slate-50/70 opacity-80'
                      }`}
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-semibold text-sky-800">
                            Experiment {exp.number}
                          </span>
                          {done ? (
                            <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Completed
                            </span>
                          ) : unlocked ? (
                            <span className="text-slate-500 tabular-nums">+{exp.points} pts</span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-slate-500">
                              <Lock className="w-3.5 h-3.5" />
                              Locked
                            </span>
                          )}
                        </div>
                        <h3 className={`font-display font-semibold text-slate-900 ${isJunior ? 'text-lg' : 'text-base'}`}>
                          {isJunior ? exp.juniorTitle : exp.title}
                        </h3>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          {exp.summary}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                        <div className="flex flex-col gap-0.5 text-[11px]">
                          <span className="text-slate-500 tabular-nums">
                            Tasks: {tasksDone}/{exp.tasks.length}
                          </span>
                          <span
                            className={`font-medium ${
                              status === 'supported'
                                ? 'text-emerald-700'
                                : status === 'partial'
                                  ? 'text-amber-700'
                                  : 'text-slate-600'
                            }`}
                          >
                            {status === 'supported'
                              ? 'Live sim ready'
                              : status === 'partial'
                                ? 'Partial sim'
                                : 'Hardware guide'}
                          </span>
                        </div>
                        <button
                          type="button"
                          disabled={!unlocked}
                          onClick={() => setActiveExpId(exp.id)}
                          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                            unlocked
                              ? isAdmin && !done
                                ? 'bg-amber-600 text-white hover:bg-amber-700'
                                : 'bg-sky-700 text-white hover:bg-sky-800'
                              : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                          }`}
                        >
                          {isAdmin && !done ? <Eye className="w-3 h-3" /> : <Play className="w-3 h-3 fill-current" />}
                          {done ? 'Review' : isAdmin ? 'Admin Preview' : unlocked ? 'Start' : 'Finish prev'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* 2 Capstone Projects for Selected Level */}
              <div className="space-y-3 pt-2">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-display text-lg font-semibold text-slate-900">
                    Level {activeMeta.level} Capstone Projects (+50 pts each)
                  </h3>
                  <span className="text-xs text-slate-500">
                    {levelDone === levelExps.length
                      ? 'Unlocked — build, simulate, and pass the final check inside each project!'
                      : `Complete all ${levelExps.length} Level ${activeMeta.level} experiments (${levelDone}/${levelExps.length}) to unlock.`}
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {levelProjects.map((proj) => {
                    const allLevelExpsDone = levelDone === levelExps.length && levelExps.length > 0;
                    const projDone = progress.completedProjects.includes(proj.id);
                    const unlocked = allLevelExpsDone || isAdmin;
                    const earlyCompletion = projDone && !allLevelExpsDone;
                    return (
                      <div
                        key={proj.id}
                        className={`bg-white border rounded-2xl p-5 flex flex-col justify-between gap-4 ${
                          earlyCompletion
                            ? 'border-amber-300 bg-amber-50/40'
                            : projDone
                              ? 'border-emerald-300'
                              : unlocked
                                ? 'border-slate-200 hover:border-sky-400'
                                : 'border-slate-200 bg-slate-50/70 opacity-85'
                        }`}
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="font-semibold text-sky-800">
                              Level {proj.level} Project · +{proj.points} pts
                            </span>
                            {earlyCompletion ? (
                              <span className="inline-flex items-center gap-1 font-medium text-amber-800">
                                Marked early
                              </span>
                            ) : projDone ? (
                              <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Completed
                              </span>
                            ) : unlocked ? (
                              <span className="font-medium text-emerald-700">
                                Live sim ready
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-slate-500">
                                <Lock className="w-3.5 h-3.5" />
                                Locked
                              </span>
                            )}
                          </div>
                          <h4 className="font-display text-base font-semibold text-slate-900">
                            {proj.title}
                          </h4>
                          <ul className="space-y-1 text-xs text-slate-600">
                            {proj.requirements.map((req) => (
                              <li key={req} className="flex items-start gap-2">
                                <CheckCircle2
                                  className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${
                                    projDone ? 'text-emerald-600' : 'text-slate-400'
                                  }`}
                                />
                                <span>{req}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                          {earlyCompletion ? (
                            <>
                              <span className="text-[11px] text-amber-900">
                                Marked complete before finishing Level {proj.level}.
                              </span>
                              <button
                                type="button"
                                onClick={() => void handleResetProject(proj.id, proj.points)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 bg-amber-100 text-amber-900 border border-amber-300 hover:bg-amber-200 transition-colors"
                              >
                                <RotateCcw className="w-3.5 h-3.5" />
                                Reset (−{proj.points} pts)
                              </button>
                            </>
                          ) : projDone ? (
                            <>
                              <span className="text-[11px] text-emerald-800 font-medium">
                                Verified &amp; completed (+{proj.points} pts)
                              </span>
                              <button
                                type="button"
                                onClick={() => setActiveProjectId(proj.id)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 transition-colors"
                              >
                                <Play className="w-3 h-3 fill-current" />
                                Review Project
                              </button>
                            </>
                          ) : unlocked ? (
                            <>
                              <span className="text-[11px] text-slate-500">
                                {isAdmin && !allLevelExpsDone
                                  ? 'ADMIN PREVIEW — opens without unlocking records.'
                                  : 'Build, run, and finish tasks inside the project to complete.'}
                              </span>
                              <button
                                type="button"
                                onClick={() => setActiveProjectId(proj.id)}
                                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 transition-colors ${
                                  isAdmin && !allLevelExpsDone
                                    ? 'bg-amber-600 text-white hover:bg-amber-700'
                                    : 'bg-sky-700 text-white hover:bg-sky-800'
                                }`}
                              >
                                {isAdmin && !allLevelExpsDone ? (
                                  <Eye className="w-3 h-3" />
                                ) : (
                                  <Play className="w-3 h-3 fill-current" />
                                )}
                                {isAdmin && !allLevelExpsDone ? 'Admin Preview' : 'Start Project'}
                              </button>
                            </>
                          ) : (
                            <>
                              <span className="text-[11px] text-slate-500">
                                Finish all {levelExps.length} Level {proj.level} experiments first.
                              </span>
                              <button
                                type="button"
                                disabled
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 bg-slate-200 text-slate-500 cursor-not-allowed"
                              >
                                <Lock className="w-3 h-3" />
                                Finish Level {proj.level} ({levelDone}/{levelExps.length})
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          );
        })()}

        {/* Simulator Coverage Status */}
        <section className="bg-white border border-emerald-200 rounded-2xl p-6 space-y-4">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
            <div>
              <h2 className="font-display text-lg font-semibold text-slate-900">
                All 60 Arduino Uno Experiments Run Live
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                Every curriculum component—including Seven-Segment, 4×4 Keypad, 74HC595, L298N, Stepper + ULN2003, DS3231 RTC, MicroSD, DHT22, LDR slider, SSD1306 OLED, Wire/SPI, and hardware interrupts—is now built into the browser simulator.
              </p>
            </div>
          </div>
          {SIMULATOR_GAPS.length > 0 && (
            <div className="overflow-x-auto border-t border-slate-100 pt-3">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2 pr-4 font-semibold">Optional Extra Part</th>
                    <th className="py-2 pr-4 font-semibold">Where</th>
                    <th className="py-2 pr-4 font-semibold">Status</th>
                    <th className="py-2 font-semibold">Note</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {SIMULATOR_GAPS.map((gap) => (
                    <tr key={gap.partName}>
                      <td className="py-2 pr-4 font-medium text-slate-900 whitespace-nowrap">{gap.partName}</td>
                      <td className="py-2 pr-4 text-slate-600 whitespace-nowrap">{gap.usedIn}</td>
                      <td className="py-2 pr-4 whitespace-nowrap">
                        <span className="font-semibold text-slate-600">
                          Wiring layout
                        </span>
                      </td>
                      <td className="py-2 text-slate-600">{gap.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Privacy & Data Controls */}
        <section className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200 text-xs text-slate-500">
          <span>
            No ads · No analytics tracking · No public profiles · Parents can delete data here anytime or email{' '}
            <a
              href="mailto:electrolab360@gmail.com?subject=Delete%20child%20learning%20data"
              className="text-sky-700 hover:underline font-medium"
            >
              electrolab360@gmail.com
            </a>
            .
          </span>
          <button
            type="button"
            onClick={() => setShowDeleteConfirm(true)}
            className="inline-flex items-center gap-1.5 text-red-700 hover:underline font-medium"
          >
            <Trash2 className="w-3.5 h-3.5" />
            {effectiveProfile.isMinor ? "Delete child's learning data" : 'Delete my learning profile & progress'}
          </button>
        </section>
      </main>

      {showGuide && <UserGuide mode={effectiveProfile.learningMode} onClose={() => setShowGuide(false)} />}
      {showCert && (
        <CertificatePreview
          profile={effectiveProfile}
          progress={progress}
          isAdmin={isAdmin}
          initialKey={certInitialKey}
          onCertificateIssued={handleCertificateIssued}
          onOpenVerify={(certId) => {
            setShowCert(false);
            onOpenVerify(certId);
          }}
          onClose={() => setShowCert(false)}
        />
      )}

      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 max-w-sm w-full space-y-4">
            <h3 className="font-display text-lg font-semibold text-slate-900">
              Delete learning data?
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              This permanently removes your Arduino Learning profile, points, and quiz progress. Your regular ElectroLab 360 projects will not be deleted.
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(false)}
                className="px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void handleDeleteProfile()}
                className="px-4 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg"
              >
                Delete Data
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
