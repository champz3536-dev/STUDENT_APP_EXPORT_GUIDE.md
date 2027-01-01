import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  type Timestamp,
} from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { ADMIN_EMAIL, EXPECTED_TESTING_DB_ID, isAdminEmail } from '../lib/testingConfig';
import type { CircuitPart, CircuitWire } from '../types/project';

export interface AdminPreviewProjectData {
  id: string;
  ownerId: string;
  name: string;
  description: string;
  board: 'arduino-uno';
  code: string;
  circuitParts: CircuitPart[];
  circuitWires: CircuitWire[];
  updatedAt: string | null;
}

export interface AdminOverviewData {
  databaseId: string;
  source: 'client-sdk' | 'server-rest';
  users: {
    uid: string;
    email: string;
    displayName: string;
    age: number | null;
    school: string | null;
    isMinor: boolean;
    guardianConsent: boolean;
    guardianName: string | null;
    guardianEmail: string | null;
    guardianRelationship: string | null;
    consentVerifiedAt: string | null;
    isAdmin: boolean;
    isTester: boolean;
    isBlocked: boolean;
    blockReason: string | null;
    projectCount: number;
    completedExperiments: number;
    completedProjects: number;
    totalPoints: number;
    createdAt: string | null;
    updatedAt: string | null;
  }[];
  testers: {
    key: string;
    email: string;
    note: string;
    addedBy: string;
    createdAt: string | null;
  }[];
  projects: AdminPreviewProjectData[];
  certificates: {
    certificateId: string;
    ownerId: string;
    recipientName: string;
    title: string;
    tier: string;
    levelLabel: string;
    schoolDisplay: string;
    totalPoints: number;
    issuedBy: string;
    issuedAt: string | null;
    status: string;
  }[];
  warnings: string[];
  clientOwnUserProbe?: string;
}

function toIsoString(val: unknown): string | null {
  if (!val) return null;
  if (typeof val === 'string') return val;
  if (typeof val === 'object' && 'toDate' in val && typeof (val as Timestamp).toDate === 'function') {
    try {
      return (val as Timestamp).toDate().toISOString();
    } catch {
      return null;
    }
  }
  return null;
}

