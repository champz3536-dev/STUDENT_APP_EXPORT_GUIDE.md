import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Code2,
  LogOut,
  ShieldAlert,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { signOut, type User } from 'firebase/auth';
import { auth } from '../../lib/firebase';
import {
  getLearningModeForAge,
  VALIDATION,
  validateEmailAddress,
  validateLearnerAge,
  validateLearnerName,
  validateSchool,
} from '../../lib/validation';
import { deleteLearnerData, saveLearnerProfile } from '../../services/learningService';
import type { LearnerProfile } from '../../types/learning';

interface LearningSignUpProps {
  user: User;
  existingProfile: LearnerProfile | null;
  onComplete: (profile: LearnerProfile) => void;
  onCancel?: () => void;
  onDeleted?: () => void;
}

const COMMON_SCHOOL_OPTION = 'Other';

function formatConsentDate(ts: LearnerProfile['consentVerifiedAt']): string | null {
  if (!ts) return null;
  const d = ts.toDate();
  if (Number.isNaN(d.getTime())) return null;
  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(d);
}

function formatFriendlySaveError(err: unknown): string {
  if (!(err instanceof Error)) return 'Could not save your profile.';
  try {
    const parsed = JSON.parse(err.message) as { error?: string };
    if (parsed && typeof parsed.error === 'string') {
      if (parsed.error.toLowerCase().includes('insufficient permissions')) {
        return 'This change is not allowed by account protection rules. If an under-18 profile was saved earlier, another learner must sign in with their own Google account or click "Delete data" first.';
      }
      return parsed.error;
    }
  } catch {
    // Plain error message
  }
  return err.message || 'Could not save your profile.';
}

