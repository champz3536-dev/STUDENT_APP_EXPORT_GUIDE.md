import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
  type User,
} from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';
import { auth, db, googleProvider } from '../lib/firebase';
import { authedFetch } from '../lib/apiClient';
import { TESTING_SITE, isAdminEmail } from '../lib/testingConfig';
import { upsertUserProfile } from '../services/projectService';

export interface TestingAccessState {
  checked: boolean;
  allowed: boolean;
  isAdmin: boolean;
  isTester: boolean;
  isBlocked: boolean;
  blockReason: string | null;
  error: string | null;
}

const DEFAULT_ACCESS: TestingAccessState = {
  checked: false,
  allowed: false,
  isAdmin: false,
  isTester: false,
  isBlocked: false,
  blockReason: null,
  error: null,
};

const SIGN_IN_IFRAME_TIMEOUT_MS = 20_000;
const SIGN_IN_STANDALONE_TIMEOUT_MS = 90_000;
const SIGN_IN_HINT_DELAY_MS = 5_000;
const ACCESS_CHECK_TIMEOUT_MS = 12_000;

function detectInIframe(): boolean {
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

interface AuthContextValue {
  user: User | null;
  authReady: boolean;
  access: TestingAccessState;
  refreshAccess: () => Promise<void>;
  isInIframe: boolean;
  isSigningIn: boolean;
  signInWaitingLong: boolean;
  authError: string | null;
  authErrorNeedsNewTab: boolean;
  clearAuthError: () => void;
  signInWithGoogle: () => Promise<void>;
  cancelSignIn: () => void;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function FirebaseProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [access, setAccess] = useState<TestingAccessState>(DEFAULT_ACCESS);
  const [isInIframe] = useState<boolean>(() =>
    typeof window !== 'undefined' ? detectInIframe() : false
  );
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [signInWaitingLong, setSignInWaitingLong] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authErrorNeedsNewTab, setAuthErrorNeedsNewTab] = useState(false);

  const signInAttemptRef = useRef(0);
  const signInTimerRef = useRef<number | null>(null);
  const signInHintTimerRef = useRef<number | null>(null);

  const clearSignInTimers = useCallback(() => {
    if (signInTimerRef.current !== null) {
      window.clearTimeout(signInTimerRef.current);
      signInTimerRef.current = null;
    }
    if (signInHintTimerRef.current !== null) {
      window.clearTimeout(signInHintTimerRef.current);
      signInHintTimerRef.current = null;
    }
  }, []);

  const clearAuthError = useCallback(() => {
    setAuthError(null);
    setAuthErrorNeedsNewTab(false);
  }, []);

  const checkAccessForUser = useCallback(async (targetUser: User | null) => {
    if (!targetUser) {
      setAccess({ ...DEFAULT_ACCESS, checked: true });
      return;
    }
    const accessLabel = TESTING_SITE ? 'testing access' : 'account access';
    const dbLabel = TESTING_SITE ? 'testing database' : 'database';
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), ACCESS_CHECK_TIMEOUT_MS);
    try {
      const res = await authedFetch('/api/access/status', { signal: controller.signal });
      const data = await res.json();
      if (!res.ok) {
        setAccess({
          ...DEFAULT_ACCESS,
          checked: true,
          error: data.error || `Could not verify ${accessLabel}.`,
        });
        return;
      }
      const next: TestingAccessState = {
        checked: true,
        allowed: Boolean(data.allowed),
        isAdmin: Boolean(data.isAdmin),
        isTester: Boolean(data.isTester),
        isBlocked: Boolean(data.isBlocked),
        blockReason: data.blockReason ?? null,
        error: null,
      };
      setAccess(next);
      // Only sync user profile document once access is verified
      if (next.allowed) {
        try {
          await upsertUserProfile(targetUser);
        } catch (err) {
          console.error('Could not sync user profile:', err);
          setAuthError(`Signed in, but your profile could not be synced to the ${dbLabel}.`);
        }
      }
    } catch (err) {
      const aborted = err instanceof DOMException && err.name === 'AbortError';
      setAccess({
        ...DEFAULT_ACCESS,
        checked: true,
        error: aborted
          ? `Checking ${accessLabel} timed out. Please try again.`
          : `Could not reach the server to verify ${accessLabel}.`,
      });
    } finally {
      window.clearTimeout(timer);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      if (nextUser) {
        // Clear pending popup loading state once Firebase confirms sign-in
        signInAttemptRef.current += 1;
        clearSignInTimers();
        setIsSigningIn(false);
        setSignInWaitingLong(false);
        setAuthError(null);
        setAuthErrorNeedsNewTab(false);
      }
      setUser(nextUser);
      await checkAccessForUser(nextUser);
      setAuthReady(true);
    });
    return () => {
      unsubscribe();
      clearSignInTimers();
    };
  }, [checkAccessForUser, clearSignInTimers]);

  // Real-time block enforcement: if Admin blocks or removes a user while they have the app/PWA open,
  // immediately lock them out without requiring a page reload.
  useEffect(() => {
    if (!user || isAdminEmail(user.email)) return;

    let wasBlocked: boolean | null = null;
    const unsubBlock = onSnapshot(
      doc(db, 'blockedUsers', user.uid),
      (snap) => {
        if (snap.exists()) {
          wasBlocked = true;
          const data = snap.data() as { reason?: unknown } | undefined;
          const reason =
            typeof data?.reason === 'string' && data.reason.trim() ? data.reason.trim() : null;
          setAccess((prev) => ({
            ...prev,
            checked: true,
            allowed: false,
            isBlocked: true,
            blockReason: reason,
          }));
        } else if (wasBlocked === true) {
          wasBlocked = false;
          void checkAccessForUser(user);
        } else {
          wasBlocked = false;
        }
      },
      () => {
        // Fallback to server check if snapshot listener encounters a transient error
      }
    );

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        void checkAccessForUser(user);
      }
    };
    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);

    return () => {
      unsubBlock();
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
    };
  }, [user, checkAccessForUser]);

  const refreshAccess = useCallback(async () => {
    await checkAccessForUser(auth.currentUser);
  }, [checkAccessForUser]);

  const cancelSignIn = useCallback(() => {
    signInAttemptRef.current += 1;
    clearSignInTimers();
    setIsSigningIn(false);
    setSignInWaitingLong(false);
    setAuthError(null);
    setAuthErrorNeedsNewTab(false);
  }, [clearSignInTimers]);

  const signInWithGoogle = async () => {
    const attemptId = signInAttemptRef.current + 1;
    signInAttemptRef.current = attemptId;
    clearSignInTimers();
    setAuthError(null);
    setAuthErrorNeedsNewTab(false);
    setSignInWaitingLong(false);
    setIsSigningIn(true);

    const timeoutMs = isInIframe ? SIGN_IN_IFRAME_TIMEOUT_MS : SIGN_IN_STANDALONE_TIMEOUT_MS;

    signInHintTimerRef.current = window.setTimeout(() => {
      if (signInAttemptRef.current !== attemptId) return;
      setSignInWaitingLong(true);
    }, SIGN_IN_HINT_DELAY_MS);

    signInTimerRef.current = window.setTimeout(() => {
      if (signInAttemptRef.current !== attemptId) return;
      signInAttemptRef.current += 1;
      clearSignInTimers();
      setIsSigningIn(false);
      setSignInWaitingLong(false);
      setAuthErrorNeedsNewTab(true);
      console.warn('[Auth] Google sign-in timed out:', {
        isInIframe,
        timeoutMs,
        hostname: window.location.hostname,
      });
      setAuthError(
        isInIframe
          ? 'Google sign-in cannot finish inside this embedded preview window because your browser blocks or isolates the sign-in popup here. Open the app in a new tab and sign in there.'
          : 'Google sign-in timed out before completing. Check if your browser blocked the popup or opened it behind this window, then try again.'
      );
    }, timeoutMs);

    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      if (signInAttemptRef.current !== attemptId) return;
      const code = (error as { code?: string })?.code ?? '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        // User dismissed popup
        return;
      }
      console.warn('[Auth] Google sign-in failed:', {
        code: code || 'unknown',
        isInIframe,
        hostname: window.location.hostname,
      });
      if (code === 'auth/popup-blocked') {
        setAuthErrorNeedsNewTab(true);
        setAuthError(
          'Your browser blocked the Google sign-in popup. Allow popups for this site or open the app in a new tab and try again.'
        );
      } else if (code === 'auth/unauthorized-domain') {
        setAuthErrorNeedsNewTab(false);
        setAuthError(
          `This domain (${window.location.hostname}) is not in Firebase Console → Authentication → Settings → Authorized domains.`
        );
      } else if (
        code === 'auth/operation-not-supported-in-this-environment' ||
        code === 'auth/web-storage-unsupported'
      ) {
        setAuthErrorNeedsNewTab(true);
        setAuthError(
          'This preview frame cannot complete popup sign-in. Open the app in a new browser tab and try again.'
        );
      } else if (code === 'auth/network-request-failed') {
        setAuthErrorNeedsNewTab(isInIframe);
        setAuthError(
          isInIframe
            ? 'Could not reach the Google sign-in frame inside this preview. Open the app in a new tab and try again.'
            : 'Network error while contacting Google sign-in. Check your connection (or ad/tracker blocker for firebaseapp.com) and try again.'
        );
      } else {
        setAuthErrorNeedsNewTab(isInIframe);
        setAuthError(
          code
            ? `Could not sign in right now (${code}). Please try again.`
            : 'Could not sign in right now. Please try again.'
        );
      }
    } finally {
      if (signInAttemptRef.current === attemptId) {
        clearSignInTimers();
        setIsSigningIn(false);
        setSignInWaitingLong(false);
      }
    }
  };

  const signOut = async () => {
    setAuthError(null);
    setAuthErrorNeedsNewTab(false);
    try {
      await firebaseSignOut(auth);
      setAccess({ ...DEFAULT_ACCESS, checked: true });
    } catch {
      setAuthError('Could not sign out right now. Please try again.');
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        authReady,
        access,
        refreshAccess,
        isInIframe,
        isSigningIn,
        signInWaitingLong,
        authError,
        authErrorNeedsNewTab,
        clearAuthError,
        signInWithGoogle,
        cancelSignIn,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside FirebaseProvider');
  }
  return ctx;
}
