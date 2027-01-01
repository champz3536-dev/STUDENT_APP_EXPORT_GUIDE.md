import React, { useState } from 'react';
import { Download, Monitor, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, isAndroid, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = () => {
    if (isInstallable) {
      void install();
    } else {
      setShowGuide(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        title="Install ElectroLab 360 on your desktop, laptop, or phone"
        className={`inline-flex items-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50 hover:bg-sky-100 text-sky-800 font-medium transition-colors whitespace-nowrap shrink-0 ${
          compact ? 'px-2.5 py-1.5 text-xs' : 'px-3 py-1.5 text-xs sm:text-sm'
        }`}
      >
        <Download className="w-3.5 h-3.5 shrink-0" />
        <span>{compact ? 'Install' : 'Install App'}</span>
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
                      <li>Open this page in its own browser tab (not inside a preview frame).</li>
                      <li>Click the <strong>Install</strong> icon on the right side of the address bar (or open menu <strong>⋮ → Cast, save, and share → Install ElectroLab 360</strong>).</li>
                      <li>It will add a desktop shortcut and run in its own app window.</li>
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
                Updates automatically: whenever new changes are approved and published to the student site, the installed app updates itself the next time you open it online.
              </p>
            </div>

            <div className="px-5 py-3 border-t border-slate-200 bg-slate-50 flex justify-end">
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="px-4 py-2 text-xs font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-lg"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
