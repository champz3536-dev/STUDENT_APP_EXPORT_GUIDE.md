import React, { useState } from 'react';
import { Download, ExternalLink, Monitor, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, isAndroid, isInIframe, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [installing, setInstalling] = useState(false);
  const [installNotice, setInstallNotice] = useState<string | null>(null);

  if (isInstalled) {
    return null;
  }

  const triggerInstall = async () => {
    setInstallNotice(null);
    setInstalling(true);
    try {
      const accepted = await install();
      if (!accepted) {
        setInstallNotice('Installation was cancelled or not completed. You can try again or use your browser menu.');
      } else {
        setShowGuide(false);
      }
    } finally {
      setInstalling(false);
    }
  };

  const handleClick = () => {
    setInstallNotice(null);
    if (isInstallable) {
      void triggerInstall();
    } else {
      setShowGuide(true);
    }
  };

  const currentUrl = typeof window !== 'undefined' ? window.location.href : '/';

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        disabled={installing}
        title="Install ElectroLab 360 on your desktop, laptop, or phone"
        className={`inline-flex items-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50 hover:bg-sky-100 text-sky-800 font-medium transition-colors whitespace-nowrap shrink-0 disabled:opacity-60 ${
          compact ? 'px-2.5 py-1.5 text-xs' : 'px-3 py-1.5 text-xs sm:text-sm'
        }`}
      >
        <Download className="w-3.5 h-3.5 shrink-0" />
        <span>{installing ? 'Installing...' : compact ? 'Install' : 'Install App'}</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-[2px] p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Install ElectroLab 360 App"
        >
          <div className="w-full max-w-md rounded-2xl bg-white border border-slate-200 shadow-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-sky-700 text-white flex items-center justify-center shrink-0">
                  <Download className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-display text-base font-semibold text-slate-900">
                    Install ElectroLab 360
                  </h3>
                  <p className="text-xs text-slate-500">
                    Open right from your Desktop or Home Screen
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close install instructions"
                className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs text-slate-700">
              {isInstallable && (
                <div className="p-3.5 rounded-xl bg-sky-50 border border-sky-200 space-y-2.5">
                  <p className="font-semibold text-sky-950">
                    Ready for one-click install on this device
                  </p>
                  <button
                    type="button"
                    disabled={installing}
                    onClick={() => void triggerInstall()}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-lg disabled:opacity-60"
                  >
                    <Download className="w-3.5 h-3.5" />
                    {installing ? 'Opening installer...' : 'Install ElectroLab 360 Now'}
                  </button>
                </div>
              )}

              {isInIframe && !isInstallable && (
                <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-300 space-y-2.5 text-amber-950">
                  <p className="font-semibold">
                    Open in a direct browser tab to install
                  </p>
                  <p className="leading-relaxed">
                    Browsers block app installation inside preview frames. Open ElectroLab 360 in its own browser tab, then click <strong>Install</strong> (or the install icon in the address bar).
                  </p>
                  <a
                    href={currentUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-amber-700 hover:bg-amber-800 rounded-lg"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Open in New Tab to Install
                  </a>
                </div>
              )}

              {installNotice && (
                <p className="text-[11px] text-amber-900 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                  {installNotice}
                </p>
              )}

              {isIOS ? (
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <p className="font-semibold text-slate-900 flex items-center gap-1.5">
                    <Smartphone className="w-4 h-4 text-sky-700" />
                    iPhone / iPad (Safari)
                  </p>
                  <ol className="list-decimal list-inside space-y-1">
                    <li>Tap the <strong>Share</strong> icon in Safari&rsquo;s toolbar.</li>
                    <li>Scroll down and tap <strong>Add to Home Screen</strong>.</li>
                    <li>Tap <strong>Add</strong> to place the ElectroLab icon on your screen.</li>
                  </ol>
                </div>
              ) : isAndroid ? (
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <p className="font-semibold text-slate-900 flex items-center gap-1.5">
                    <Smartphone className="w-4 h-4 text-sky-700" />
                    Android (Chrome / Edge)
                  </p>
                  <ol className="list-decimal list-inside space-y-1">
                    <li>Tap the <strong>three dots (⋮)</strong> menu in the browser.</li>
                    <li>Tap <strong>Install app</strong> or <strong>Add to Home screen</strong>.</li>
                    <li>Confirm to launch ElectroLab 360 like a regular app.</li>
                  </ol>
                </div>
              ) : (
                <>
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                    <p className="font-semibold text-slate-900 flex items-center gap-1.5">
                      <Monitor className="w-4 h-4 text-sky-700" />
                      Windows / Mac / Chromebook (Chrome or Edge)
                    </p>
                    <ol className="list-decimal list-inside space-y-1">
                      <li>Make sure this app is open in its own browser tab (not a preview frame).</li>
                      <li>Click the <strong>Install</strong> icon on the right side of the address bar, or open menu <strong>⋮ → Cast, save, and share → Install ElectroLab 360</strong>.</li>
                      <li>It adds a desktop shortcut and runs in its own window.</li>
                    </ol>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                    <p className="font-semibold text-slate-900 flex items-center gap-1.5">
                      <Smartphone className="w-4 h-4 text-sky-700" />
                      Phone / Tablet
                    </p>
                    <p>
                      Open in <strong>Safari</strong> (iPhone/iPad: Share → Add to Home Screen) or <strong>Chrome</strong> (Android: ⋮ → Install app).
                    </p>
                  </div>
                </>
              )}

              <p className="text-[11px] text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
                Updates automatically: whenever changes are approved and published to the student site, the installed app updates itself when opened online.
              </p>
            </div>

            <div className="px-5 py-3 border-t border-slate-200 bg-slate-50 flex justify-end">
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
