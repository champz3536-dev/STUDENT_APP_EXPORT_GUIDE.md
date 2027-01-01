import { useState } from 'react';
import {
  AlertCircle,
  Award,
  CheckCircle2,
  ExternalLink,
  Eye,
  Lock,
  Printer,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  ALL_EXPERIMENTS,
  LEARNING_LEVELS,
  LEVEL_PROJECTS,
  TOTAL_EXPERIMENTS_COUNT,
  TOTAL_PROJECTS_COUNT,
} from '../../data/learningCurriculum';
import { authedFetch } from '../../lib/apiClient';
import {
  computeTierPoints,
  formatSchoolForCertificate,
  type CertTierKey,
} from '../../lib/testingConfig';
import type { LearnerProfile, LearnerProgress } from '../../types/learning';

interface CertificatePreviewProps {
  profile: LearnerProfile;
  progress: LearnerProgress;
  isAdmin: boolean;
  initialKey?: CertTierKey;
  onCertificateIssued?: (tier: CertTierKey, certId: string, issuedAtIso: string) => void;
  onOpenVerify: (certId?: string) => void;
  onClose: () => void;
}

interface CertMeta {
  key: CertTierKey;
  tabLabel: string;
  ribbon: string;
  title: string;
  levelLabel: string;
  description: string;
  expDone: number;
  expTotal: number;
  projDone: number;
  projTotal: number;
  earnedPoints: number;
  maxPoints: number;
  unlocked: boolean;
  issuedCertId: string | null;
  issuedDateIso: string | null;
  accentBorder: string;
  accentInner: string;
  accentText: string;
  sealPrimary: string;
  sealSecondary: string;
}

function DiplomaSeal({ primary, secondary }: { primary: string; secondary: string }) {
  return (
    <svg viewBox="0 0 88 88" className="w-16 h-16 mx-auto drop-shadow-xs print:w-16 print:h-16" aria-hidden="true">
      <path d="M 32 58 L 24 84 L 36 77 L 41 85 L 44 60 Z" fill={secondary} />
      <path d="M 56 58 L 64 84 L 52 77 L 47 85 L 44 60 Z" fill={primary} />
      <circle cx="44" cy="36" r="28" fill={primary} stroke={secondary} strokeWidth="2.5" strokeDasharray="5 2.5" />
      <circle cx="44" cy="36" r="22" fill="#fffdf7" stroke={primary} strokeWidth="1.5" />
      <circle cx="44" cy="36" r="18.5" fill={primary} opacity="0.12" />
      <path
        d="M44 21 L48.2 30.2 L58.2 31.3 L50.8 38.1 L52.8 48 L44 43 L35.2 48 L37.2 38.1 L29.8 31.3 L39.8 30.2 Z"
        fill={primary}
      />
    </svg>
  );
}

function formatDate(isoOrDate: string | Date): string {
  const d = typeof isoOrDate === 'string' ? new Date(isoOrDate) : isoOrDate;
  if (Number.isNaN(d.getTime())) return '—';
  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(d);
}