export function LearningSignUp({
  user,
  existingProfile,
  onComplete,
  onCancel,
  onDeleted,
}: LearningSignUpProps) {
  const signedInEmail = user.email ?? existingProfile?.email ?? '';

  const [fullName, setFullName] = useState(
    existingProfile?.fullName ?? user.displayName ?? ''
  );
  const [ageInput, setAgeInput] = useState(
    existingProfile ? String(existingProfile.age) : ''
  );
  const [schoolChoice, setSchoolChoice] = useState<'school' | 'other'>(
    existingProfile?.school === COMMON_SCHOOL_OPTION ? 'other' : 'school'
  );
  const [schoolName, setSchoolName] = useState(
    existingProfile?.school && existingProfile.school !== COMMON_SCHOOL_OPTION
      ? existingProfile.school
      : ''
  );

  // Under-18 parent / guardian Google sign-in consent state
  const [guardianName, setGuardianName] = useState(
    existingProfile?.guardianName ?? user.displayName ?? ''
  );
  const [guardianRelationship, setGuardianRelationship] = useState<'Parent' | 'Legal Guardian'>(
    existingProfile?.guardianRelationship ?? 'Parent'
  );
  // Required unticked checkbox — always starts false unless editing an already-consented profile
  const [consentChecked, setConsentChecked] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isSwitchingAccount, setIsSwitchingAccount] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const parsedAge = Number(ageInput);
  const validAgePreview =
    ageInput.trim() !== '' &&
    Number.isInteger(parsedAge) &&
    parsedAge >= VALIDATION.LEARNER_AGE_MIN &&
    parsedAge <= VALIDATION.LEARNER_AGE_MAX;
  const assignedMode = validAgePreview ? getLearningModeForAge(parsedAge) : null;
  const isMinor = validAgePreview && parsedAge < 18;
  const isBlockedMinorToAdult = Boolean(
    existingProfile && existingProfile.age < 18 && validAgePreview && parsedAge >= 18
  );
  const resolvedSchool =
    schoolChoice === 'other' ? COMMON_SCHOOL_OPTION : schoolName.trim();
  const savedConsentDate = formatConsentDate(existingProfile?.consentVerifiedAt ?? null);

  const handleSwitchToParentAccount = async () => {
    setIsSwitchingAccount(true);
    try {
      await signOut(auth);
    } catch {
      setError('Could not sign out. Please use the Sign Out button in the top bar.');
      setIsSwitchingAccount(false);
    }
  };

  const handleDeleteData = async () => {
    setIsDeleting(true);
    setError(null);
    try {
      await deleteLearnerData(user.uid);
      setShowDeleteConfirm(false);
      onDeleted?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete learning data.');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const nameErr = validateLearnerName(fullName);
    if (nameErr) return setError(nameErr);
    const emailErr = validateEmailAddress(signedInEmail);
    if (emailErr) return setError('Please sign in with a verified Google account.');
    const ageErr = validateLearnerAge(parsedAge);
    if (ageErr) return setError(ageErr);
    const schoolErr = validateSchool(resolvedSchool);
    if (schoolErr) return setError(schoolErr);

    if (isBlockedMinorToAdult) {
      return setError(
        'An under-18 account with parent/guardian consent cannot be changed to age 18+. Another person must sign in with their own Google account, or click "Delete data" below to reset.'
      );
    }

    if (isMinor) {
      if (!guardianName.trim()) {
        return setError('Please enter the parent or guardian full name.');
      }
      if (!consentChecked) {
        return setError(
          'Please tick the box confirming you are the parent or guardian and agree to this data being saved.'
        );
      }
    }

    setIsSaving(true);
    try {
      const saved = await saveLearnerProfile(user.uid, {
        fullName: fullName.trim(),
        email: signedInEmail,
        age: parsedAge,
        school: resolvedSchool,
        ...(isMinor
          ? {
              guardianConsent: true,
              guardianName: guardianName.trim(),
              guardianEmail: signedInEmail.trim().toLowerCase(),
              guardianRelationship,
              consentMethod: 'parent-google-signin' as const,
            }
          : {}),
      });
      onComplete(saved);
    } catch (err) {
      setError(formatFriendlySaveError(err));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex-1 bg-slate-50 flex flex-col">
      <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between">
        <span className="font-display text-lg font-semibold text-slate-900">
          ElectroLab 360 · Arduino Learning
        </span>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Projects
          </button>
        )}
      </header>

      <main className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-xl bg-white border border-slate-200 rounded-2xl p-8 shadow-xs">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <h1 className="font-display text-2xl font-semibold text-slate-900">
                {existingProfile ? 'Edit learner profile' : 'Join Arduino Learning'}
              </h1>
              <p className="text-sm text-slate-600 mt-1">
                {isMinor
                  ? 'Please have a parent or guardian sign in with their own Google account and complete this form.'
                  : 'Enter your details for your automatic age-based learning path and certificate.'}
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800 flex items-start gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0 text-red-600 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div className="space-y-2.5">
              <label
                htmlFor="learner-age"
                className="block text-xs font-semibold text-slate-700"
              >
                {isMinor ? "Child's age" : `Age (${VALIDATION.LEARNER_AGE_MIN}–${VALIDATION.LEARNER_AGE_MAX})`}
              </label>
              <input
                id="learner-age"
                type="number"
                required
                min={VALIDATION.LEARNER_AGE_MIN}
                max={VALIDATION.LEARNER_AGE_MAX}
                value={ageInput}
                onChange={(e) => {
                  const next = e.target.value;
                  setAgeInput(next);
                  // Keep consent box unticked whenever age is changed
                  setConsentChecked(false);
                }}
                placeholder="e.g. 10 or 18"
                className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-sky-700 focus:ring-2 focus:ring-sky-700/15 tabular-nums"
              />

              {assignedMode === 'junior' ? (
                <div className="flex items-start gap-2.5 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                  <Sparkles className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <p>
                    <strong>Assigned track: Junior Mode</strong> (ages 1–12) — big pictures, simple words, and easy block coding with step-by-step instructions.
                  </p>
                </div>
              ) : assignedMode === 'standard' ? (
                <div className="flex items-start gap-2.5 p-3 rounded-xl bg-sky-50 border border-sky-200 text-xs text-sky-900">
                  <Code2 className="w-4 h-4 text-sky-700 shrink-0 mt-0.5" />
                  <p>
                    <strong>Assigned track: Standard Mode</strong> (ages above 12) — full Arduino C++ text code editor, line-by-line explanations, and circuit wiring challenges.
                  </p>
                </div>
              ) : (
                <p className="text-[11px] text-slate-500">
                  Ages 1–12 use Junior Mode (block coding). Ages above 12 use Standard Mode (text coding). Under 18 needs a parent or guardian signed in with their own Google account.
                </p>
              )}

              {isBlockedMinorToAdult && (
                <div className="flex items-start gap-2.5 p-3 rounded-xl bg-amber-50 border border-amber-300 text-xs text-amber-950">
                  <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <p>
                    This profile was created under 18 with parent consent, so its age cannot be changed to 18+. Another person should sign in with their own Google account, or click <strong>Delete data</strong> below first to reset.
                  </p>
                </div>
              )}
            </div>

            <div>
              <label
                htmlFor="learner-name"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                {isMinor ? "Child's full name" : 'Full name'}
              </label>
              <input
                id="learner-name"
                type="text"
                required
                maxLength={VALIDATION.LEARNER_NAME_MAX}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder={isMinor ? "Child's name (shown on certificates)" : 'Shown on your certificate'}
                className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-sky-700 focus:ring-2 focus:ring-sky-700/15"
              />
              {isMinor && (
                <p className="text-[11px] text-slate-500 mt-1">
                  Certificates always show the child&apos;s name, never the parent&apos;s.
                </p>
              )}
            </div>

            <div>
              <span className="block text-xs font-semibold text-slate-700 mb-1.5">
                {isMinor ? "Child's School / Institute" : 'School / Institute'}
              </span>
              <div className="flex items-center gap-4 mb-2">
                <label className="inline-flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer">
                  <input
                    type="radio"
                    name="schoolChoice"
                    checked={schoolChoice === 'school'}
                    onChange={() => setSchoolChoice('school')}
                    className="accent-sky-700"
                  />
                  Enter school / institute
                </label>
                <label className="inline-flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer">
                  <input
                    type="radio"
                    name="schoolChoice"
                    checked={schoolChoice === 'other'}
                    onChange={() => setSchoolChoice('other')}
                    className="accent-sky-700"
                  />
                  Other
                </label>
              </div>
              {schoolChoice === 'school' && (
                <input
                  type="text"
                  required
                  maxLength={VALIDATION.LEARNER_SCHOOL_MAX}
                  value={schoolName}
                  onChange={(e) => setSchoolName(e.target.value)}
                  placeholder="School, college, or club name"
                  className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-sky-700 focus:ring-2 focus:ring-sky-700/15"
                />
              )}
              {schoolChoice === 'other' && (
                <p className="text-[11px] text-slate-500">
                  Choosing &quot;Other&quot; hides the school line on certificates.
                </p>
              )}
            </div>

            {/* Adult email display (18+ or age unset) */}
            {!isMinor && (
              <div>
                <label
                  htmlFor="learner-email"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Verified email
                </label>
                <input
                  id="learner-email"
                  type="email"
                  value={signedInEmail}
                  readOnly
                  className="w-full px-3.5 py-2.5 text-sm text-slate-600 bg-slate-50 border border-slate-200 rounded-lg cursor-not-allowed"
                />
                <p className="text-[11px] text-slate-500 mt-1">
                  Linked to your signed-in Google account.
                </p>
              </div>
            )}

            {/* Under-18 Parent / Guardian Google Sign-In Consent */}
            {isMinor && (
              <div className="rounded-xl border-2 border-amber-300 bg-amber-50/60 p-4 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <ShieldAlert className="w-5 h-5 text-amber-800 shrink-0 mt-0.5" />
                    <div>
                      <h2 className="text-xs font-bold uppercase tracking-wide text-amber-950">
                        Under 18 — Parent or Guardian Sign-Up
                      </h2>
                      <p className="text-xs text-amber-900 mt-1 leading-relaxed">
                        A parent or guardian must sign in with their own Google account to complete this sign-up. You are signed in as <strong>{signedInEmail}</strong>.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={isSwitchingAccount}
                    onClick={() => void handleSwitchToParentAccount()}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-amber-300 bg-white text-[11px] font-semibold text-amber-950 hover:bg-amber-100 whitespace-nowrap shrink-0"
                  >
                    <LogOut className="w-3 h-3" />
                    {isSwitchingAccount ? 'Signing out...' : 'Switch account'}
                  </button>
                </div>

                {/* Simple-words disclosure */}
                <div className="rounded-lg bg-white border border-amber-200 p-3.5 text-xs text-slate-700 space-y-1.5">
                  <p className="font-semibold text-slate-900">What we collect and why</p>
                  <ul className="list-disc pl-4 space-y-1 leading-relaxed">
                    <li><strong>Child&apos;s name:</strong> shown on earned certificates (never the parent&apos;s name).</li>
                    <li><strong>Child&apos;s age:</strong> picks Junior block coding (ages 1–12) or Standard C++ mode (ages 13–17).</li>
                    <li><strong>School / institute (or Other):</strong> optional; choosing &quot;Other&quot; hides it from certificates.</li>
                    <li><strong>Parent/guardian name, Google email, and today&apos;s consent date:</strong> records who agreed to this account.</li>
                    <li><strong>Learning progress:</strong> saves completed experiments, tasks, projects, quizzes, and points.</li>
                  </ul>
                  <p className="text-[11px] text-slate-600 pt-1">
                    No ads, no tracking, and no public profiles. You can delete this data anytime in Arduino Learning settings or email{' '}
                    <a
                      href="mailto:electrolab360@gmail.com?subject=Delete%20child%20learning%20data"
                      className="text-sky-700 font-medium hover:underline"
                    >
                      electrolab360@gmail.com
                    </a>
                    .
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="guardian-name"
                      className="block text-[11px] font-semibold text-slate-700 mb-1"
                    >
                      Parent or guardian name
                    </label>
                    <input
                      id="guardian-name"
                      type="text"
                      required
                      maxLength={100}
                      value={guardianName}
                      onChange={(e) => setGuardianName(e.target.value)}
                      placeholder="Parent or guardian full name"
                      className="w-full px-3 py-2 text-xs text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-sky-700"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="guardian-rel"
                      className="block text-[11px] font-semibold text-slate-700 mb-1"
                    >
                      Relationship
                    </label>
                    <select
                      id="guardian-rel"
                      value={guardianRelationship}
                      onChange={(e) =>
                        setGuardianRelationship(e.target.value as 'Parent' | 'Legal Guardian')
                      }
                      className="w-full px-3 py-2 text-xs text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-sky-700"
                    >
                      <option value="Parent">Parent</option>
                      <option value="Legal Guardian">Legal Guardian</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="guardian-email"
                    className="block text-[11px] font-semibold text-slate-700 mb-1"
                  >
                    Parent or guardian email (signed-in Google account)
                  </label>
                  <input
                    id="guardian-email"
                    type="email"
                    value={signedInEmail}
                    readOnly
                    className="w-full px-3 py-2 text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg cursor-not-allowed"
                  />
                </div>

                {/* Required unticked checkbox */}
                <label className="flex items-start gap-2.5 p-3 rounded-lg bg-white border border-amber-300 cursor-pointer select-none">
                  <input
                    id="parent-consent-checkbox"
                    type="checkbox"
                    checked={consentChecked}
                    onChange={(e) => setConsentChecked(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded accent-emerald-700 shrink-0"
                  />
                  <span className="text-xs font-medium text-slate-900 leading-relaxed">
                    I am the parent or guardian of this learner, and I agree to this data being saved.
                  </span>
                </label>

                {savedConsentDate && (
                  <p className="inline-flex items-center gap-1.5 text-[11px] text-emerald-800 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                    Parent consent recorded on {savedConsentDate}.
                  </p>
                )}
              </div>
            )}

            <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
              {existingProfile && onDeleted ? (
                <button
                  type="button"
                  onClick={() => setShowDeleteConfirm(true)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-red-700 hover:underline"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete data
                </button>
              ) : (
                <span className="text-[11px] text-slate-500">
                  {isMinor
                    ? 'Today’s consent date is saved automatically when you submit.'
                    : ''}
                </span>
              )}

              <div className="flex items-center gap-3 ml-auto">
                {onCancel && (
                  <button
                    type="button"
                    onClick={onCancel}
                    className="px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-lg"
                  >
                    Cancel
                  </button>
                )}
                <button
                  type="submit"
                  disabled={
                    isSaving ||
                    isBlockedMinorToAdult ||
                    (isMinor && (!consentChecked || !guardianName.trim()))
                  }
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-sky-700 hover:bg-sky-800 disabled:bg-slate-300 disabled:text-slate-600 rounded-lg transition-colors"
                >
                  {isSaving
                    ? 'Saving...'
                    : existingProfile
                      ? 'Save Profile'
                      : 'Start Arduino Learning'}
                </button>
              </div>
            </div>
          </form>
        </div>
      </main>

      {showDeleteConfirm && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-slate-200 rounded-2xl p-6 max-w-sm w-full space-y-4">
            <h3 className="font-display text-lg font-semibold text-slate-900">
              Delete learning data?
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              This permanently removes the learner profile, parent consent record on this profile, points, and quiz progress from the testing database. Your Google login account is never deleted.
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
                disabled={isDeleting}
                onClick={() => void handleDeleteData()}
                className="px-4 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 disabled:opacity-60 rounded-lg"
              >
                {isDeleting ? 'Deleting...' : 'Delete Data'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
