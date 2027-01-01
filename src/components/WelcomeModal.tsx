import { Award, CheckCircle2, Cpu, Mail, Rocket, Wrench, X } from 'lucide-react';

export interface WelcomeEmailStatus {
  sent: boolean;
  reason: string;
  recipient: string;
  name: string;
  subject: string;
  whatYouCanDo: string[];
  whatToPrepare: string[];
}

interface WelcomeModalProps {
  info: WelcomeEmailStatus;
  onClose: () => void;
  onStartLearning: () => void;
}

export function WelcomeModal({
  info,
  onClose,
  onStartLearning,
}: WelcomeModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Welcome to ElectroLab 360"
    >
      <div className="bg-white border border-slate-200 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[92vh] overflow-y-auto">
        <div className="bg-gradient-to-br from-sky-800 via-sky-700 to-emerald-700 text-white px-6 py-6 flex items-start justify-between gap-4">
          <div className="space-y-1">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-sky-100 inline-flex items-center gap-1.5">
              <Rocket className="w-3.5 h-3.5" />
              Welcome to ElectroLab 360
            </p>
            <h2 className="font-display text-2xl font-bold leading-tight">
              Hello, {info.name}!
            </h2>
            <p className="text-xs text-sky-50/90 max-w-lg leading-relaxed">
              Here is a quick overview of everything you can do in your lab and what to prepare as you build.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close welcome guide"
            className="p-1.5 text-white/80 hover:text-white hover:bg-white/15 rounded-lg shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {info.sent && (
            <div className="rounded-xl border px-3.5 py-2.5 text-xs flex items-start gap-2.5 bg-emerald-50 border-emerald-200 text-emerald-900">
              <Mail className="w-4 h-4 shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                <strong>Welcome email sent!</strong> We sent a copy of this guide to{' '}
                <span className="font-mono">{info.recipient}</span>.
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wide text-slate-900 flex items-center gap-1.5">
                <Cpu className="w-4 h-4 text-sky-700" />
                What you can do here
              </h3>
              <ul className="space-y-2 text-xs text-slate-700">
                {info.whatYouCanDo.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wide text-slate-900 flex items-center gap-1.5">
                <Wrench className="w-4 h-4 text-amber-700" />
                What you can prepare
              </h3>
              <ul className="space-y-2 text-xs text-slate-700">
                {info.whatToPrepare.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 flex items-center gap-3 text-xs text-amber-950">
            <Award className="w-5 h-5 text-amber-700 shrink-0" />
            <span>
              Complete all 15 experiments + 2 capstone projects in each level to earn <strong>4 level certificates</strong> and the <strong>Master &ldquo;Learning with Arduino&rdquo; Diploma</strong>.
            </span>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-200/70 rounded-lg"
          >
            Go to Projects
          </button>
          <button
            type="button"
            onClick={onStartLearning}
            className="px-4 py-2 text-xs font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-lg"
          >
            Open Arduino Learning
          </button>
        </div>
      </div>
    </div>
  );
}