export async function loadAdminOverviewViaClientSdk(): Promise<AdminOverviewData> {
  const names = [
    'users',
    'testers',
    'blockedUsers',
    'learnerProfiles',
    'learnerProgress',
    'projects',
    'publicCertificates',
  ] as const;

  const settled = await Promise.allSettled([
    getDocs(query(collection(db, 'users'), limit(200))),
    getDocs(query(collection(db, 'testers'), limit(200))),
    getDocs(query(collection(db, 'blockedUsers'), limit(200))),
    getDocs(query(collection(db, 'learnerProfiles'), limit(200))),
    getDocs(query(collection(db, 'learnerProgress'), limit(200))),
    getDocs(query(collection(db, 'projects'), limit(300))),
    getDocs(query(collection(db, 'publicCertificates'), limit(200))),
  ]);

  const warnings: string[] = [];
  const rowsByIndex = settled.map((result, idx) => {
    if (result.status === 'fulfilled') {
      return result.value.docs.map((d) => ({
        id: d.id,
        fields: d.data() as Record<string, unknown>,
      }));
    }
    const err = result.reason as { code?: string; message?: string } | undefined;
    warnings.push(
      `Client SDK LIST ${names[idx]} failed (${err?.code ?? 'error'}): ${err?.message ?? 'Permission denied'}`
    );
    return [];
  });

  let clientOwnUserProbe: string | undefined;
  if (warnings.length > 0 && auth.currentUser) {
    try {
      const ownSnap = await getDoc(doc(db, 'users', auth.currentUser.uid));
      clientOwnUserProbe = ownSnap.exists() ? 'ok (exists)' : 'ok (missing)';
    } catch (err) {
      const e = err as { code?: string; message?: string };
      clientOwnUserProbe = `failed (${e?.code ?? 'error'}): ${e?.message ?? 'denied'}`;
    }
  }

  const [
    usersDocs,
    testersDocs,
    blockedDocs,
    learnerProfilesDocs,
    learnerProgressDocs,
    projectsDocs,
    certsDocs,
  ] = rowsByIndex;

  const blockedByUid = new Map(blockedDocs.map((d) => [d.id, d.fields]));
  const profileByUid = new Map(learnerProfilesDocs.map((d) => [d.id, d.fields]));
  const progressByUid = new Map(learnerProgressDocs.map((d) => [d.id, d.fields]));
  const testerEmails = new Set(
    testersDocs.map((d) => String(d.fields.email ?? '').toLowerCase())
  );

  const userIds = new Set<string>([
    ...usersDocs.map((d) => d.id),
    ...learnerProfilesDocs.map((d) => d.id),
    ...learnerProgressDocs.map((d) => d.id),
    ...blockedDocs.map((d) => d.id),
  ]);

  const users = Array.from(userIds).map((uid) => {
    const userDoc = usersDocs.find((d) => d.id === uid)?.fields;
    const lp = profileByUid.get(uid);
    const prog = progressByUid.get(uid);
    const blk = blockedByUid.get(uid);
    const email = String(userDoc?.email ?? lp?.email ?? blk?.email ?? '').toLowerCase();
    const userProjects = projectsDocs.filter((p) => String(p.fields.ownerId ?? '') === uid);
    const completedExps = Array.isArray(prog?.completedExperiments) ? prog.completedExperiments.length : 0;
    const completedProjs = Array.isArray(prog?.completedProjects) ? prog.completedProjects.length : 0;

    return {
      uid,
      email,
      displayName: String(userDoc?.displayName ?? lp?.fullName ?? (email.split('@')[0] || 'User')),
      age: typeof lp?.age === 'number' ? lp.age : null,
      school: lp?.school ? String(lp.school) : null,
      isMinor: Boolean(lp?.isMinor),
      guardianConsent: Boolean(lp?.guardianConsent),
      guardianName: lp?.guardianName ? String(lp.guardianName) : null,
      guardianEmail: lp?.guardianEmail ? String(lp.guardianEmail) : null,
      guardianRelationship: lp?.guardianRelationship ? String(lp.guardianRelationship) : null,
      consentVerifiedAt: toIsoString(lp?.consentVerifiedAt),
      isAdmin: isAdminEmail(email),
      isTester: isAdminEmail(email) || testerEmails.has(email),
      isBlocked: Boolean(blk),
      blockReason: blk?.reason ? String(blk.reason) : null,
      projectCount: userProjects.length,
      completedExperiments: completedExps,
      completedProjects: completedProjs,
      totalPoints: Number(prog?.totalPoints ?? 0),
      createdAt: toIsoString(userDoc?.createdAt ?? lp?.createdAt),
      updatedAt: toIsoString(userDoc?.updatedAt ?? lp?.updatedAt ?? prog?.updatedAt),
    };
  });

  const testers = testersDocs.map((d) => ({
    key: d.id,
    email: String(d.fields.email ?? '').toLowerCase(),
    note: String(d.fields.note ?? ''),
    addedBy: String(d.fields.addedBy ?? ADMIN_EMAIL),
    createdAt: toIsoString(d.fields.createdAt),
  }));

  const projects: AdminPreviewProjectData[] = projectsDocs.map((d) => ({
    id: d.id,
    ownerId: String(d.fields.ownerId ?? ''),
    name: String(d.fields.name ?? 'Untitled'),
    description: String(d.fields.description ?? ''),
    board: 'arduino-uno',
    code: String(d.fields.code ?? ''),
    circuitParts: Array.isArray(d.fields.circuitParts) ? (d.fields.circuitParts as CircuitPart[]) : [],
    circuitWires: Array.isArray(d.fields.circuitWires) ? (d.fields.circuitWires as CircuitWire[]) : [],
    updatedAt: toIsoString(d.fields.updatedAt),
  }));

  const certificates = certsDocs.map((d) => ({
    certificateId: String(d.fields.certificateId ?? d.id),
    ownerId: String(d.fields.ownerId ?? ''),
    recipientName: String(d.fields.recipientName ?? ''),
    title: String(d.fields.title ?? ''),
    tier: String(d.fields.tier ?? ''),
    levelLabel: String(d.fields.levelLabel ?? ''),
    schoolDisplay: String(d.fields.schoolDisplay ?? ''),
    totalPoints: Number(d.fields.totalPoints ?? 0),
    issuedBy: String(d.fields.issuedBy ?? 'ElectroLab 360'),
    issuedAt: toIsoString(d.fields.issuedAt),
    status: String(d.fields.status ?? 'valid'),
  }));

  return {
    databaseId: EXPECTED_TESTING_DB_ID,
    source: 'client-sdk',
    users,
    testers,
    projects,
    certificates,
    warnings,
    clientOwnUserProbe,
  };
}
