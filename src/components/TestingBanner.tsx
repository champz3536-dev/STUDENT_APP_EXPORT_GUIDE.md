import { FlaskConical } from 'lucide-react';

/**
 * Show the amber TESTING SITE banner only on testing/preview/local hosts.
 * On the live student domain (e.g. electrolab360.ai.studio) it automatically hides.
 */
export function isTestingHost(): boolean {
  if (typeof window === 'undefined') return false;
  const host = window.location.hostname.toLowerCase();
  if (!host) return false;
  return (
    host.includes('ais-dev-') ||
    host.includes('ais-pre-') ||
    host.includes('localhost') ||
    host.includes('127.0.0.1')
  );
}

export function TestingBanner() {
  if (!isTestingHost()) return null;

  return (
    <div
      role="status"
      className="w-full bg-amber-500 text-slate-950 border-b border-amber-600/40 px-4 py-1.5 text-center text-xs font-bold tracking-wide flex items-center justify-center gap-2 shrink-0 print:hidden z-40"
    >
      <FlaskConical className="w-3.5 h-3.5 shrink-0" />
      <span>TESTING SITE</span>
      <span className="font-medium opacity-90 hidden sm:inline">
        — Isolated testing database · Shared login accounts are never modified
      </span>
    </div>
  );
}
