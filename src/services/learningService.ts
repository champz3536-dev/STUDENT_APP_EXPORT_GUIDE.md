import {
  deleteDoc,
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
  type Timestamp,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  VALIDATION,
  getLearningModeForAge,
  validateEmailAddress,
  validateLearnerAge,
  validateLearnerName,
  validateSchool,
} from '../lib/validation';
import type { LearnerProfile, LearnerProgress } from '../types/learning';

const PROFILES_COLLECTION = 'learnerProfiles';
const PROGRESS_COLLECTION = 'learnerProgress';
const CONSENT_COLLECTION = 'consentRecords';

export interface SaveLearnerProfileInput {
  fullName: string;
  email: string;
  age: number;
  school: string;
  guardianName?: string;
  guardianEmail?: string;
  guardianRelationship?: 'Parent' | 'Legal Guardian';
  consentMethod?: 'parent-google-signin';
  guardianConsent?: boolean;
}

export function emptyProgress(uid: string): LearnerProgress {
  return {
    uid,
    completedExperiments: [],
    completedTasks: [],
    completedProjects: [],
    quizScores: {},
    totalPoints: 0,
    certificateIds: {},
    certificateIssuedDates: {},
    updatedAt: null,
  };
}

export async function getLearnerProfile(uid: string): Promise<LearnerProfile | null> {
  if (!uid) return null;
  const path = `${PROFILES_COLLECTION}/${uid}`;
  try {
    const snap = await getDoc(doc(db, PROFILES_COLLECTION, uid));
    if (!snap.exists()) return null;
    const d = snap.data();
    const age = Number(d.age ?? 13);
    return {
      uid: String(d.uid ?? uid),
      fullName: String(d.fullName ?? ''),
      email: String(d.email ?? ''),
      age,
      school: String(d.school ?? 'Other'),
      learningMode: getLearningModeForAge(age),
      isMinor: Boolean(d.isMinor ?? age < 18),
      guardianConsent: Boolean(d.guardianConsent),
      guardianName: d.guardianName ? String(d.guardianName) : undefined,
      guardianEmail: d.guardianEmail ? String(d.guardianEmail) : undefined,
      guardianRelationship:
        d.guardianRelationship === 'Parent' || d.guardianRelationship === 'Legal Guardian'
          ? d.guardianRelationship
          : undefined,
      consentMethod:
        d.consentMethod === 'parent-google-signin' ? 'parent-google-signin' : undefined,
      consentVerifiedAt: (d.consentVerifiedAt as Timestamp | undefined) ?? null,
      createdAt: (d.createdAt as Timestamp | undefined) ?? null,
      updatedAt: (d.updatedAt as Timestamp | undefined) ?? null,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveLearnerProfile(
  uid: string,
  input: SaveLearnerProfileInput
): Promise<LearnerProfile> {
  const nameErr = validateLearnerName(input.fullName);
  if (nameErr) throw new Error(nameErr);
  const emailErr = validateEmailAddress(input.email);
  if (emailErr) throw new Error(emailErr);
  const ageErr = validateLearnerAge(input.age);
  if (ageErr) throw new Error(ageErr);
  const schoolErr = validateSchool(input.school);
  if (schoolErr) throw new Error(schoolErr);

  const isMinor = input.age < 18;
  const cleanEmail = input.email.trim().slice(0, VALIDATION.EMAIL_MAX_LENGTH);

  if (isMinor) {
    if (!input.guardianConsent) {
      throw new Error('A parent or guardian must tick the consent box before saving details for a learner under 18.');
    }
    const gName = (input.guardianName ?? '').trim();
    if (!gName || gName.length > 100) {
      throw new Error('Parent or legal guardian name is required.');
    }
    if (input.guardianRelationship !== 'Parent' && input.guardianRelationship !== 'Legal Guardian') {
      throw new Error('Select Parent or Legal Guardian.');
    }
    const gEmail = (input.guardianEmail ?? cleanEmail).trim().toLowerCase();
    if (gEmail !== cleanEmail.toLowerCase()) {
      throw new Error('The parent or guardian must sign in with their own Google account to complete sign-up.');
    }
  }

  const learningMode = getLearningModeForAge(input.age);
  const ref = doc(db, PROFILES_COLLECTION, uid);
  const path = `${PROFILES_COLLECTION}/${uid}`;
  const cleanName = input.fullName.trim().slice(0, VALIDATION.LEARNER_NAME_MAX);
  const cleanSchool = input.school.trim().slice(0, VALIDATION.LEARNER_SCHOOL_MAX);

  try {
    const existing = await getDoc(ref);
    const createdAtValue =
      existing.exists() && existing.data().createdAt
        ? existing.data().createdAt
        : serverTimestamp();
    const consentDateValue =
      existing.exists() &&
      Number(existing.data().age ?? 18) < 18 &&
      existing.data().consentVerifiedAt
        ? existing.data().consentVerifiedAt
        : serverTimestamp();

    const payload: Record<string, unknown> = {
      uid,
      fullName: cleanName,
      email: cleanEmail,
      age: input.age,
      school: cleanSchool,
      learningMode,
      isMinor,
      createdAt: createdAtValue,
      updatedAt: serverTimestamp(),
    };

    if (isMinor) {
      payload.guardianConsent = true;
      payload.guardianName = (input.guardianName ?? '').trim().slice(0, 100);
      payload.guardianEmail = cleanEmail.toLowerCase().slice(0, 200);
      payload.guardianRelationship = input.guardianRelationship;
      payload.consentMethod = 'parent-google-signin';
      payload.consentVerifiedAt = consentDateValue;
    }

    await setDoc(ref, payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }

  const loaded = await getLearnerProfile(uid);
  if (!loaded) throw new Error('Profile saved, but could not be reloaded.');
  return loaded;
}

export async function getLearnerProgress(uid: string): Promise<LearnerProgress> {
  if (!uid) return emptyProgress(uid);
  const path = `${PROGRESS_COLLECTION}/${uid}`;
  try {
    const snap = await getDoc(doc(db, PROGRESS_COLLECTION, uid));
    if (!snap.exists()) return emptyProgress(uid);
    const d = snap.data();
    return {
      uid: String(d.uid ?? uid),
      completedExperiments: Array.isArray(d.completedExperiments)
        ? d.completedExperiments.map(String).slice(0, 60)
        : [],
      completedTasks: Array.isArray(d.completedTasks)
        ? d.completedTasks.map(String).slice(0, 300)
        : [],
      completedProjects: Array.isArray(d.completedProjects)
        ? d.completedProjects.map(String).slice(0, 8)
        : [],
      quizScores:
        d.quizScores && typeof d.quizScores === 'object'
          ? (d.quizScores as Record<string, number>)
          : {},
      totalPoints: Math.max(0, Math.min(10000, Math.round(Number(d.totalPoints ?? 0)))),
      certificateId: d.certificateId ? String(d.certificateId) : undefined,
      certificateIssuedAt: (d.certificateIssuedAt as Timestamp | undefined) ?? null,
      certificateIds:
        d.certificateIds && typeof d.certificateIds === 'object'
          ? (d.certificateIds as Partial<Record<'L1' | 'L2' | 'L3' | 'L4' | 'ALL', string>>)
          : {},
      certificateIssuedDates:
        d.certificateIssuedDates && typeof d.certificateIssuedDates === 'object'
          ? (d.certificateIssuedDates as Partial<Record<'L1' | 'L2' | 'L3' | 'L4' | 'ALL', string>>)
          : {},
      updatedAt: (d.updatedAt as Timestamp | undefined) ?? null,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveLearnerProgress(
  uid: string,
  progress: LearnerProgress
): Promise<void> {
  const ref = doc(db, PROGRESS_COLLECTION, uid);
  const path = `${PROGRESS_COLLECTION}/${uid}`;

  const cleanExperiments = Array.from(new Set(progress.completedExperiments)).slice(0, 60);
  const cleanTasks = Array.from(new Set(progress.completedTasks)).slice(0, 300);
  const cleanProjects = Array.from(new Set(progress.completedProjects)).slice(0, 8);
  const cleanScores: Record<string, number> = {};
  for (const [k, v] of Object.entries(progress.quizScores).slice(0, 60)) {
    if (typeof v === 'number' && Number.isFinite(v)) {
      cleanScores[k] = Math.max(0, Math.min(100, Math.round(v)));
    }
  }
  const safePoints = Math.max(0, Math.min(10000, Math.round(progress.totalPoints)));

  const payload: Record<string, unknown> = {
    uid,
    completedExperiments: cleanExperiments,
    completedTasks: cleanTasks,
    completedProjects: cleanProjects,
    quizScores: cleanScores,
    totalPoints: safePoints,
    updatedAt: serverTimestamp(),
  };

  if (progress.certificateId) {
    payload.certificateId = progress.certificateId.slice(0, 64);
    payload.certificateIssuedAt = progress.certificateIssuedAt ?? serverTimestamp();
  }
  if (progress.certificateIds && Object.keys(progress.certificateIds).length > 0) {
    payload.certificateIds = progress.certificateIds;
  }
  if (progress.certificateIssuedDates && Object.keys(progress.certificateIssuedDates).length > 0) {
    payload.certificateIssuedDates = progress.certificateIssuedDates;
  }

  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, payload);
    } else {
      await updateDoc(ref, payload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteLearnerData(uid: string): Promise<void> {
  const profilePath = `${PROFILES_COLLECTION}/${uid}`;
  try {
    await deleteDoc(doc(db, PROFILES_COLLECTION, uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, profilePath);
  }
  try {
    await deleteDoc(doc(db, PROGRESS_COLLECTION, uid));
  } catch {
    // Progress document may not exist yet
  }
  try {
    await deleteDoc(doc(db, CONSENT_COLLECTION, uid));
  } catch {
    // Consent document may not exist yet
  }
}
