import { Ban, LogOut, ShieldAlert, ShieldCheck } from 'lucide-react';
import { ADMIN_EMAIL, TESTING_SITE } from '../lib/testingConfig';

interface AccessRestrictedProps {
  email: string;
  isBlocked: boolean;
  blockReason: string | null;
  onRetry: () => void;
  onSignOut: () => void;
  onOpenVerify: () => void;
}

export function AccessRestricted({
  email,
  isBlocked,
  blockReason,
  onRetry,
  onSignOut,
  onOpenVerify,
}: AccessRestrictedProps) {
  return (
    <div className="flex-1 bg-slate-50 flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-8 shadow-xs space-y-5 text-center">
        <div
          className={`w-12 h-12 rounded-2xl mx-auto flex items-center justify-center ${
            isBlocked
              ? 'bg-red-50 border border-red-200 text-red-700'
              : 'bg-amber-50 border border-amber-200 text-amber-800'
          }`}
        >
          {isBlocked ? <Ban className="w-6 h-6" /> : <ShieldAlert className="w-6 h-6" />}
        </div>

        <div className="space-y-2">
          <h1 className="font-display text-2xl font-semibold text-slate-900">
            {isBlocked
              ? TESTING_SITE
                ? 'Account blocked on testing site'
                : 'Account blocked'
              : TESTING_SITE
                ? 'Tester access required'
                : 'Administrator approval required'}
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            {isBlocked ? (
              TESTING_SITE ? (
                <>
                  Your account (<strong className="text-slate-900">{email}</strong>) has been blocked from this testing database only. Your student-site login account has not been modified.
                </>
              ) : (
                <>
                  Your account (<strong className="text-slate-900">{email}</strong>) has been blocked by the administrator ({ADMIN_EMAIL}).
                </>
              )
            ) : TESTING_SITE ? (
              <>
                This testing site is restricted to the administrator (<strong className="text-slate-900">{ADMIN_EMAIL}</strong>) and approved testers. Your account (<strong className="text-slate-900">{email}</strong>) is not on the tester list yet.
              </>
            ) : (
              <>
                Access is managed by the administrator (<strong className="text-slate-900">{ADMIN_EMAIL}</strong>). Your account (<strong className="text-slate-900">{email}</strong>) currently does not have access.
              </>
            )}
          </p>
          {isBlocked && blockReason && (
            <p className="text-xs text-red-800 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              Reason: {blockReason}
            </p>
          )}
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-2">
          <button
            type="button"
            onClick={onRetry}
            className="w-full sm:w-auto px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg"
          >
            Check again
          </button>
          <button
            type="button"
            onClick={onSignOut}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>

        <div className="pt-3 border-t border-slate-100">
          <button
            type="button"
            onClick={onOpenVerify}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-700 hover:text-sky-800 hover:underline"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            Check a certificate ID
          </button>
        </div>
      </div>
    </div>
  );
}