export function CertificatePreview({
  profile,
  progress,
  isAdmin,
  initialKey = 'ALL',
  onCertificateIssued,
  onOpenVerify,
  onClose,
}: CertificatePreviewProps) {
  const [selectedKey, setSelectedKey] = useState<CertTierKey>(initialKey);
  const [issuingTier, setIssuingTier] = useState<CertTierKey | null>(null);
  const [issueError, setIssueError] = useState<string | null>(null);
  const [localIssued, setLocalIssued] = useState<Record<string, { id: string; date: string }>>({});

  const schoolDisplay = formatSchoolForCertificate(profile.school);

  const levelCerts: CertMeta[] = LEARNING_LEVELS.map((lvl) => {
    const exps = ALL_EXPERIMENTS.filter((e) => e.level === lvl.level);
    const projs = LEVEL_PROJECTS.filter((p) => p.level === lvl.level);
    const expDone = exps.filter((e) => progress.completedExperiments.includes(e.id)).length;
    const projDone = projs.filter((p) => progress.completedProjects.includes(p.id)).length;
    const unlocked = expDone >= exps.length && projDone >= projs.length;
    const key = `L${lvl.level}` as CertTierKey;

    const storedId = localIssued[key]?.id ?? progress.certificateIds?.[key] ?? null;
    const storedDate = localIssued[key]?.date ?? progress.certificateIssuedDates?.[key] ?? null;

    const earnedPoints = computeTierPoints(
      key,
      progress.completedExperiments,
      progress.completedTasks,
      progress.completedProjects
    );

    const theme =
      lvl.level === 1
        ? {
            accentBorder: 'border-emerald-800',
            accentInner: 'border-amber-500/70',
            accentText: 'text-emerald-900',
            sealPrimary: '#047857',
            sealSecondary: '#d97706',
          }
        : lvl.level === 2
          ? {
              accentBorder: 'border-sky-800',
              accentInner: 'border-amber-500/70',
              accentText: 'text-sky-900',
              sealPrimary: '#0369a1',
              sealSecondary: '#d97706',
            }
          : lvl.level === 3
            ? {
                accentBorder: 'border-indigo-900',
                accentInner: 'border-amber-500/70',
                accentText: 'text-indigo-900',
                sealPrimary: '#3730a3',
                sealSecondary: '#d97706',
              }
            : {
                accentBorder: 'border-amber-800',
                accentInner: 'border-slate-700/60',
                accentText: 'text-amber-900',
                sealPrimary: '#92400e',
                sealSecondary: '#1e293b',
              };

    return {
      key,
      tabLabel: `Level ${lvl.level}: ${lvl.title}`,
      ribbon: `Level ${lvl.level} Achievement`,
      title: `Arduino ${lvl.title} Certificate`,
      levelLabel: `${lvl.title} · ${lvl.range}`,
      description: `has successfully completed all ${exps.length} hands-on ${lvl.title} Arduino experiments and ${projs.length} capstone projects (${lvl.range}).`,
      expDone,
      expTotal: exps.length,
      projDone,
      projTotal: projs.length,
      earnedPoints,
      maxPoints: 475,
      unlocked,
      issuedCertId: storedId,
      issuedDateIso: storedDate,
      ...theme,
    };
  });

  const allExpDone = progress.completedExperiments.length;
  const allProjDone = progress.completedProjects.length;
  const masterUnlocked =
    allExpDone >= TOTAL_EXPERIMENTS_COUNT && allProjDone >= TOTAL_PROJECTS_COUNT;

  const masterStoredId =
    localIssued.ALL?.id ?? progress.certificateIds?.ALL ?? progress.certificateId ?? null;
  const masterStoredDate =
    localIssued.ALL?.date ??
    progress.certificateIssuedDates?.ALL ??
    (progress.certificateIssuedAt ? progress.certificateIssuedAt.toDate().toISOString() : null);

  const masterCert: CertMeta = {
    key: 'ALL',
    tabLabel: 'Master Certificate',
    ribbon: 'Master Course Diploma',
    title: 'Learning with Arduino',
    levelLabel: 'All 4 Levels · Complete Track',
    description: `has completed all ${TOTAL_EXPERIMENTS_COUNT} hands-on Arduino experiments and ${TOTAL_PROJECTS_COUNT} capstone projects across Beginner, Basic, Intermediate, and Advanced levels.`,
    expDone: allExpDone,
    expTotal: TOTAL_EXPERIMENTS_COUNT,
    projDone: allProjDone,
    projTotal: TOTAL_PROJECTS_COUNT,
    earnedPoints: computeTierPoints(
      'ALL',
      progress.completedExperiments,
      progress.completedTasks,
      progress.completedProjects
    ),
    maxPoints: 1900,
    unlocked: masterUnlocked,
    issuedCertId: masterStoredId,
    issuedDateIso: masterStoredDate,
    accentBorder: 'border-slate-900',
    accentInner: 'border-amber-500',
    accentText: 'text-slate-900',
    sealPrimary: '#0f172a',
    sealSecondary: '#b45309',
  };

  const allCerts: CertMeta[] = [...levelCerts, masterCert];
  const active = allCerts.find((c) => c.key === selectedKey) ?? masterCert;
  const unlockedCount = allCerts.filter((c) => c.unlocked).length;

  // Admin can preview all certificates marked ADMIN PREVIEW without unlocking or creating records.
  // Students see ONLY a locked card until completed.
  const showDiplomaCanvas = isAdmin || (active.unlocked && Boolean(active.issuedCertId));
  const isAdminPreviewOnly = isAdmin && !active.unlocked;

  const handleIssueCertificate = async (tier: CertTierKey) => {
    setIssueError(null);
    setIssuingTier(tier);
    try {
      const res = await authedFetch('/api/certificates/issue', {
        method: 'POST',
        body: JSON.stringify({ tier }),
      });
      const data = await res.json();
      if (!res.ok) {
        setIssueError(data.error || 'Could not issue certificate ID.');
        return;
      }
      const certId = String(data.certificate?.certificateId ?? '');
      const issuedAt = String(data.certificate?.issuedAt ?? new Date().toISOString());
      if (certId) {
        setLocalIssued((prev) => ({ ...prev, [tier]: { id: certId, date: issuedAt } }));
        onCertificateIssued?.(tier, certId, issuedAt);
      }
    } catch {
      setIssueError('Could not reach the server to create your certificate ID.');
    } finally {
      setIssuingTier(null);
    }
  };

  const displayDate = isAdminPreviewOnly
    ? formatDate(new Date())
    : active.issuedDateIso
      ? formatDate(active.issuedDateIso)
      : formatDate(new Date());

  const displayPoints = isAdminPreviewOnly ? active.maxPoints : active.earnedPoints;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-[2px] flex items-center justify-center p-4 print:static print:bg-white print:p-0 print:backdrop-blur-none"
      role="dialog"
      aria-modal="true"
      aria-label="ElectroLab 360 Certificates"
    >
      <div className="bg-white border border-slate-200 rounded-2xl shadow-2xl max-w-5xl w-full max-h-[94vh] flex flex-col overflow-hidden print:shadow-none print:border-0 print:max-w-none print:max-h-none print:rounded-none">
        {/* Modal Header (hidden on print) */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4 shrink-0 print:hidden">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 flex items-center justify-center shrink-0">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-display text-lg font-semibold text-slate-900 leading-tight">
                  Certificates ({unlockedCount} / {allCerts.length} earned)
                </h2>
                {isAdmin && (
                  <span className="px-2 py-0.5 rounded bg-amber-100 border border-amber-300 text-[10px] font-bold uppercase tracking-wider text-amber-950">
                    Admin Preview Enabled
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500">
                {isAdmin
                  ? 'Inspect all 5 certificate layouts without unlocking or saving any records.'
                  : 'Complete a level or the full course to unlock your certificate and generate its public verification ID.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close certificates"
            className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5 print:p-0 print:overflow-visible">
          {/* 5 Certificate Tabs (hidden on print) */}
          <div className="flex flex-wrap gap-2 print:hidden" role="tablist" aria-label="Certificate tiers">
            {allCerts.map((cert) => {
              const isActive = cert.key === active.key;
              return (
                <button
                  key={cert.key}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => {
                    setSelectedKey(cert.key);
                    setIssueError(null);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                    isActive
                      ? 'bg-slate-900 border-slate-900 text-white'
                      : cert.unlocked
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900 hover:bg-emerald-100'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {cert.unlocked ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  ) : isAdmin ? (
                    <Eye className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  ) : (
                    <Lock className="w-3 h-3 opacity-70 shrink-0" />
                  )}
                  {cert.tabLabel}
                </button>
              );
            })}
          </div>

          {issueError && (
            <div role="alert" className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 flex items-start gap-2 print:hidden">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-600 mt-0.5" />
              <span>{issueError}</span>
            </div>
          )}

          {/* Student LOCKED CARD (until level/course is completed) */}
          {!isAdmin && !active.unlocked && (
            <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-10 text-center space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-slate-200 text-slate-600 mx-auto flex items-center justify-center">
                <Lock className="w-7 h-7" />
              </div>
              <div className="space-y-1.5">
                <h3 className="font-display text-xl font-semibold text-slate-900">
                  {active.title} — Locked
                </h3>
                <p className="text-sm text-slate-600 max-w-md mx-auto">
                  Complete all experiments and capstone projects for this {active.key === 'ALL' ? 'course' : 'level'} to unlock your certificate and generate its unique public verification ID.
                </p>
              </div>
              <div className="max-w-sm mx-auto grid grid-cols-2 gap-3 text-xs bg-white border border-slate-200 rounded-xl p-4 tabular-nums">
                <div>
                  <p className="text-slate-500">Experiments</p>
                  <p className="font-display text-lg font-bold text-slate-900">
                    {active.expDone} / {active.expTotal}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">Capstone Projects</p>
                  <p className="font-display text-lg font-bold text-slate-900">
                    {active.projDone} / {active.projTotal}
                  </p>
                </div>
              </div>
              <p className="text-xs text-slate-500 tabular-nums">
                Points earned so far for this tier: <strong>{active.earnedPoints} / {active.maxPoints} pts</strong>
              </p>
            </div>
          )}

          {/* Student COMPLETED, ready to generate ID */}
          {!isAdmin && active.unlocked && !active.issuedCertId && (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-8 text-center space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-800 mx-auto flex items-center justify-center">
                <ShieldCheck className="w-7 h-7" />
              </div>
              <div className="space-y-1.5">
                <h3 className="font-display text-xl font-semibold text-emerald-950">
                  Congratulations! {active.title} is unlocked
                </h3>
                <p className="text-sm text-emerald-900 max-w-md mx-auto">
                  Click below to create your unique Certificate ID and save it to the public verification page. Your score for this tier is <strong>{active.earnedPoints} pts</strong>.
                </p>
              </div>
              <button
                type="button"
                disabled={issuingTier === active.key}
                onClick={() => void handleIssueCertificate(active.key)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60"
              >
                <Award className="w-4 h-4" />
                {issuingTier === active.key ? 'Creating Certificate ID...' : 'Generate Certificate ID'}
              </button>
            </div>
          )}

          {/* Printable One-Page Landscape Diploma Canvas */}
          {showDiplomaCanvas && (
            <>
              <div
                className={`rounded-xl border p-3.5 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2 print:hidden ${
                  isAdminPreviewOnly
                    ? 'bg-amber-50 border-amber-300 text-amber-950'
                    : 'bg-emerald-50 border-emerald-200 text-emerald-950'
                }`}
              >
                <p className="font-semibold flex items-center gap-1.5">
                  {isAdminPreviewOnly ? (
                    <>
                      <Eye className="w-4 h-4 text-amber-700 shrink-0" />
                      ADMIN PREVIEW — No records are unlocked and no certificate ID is created.
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
                      Certificate verified &amp; ready to print as a single landscape page.
                    </>
                  )}
                </p>
                {active.issuedCertId && (
                  <button
                    type="button"
                    onClick={() => onOpenVerify(active.issuedCertId!)}
                    className="inline-flex items-center gap-1 font-semibold underline hover:opacity-80 whitespace-nowrap"
                  >
                    Public check page
                    <ExternalLink className="w-3 h-3" />
                  </button>
                )}
              </div>

              <div
                id="certificate-print-root"
                className={`certificate-landscape relative rounded-xl border-[6px] p-2 bg-[#fffdf7] shadow-inner print:shadow-none print:rounded-none ${active.accentBorder}`}
              >
                <div className={`relative h-full border-2 ${active.accentInner} rounded-lg px-8 sm:px-12 py-7 sm:py-8 text-center flex flex-col justify-between overflow-hidden`}>
                  {/* Ornamental corner brackets */}
                  <span className="absolute top-2 left-2 w-6 h-6 border-t-2 border-l-2 border-amber-600/80" aria-hidden="true" />
                  <span className="absolute top-2 right-2 w-6 h-6 border-t-2 border-r-2 border-amber-600/80" aria-hidden="true" />
                  <span className="absolute bottom-2 left-2 w-6 h-6 border-b-2 border-l-2 border-amber-600/80" aria-hidden="true" />
                  <span className="absolute bottom-2 right-2 w-6 h-6 border-b-2 border-r-2 border-amber-600/80" aria-hidden="true" />

                  {/* ADMIN PREVIEW watermark */}
                  {isAdminPreviewOnly && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none select-none absolute inset-0 flex items-center justify-center -rotate-12"
                    >
                      <span className="font-display text-5xl sm:text-6xl font-bold tracking-[0.2em] text-amber-900/[0.10] uppercase">
                        Admin Preview
                      </span>
                    </div>
                  )}

                  <div className="relative z-10 space-y-2.5">
                    <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-amber-700">
                      ElectroLab 360 Academy · {active.ribbon}
                    </p>

                    <DiplomaSeal primary={active.sealPrimary} secondary={active.sealSecondary} />

                    <div className="space-y-0.5">
                      <h3 className={`font-display text-3xl sm:text-[2.2rem] font-bold tracking-tight ${active.accentText}`}>
                        {active.title}
                      </h3>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-500">
                        {active.levelLabel}
                      </p>
                    </div>

                    <p className="text-sm text-slate-600 italic pt-1">
                      This proudly certifies that
                    </p>

                    <div>
                      <p className="font-display text-3xl sm:text-[2.1rem] font-semibold text-slate-900 border-b-2 border-amber-500/80 inline-block px-8 pb-1">
                        {profile.fullName}
                      </p>
                      {schoolDisplay && (
                        <p className="text-xs font-semibold text-slate-700 mt-2">
                          School / Institute: {schoolDisplay}
                        </p>
                      )}
                      <p className="text-[11.5px] font-medium text-slate-500 mt-1">
                        Track: {profile.learningMode === 'junior' ? 'Junior (Blocks)' : 'Standard (Arduino C++)'}
                      </p>
                    </div>

                    <p className="text-xs sm:text-sm text-slate-700 max-w-2xl mx-auto leading-relaxed pt-0.5">
                      {active.description}
                    </p>
                  </div>

                  {/* Footer row: Issuer, Date & Points, Verification ID */}
                  <div className="relative z-10 pt-5 mt-4 border-t border-amber-200/80 grid grid-cols-3 gap-6 items-end text-xs">
                    <div className="space-y-1">
                      <p className="font-display font-semibold text-sm text-slate-900 border-b border-slate-300 pb-1 mx-2">
                        Issued by ElectroLab 360
                      </p>
                      <p className="text-[10px] uppercase tracking-wider text-slate-500">
                        Official Testing Site Record
                      </p>
                    </div>

                    <div className="space-y-1">
                      <p className="font-semibold text-slate-900 tabular-nums">
                        {displayDate}
                      </p>
                      <p className="text-[10px] uppercase tracking-wider text-slate-500 tabular-nums">
                        Date Issued · {displayPoints} pts
                      </p>
                    </div>

                    <div className="space-y-1">
                      <p className="font-mono font-semibold text-slate-900 text-[11px] border-b border-slate-300 pb-1 mx-2 tabular-nums">
                        {active.issuedCertId ?? 'ADMIN PREVIEW (NOT ISSUED)'}
                      </p>
                      <p className="text-[10px] uppercase tracking-wider text-slate-500">
                        Verification ID
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer Actions (hidden on print) */}
        <div className="px-6 py-3.5 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-slate-50 shrink-0 print:hidden">
          <button
            type="button"
            onClick={() => onOpenVerify(active.issuedCertId ?? undefined)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-700 hover:text-sky-800 hover:underline"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            Open public certificate check page
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-200/70 rounded-lg"
            >
              Close
            </button>
            {showDiplomaCanvas && (
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-lg"
              >
                <Printer className="w-3.5 h-3.5" />
                Print / Save Landscape PDF
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
