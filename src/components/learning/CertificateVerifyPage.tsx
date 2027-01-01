import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Award,
  CheckCircle2,
  Search,
  ShieldCheck,
  XCircle,
} from 'lucide-react';

interface VerifiedCertificate {
  certificateId: string;
  recipientName: string;
  title: string;
  tier: string;
  levelLabel: string;
  schoolDisplay: string;
  totalPoints: number;
  issuedBy: string;
  issuedAt: string | null;
  status: string;
  testingSite: boolean;
}

interface CertificateVerifyPageProps {
  initialCertId?: string;
  onBack: () => void;
}

function formatIssuedDate(raw: string | null): string {
  if (!raw) return '—';
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return '—';
  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(d);
}

export function CertificateVerifyPage({
  initialCertId = '',
  onBack,
}: CertificateVerifyPageProps) {
  const [certIdInput, setCertIdInput] = useState(initialCertId);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    valid: boolean;
    certificate: VerifiedCertificate;
  } | null>(null);

  const verify = useCallback(async (id: string) => {
    const cleaned = id.trim().toUpperCase();
    if (!cleaned) {
      setError('Enter a certificate verification ID.');
      setResult(null);
      return;
    }
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch(`/api/certificates/verify/${encodeURIComponent(cleaned)}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Certificate could not be verified.');
        return;
      }
      setResult({
        valid: Boolean(data.valid),
        certificate: data.certificate as VerifiedCertificate,
      });
    } catch {
      setError('Could not reach the verification service. Try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialCertId.trim()) {
      void verify(initialCertId);
    }
  }, [initialCertId, verify]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = certIdInput.trim().toUpperCase();
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('verify', cleaned);
      window.history.replaceState({}, '', url.toString());
    } catch {
      // Ignore history API issues
    }
    void verify(cleaned);
  };

  return (
    <div className="flex-1 bg-slate-50 flex flex-col">
      <header className="bg-white border-b border-slate-200 px-6 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>
          <span className="text-slate-300">/</span>
          <h1 className="font-display text-lg font-semibold text-slate-900">
            Certificate Verification
          </h1>
        </div>
        <span className="text-xs font-medium text-slate-500 hidden sm:inline">
          Public Check · Issued by ElectroLab 360
        </span>
      </header>

      <main className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-xl bg-white border border-slate-200 rounded-2xl p-8 shadow-xs space-y-6">
          <div className="space-y-1.5">
            <div className="w-11 h-11 rounded-xl bg-sky-50 border border-sky-200 text-sky-800 flex items-center justify-center">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h2 className="font-display text-2xl font-semibold text-slate-900 pt-1">
              Verify an ElectroLab 360 Certificate
            </h2>
            <p className="text-sm text-slate-600">
              Enter the unique certificate ID printed on a completed certificate to confirm its authenticity on the testing database. No sign-in required.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={certIdInput}
                onChange={(e) => setCertIdInput(e.target.value.toUpperCase())}
                placeholder="EL360-L1-ABCD-2345"
                aria-label="Certificate ID"
                className="w-full pl-9 pr-3 py-2.5 text-sm font-mono text-slate-900 border border-slate-300 rounded-lg focus:outline-none focus:border-sky-700"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-sky-700 hover:bg-sky-800 disabled:bg-slate-300 rounded-lg whitespace-nowrap"
            >
              {loading ? 'Checking...' : 'Verify ID'}
            </button>
          </form>

          {error && (
            <div role="alert" className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800 flex items-start gap-2.5">
              <AlertCircle className="w-5 h-5 shrink-0 text-red-600 mt-0.5" />
              <div>
                <p className="font-semibold">Not verified</p>
                <p className="text-xs mt-0.5">{error}</p>
              </div>
            </div>
          )}

          {result && (
            <div
              className={`p-5 rounded-xl border space-y-4 ${
                result.valid
                  ? 'bg-emerald-50/70 border-emerald-200'
                  : 'bg-red-50/70 border-red-200'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  {result.valid ? (
                    <CheckCircle2 className="w-6 h-6 text-emerald-700 shrink-0" />
                  ) : (
                    <XCircle className="w-6 h-6 text-red-700 shrink-0" />
                  )}
                  <div>
                    <p
                      className={`font-display text-lg font-semibold ${
                        result.valid ? 'text-emerald-950' : 'text-red-950'
                      }`}
                    >
                      {result.valid ? 'Authentic Certificate' : 'Certificate Revoked'}
                    </p>
                    <p className="font-mono text-xs text-slate-600">
                      {result.certificate.certificateId}
                    </p>
                  </div>
                </div>
                <Award className={`w-6 h-6 shrink-0 ${result.valid ? 'text-emerald-700' : 'text-red-700'}`} />
              </div>

              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-white border border-slate-200/80 rounded-xl p-4">
                <div>
                  <dt className="text-slate-500">Awarded To</dt>
                  <dd className="font-semibold text-slate-900 mt-0.5">{result.certificate.recipientName}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Certificate</dt>
                  <dd className="font-semibold text-slate-900 mt-0.5">{result.certificate.title}</dd>
                </div>
                {result.certificate.schoolDisplay && (
                  <div>
                    <dt className="text-slate-500">School / Institute</dt>
                    <dd className="font-semibold text-slate-900 mt-0.5">{result.certificate.schoolDisplay}</dd>
                  </div>
                )}
                <div>
                  <dt className="text-slate-500">Track / Level</dt>
                  <dd className="font-semibold text-slate-900 mt-0.5">{result.certificate.levelLabel}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Points Earned</dt>
                  <dd className="font-semibold text-slate-900 mt-0.5 tabular-nums">{result.certificate.totalPoints} pts</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Date Issued</dt>
                  <dd className="font-semibold text-slate-900 mt-0.5">{formatIssuedDate(result.certificate.issuedAt)}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Issuer</dt>
                  <dd className="font-semibold text-slate-900 mt-0.5">Issued by {result.certificate.issuedBy}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Environment</dt>
                  <dd className="font-semibold text-amber-800 mt-0.5">
                    {result.certificate.testingSite ? 'TESTING SITE' : 'Standard'}
                  </dd>
                </div>
              </dl>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
