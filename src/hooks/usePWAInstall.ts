import { useSyncExternalStore } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

interface PWAInstallSnapshot {
  isInstallable: boolean;
  isInstalled: boolean;
  isIOS: boolean;
  isAndroid: boolean;
  isInIframe: boolean;
}

let deferredPrompt: BeforeInstallPromptEvent | null = null;
let isInstalledState = false;
let isIOSState = false;
let isAndroidState = false;
let isInIframeState = false;
let listenersInitialized = false;

const subscribers = new Set<() => void>();

let cachedSnapshot: PWAInstallSnapshot = {
  isInstallable: false,
  isInstalled: false,
  isIOS: false,
  isAndroid: false,
  isInIframe: false,
};

function updateSnapshot() {
  cachedSnapshot = {
    isInstallable: Boolean(deferredPrompt),
    isInstalled: isInstalledState,
    isIOS: isIOSState,
    isAndroid: isAndroidState,
    isInIframe: isInIframeState,
  };
  subscribers.forEach((cb) => cb());
}

export function initPWAInstallListeners() {
  if (typeof window === 'undefined' || listenersInitialized) return;
  listenersInitialized = true;

  isInstalledState =
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true;

  const ua = window.navigator.userAgent.toLowerCase();
  isIOSState = /iphone|ipad|ipod/.test(ua);
  isAndroidState = /android/.test(ua);

  try {
    isInIframeState = window.self !== window.top;
  } catch {
    isInIframeState = true;
  }

  window.addEventListener('beforeinstallprompt', (e: Event) => {
    e.preventDefault();
    deferredPrompt = e as BeforeInstallPromptEvent;
    updateSnapshot();
  });

  window.addEventListener('appinstalled', () => {
    isInstalledState = true;
    deferredPrompt = null;
    updateSnapshot();
  });

  const displayModeQuery = window.matchMedia('(display-mode: standalone)');
  displayModeQuery.addEventListener?.('change', (e) => {
    if (e.matches) {
      isInstalledState = true;
      deferredPrompt = null;
      updateSnapshot();
    }
  });

  updateSnapshot();
}

// Initialize immediately on module load so beforeinstallprompt is never missed
if (typeof window !== 'undefined') {
  initPWAInstallListeners();
}

function subscribe(callback: () => void) {
  initPWAInstallListeners();
  subscribers.add(callback);
  return () => {
    subscribers.delete(callback);
  };
}

function getSnapshot(): PWAInstallSnapshot {
  return cachedSnapshot;
}

export function usePWAInstall() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

  const install = async (): Promise<boolean> => {
    if (!deferredPrompt) return false;
    try {
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        isInstalledState = true;
        deferredPrompt = null;
        updateSnapshot();
        return true;
      }
      // Browser consumed this prompt; clear until browser fires a new one
      deferredPrompt = null;
      updateSnapshot();
      return false;
    } catch {
      return false;
    }
  };

  return {
    ...snapshot,
    install,
  };
}
