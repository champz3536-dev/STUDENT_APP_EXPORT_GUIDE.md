import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  ADMIN_EMAIL,
  EXPECTED_TESTING_DB_ID,
  TESTING_SITE,
  emailToKey,
  isAdminEmail,
} from '../src/lib/testingConfig.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface FirebaseAppletConfig {
  projectId: string;
  firestoreDatabaseId: string;
}

const configPath = path.resolve(__dirname, '../firebase-applet-config.json');
const rawConfig = JSON.parse(fs.readFileSync(configPath, 'utf8')) as FirebaseAppletConfig;

if (
  !rawConfig.projectId ||
  rawConfig.firestoreDatabaseId !== EXPECTED_TESTING_DB_ID
) {
  throw new Error(
    `Refusing to start server: expected testing database '${EXPECTED_TESTING_DB_ID}', got '${rawConfig.firestoreDatabaseId}'.`
  );
}

export const FIREBASE_PROJECT_ID = rawConfig.projectId;
export const TESTING_DATABASE_ID = rawConfig.firestoreDatabaseId;

const FIRESTORE_BASE_URL = `https://firestore.googleapis.com/v1/projects/${FIREBASE_PROJECT_ID}/databases/${TESTING_DATABASE_ID}/documents`;
const CERTS_URL =
  'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';

let cachedCerts: { certs: Record<string, string>; expiresAt: number } | null = null;

async function getGooglePublicCerts(): Promise<Record<string, string>> {
  const now = Date.now();
  if (cachedCerts && cachedCerts.expiresAt > now) {
    return cachedCerts.certs;
  }
  const res = await fetch(CERTS_URL);
  if (!res.ok) {
    throw new Error('Could not fetch Google public signing certificates.');
  }
  const certs = (await res.json()) as Record<string, string>;
  const cacheControl = res.headers.get('cache-control') ?? '';
  const maxAgeMatch = /max-age=(\d+)/i.exec(cacheControl);
  const ttlMs = maxAgeMatch ? Math.max(60, Number(maxAgeMatch[1])) * 1000 : 3600 * 1000;
  cachedCerts = { certs, expiresAt: now + ttlMs };
  return certs;
}

export interface VerifiedFirebaseUser {
  uid: string;
  email: string;
  rawEmail: string;
  emailVerified: boolean;
  emailVerifiedType: string;
  signInProvider: string;
  name: string;
  idToken: string;
}

function base64UrlDecode(input: string): Buffer {
  const normalized = input.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4);
  return Buffer.from(padded, 'base64');
}

/**
 * Verifies a Firebase Auth ID token RS256 signature and claims using Google's public certs.
 * Requires zero IAM permissions and never modifies Firebase Auth accounts.
 */
export async function verifyFirebaseIdToken(
  idToken: string
): Promise<VerifiedFirebaseUser | null> {
  try {
    const parts = idToken.split('.');
    if (parts.length !== 3) return null;
    const [headerB64, payloadB64, sigB64] = parts;

    const header = JSON.parse(base64UrlDecode(headerB64).toString('utf8')) as {
      alg?: string;
      kid?: string;
    };
    if (header.alg !== 'RS256' || typeof header.kid !== 'string') {
      return null;
    }

    const certs = await getGooglePublicCerts();
    const cert = certs[header.kid];
    if (!cert) return null;

    const verifier = crypto.createVerify('RSA-SHA256');
    verifier.update(`${headerB64}.${payloadB64}`);
    verifier.end();
    const signature = base64UrlDecode(sigB64);
    const validSig = verifier.verify(cert, signature);
    if (!validSig) return null;

    const payload = JSON.parse(base64UrlDecode(payloadB64).toString('utf8')) as {
      aud?: string;
      iss?: string;
      sub?: string;
      exp?: number;
      iat?: number;
      email?: string;
      email_verified?: boolean;
      name?: string;
      firebase?: { sign_in_provider?: string };
    };

    const nowSec = Math.floor(Date.now() / 1000);
    if (payload.aud !== FIREBASE_PROJECT_ID) return null;
    if (payload.iss !== `https://securetoken.google.com/${FIREBASE_PROJECT_ID}`) return null;
    if (typeof payload.exp !== 'number' || payload.exp <= nowSec) return null;
    if (typeof payload.iat !== 'number' || payload.iat > nowSec + 120) return null;
    if (typeof payload.sub !== 'string' || !payload.sub || payload.sub.length > 128) return null;
    if (typeof payload.email !== 'string' || !payload.email) return null;

    return {
      uid: payload.sub,
      email: payload.email.trim().toLowerCase(),
      rawEmail: payload.email,
      emailVerified: payload.email_verified === true,
      emailVerifiedType: typeof payload.email_verified,
      signInProvider: payload.firebase?.sign_in_provider ?? 'unknown',
      name: typeof payload.name === 'string' ? payload.name.trim() : '',
      idToken,
    };
  } catch {
    return null;
  }
}

export function extractBearerToken(authHeader: string | undefined): string | null {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice('Bearer '.length).trim();
  return token.length > 20 ? token : null;
}

// --- Firestore REST helpers (strictly scoped to TESTING_DATABASE_ID) ---

type FsValue =
  | { stringValue: string }
  | { integerValue: string }
  | { doubleValue: number }
  | { booleanValue: boolean }
  | { timestampValue: string }
  | { nullValue: null }
  | { arrayValue: { values?: FsValue[] } }
  | { mapValue: { fields?: Record<string, FsValue> } };

export interface FsDoc {
  name: string;
  id: string;
  fields: Record<string, unknown>;
}

export function decodeFsValue(val: FsValue | undefined): unknown {
  if (!val) return null;
  if ('stringValue' in val) return val.stringValue;
  if ('integerValue' in val) return Number(val.integerValue);
  if ('doubleValue' in val) return Number(val.doubleValue);
  if ('booleanValue' in val) return val.booleanValue;
  if ('timestampValue' in val) return val.timestampValue;
  if ('nullValue' in val) return null;
  if ('arrayValue' in val) return (val.arrayValue.values ?? []).map(decodeFsValue);
  if ('mapValue' in val) {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(val.mapValue.fields ?? {})) {
      out[k] = decodeFsValue(v);
    }
    return out;
  }
  return null;
}

export function encodeFsValue(value: unknown): FsValue {
  if (value === null || value === undefined) return { nullValue: null };
  if (typeof value === 'boolean') return { booleanValue: value };
  if (typeof value === 'number') {
    if (Number.isInteger(value)) return { integerValue: String(value) };
    return { doubleValue: value };
  }
  if (typeof value === 'string') return { stringValue: value };
  if (value instanceof Date) return { timestampValue: value.toISOString() };
  if (Array.isArray(value)) return { arrayValue: { values: value.map(encodeFsValue) } };
  if (typeof value === 'object') {
    const fields: Record<string, FsValue> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        fields[k] = encodeFsValue(v);
      }
    }
    return { mapValue: { fields } };
  }
  return { nullValue: null };
}

function decodeFsDoc(raw: { name?: string; fields?: Record<string, FsValue> }): FsDoc {
  const name = raw.name ?? '';
  const id = name.split('/').pop() ?? '';
  const fields: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(raw.fields ?? {})) {
    fields[k] = decodeFsValue(v);
  }
  return { name, id, fields };
}

function docUrl(docPath: string): string {
  const clean = docPath.replace(/^\/+/, '');
  return `${FIRESTORE_BASE_URL}/${clean.split('/').map(encodeURIComponent).join('/')}`;
}

export async function fsGetDoc(docPath: string, idToken?: string): Promise<FsDoc | null> {
  const headers: Record<string, string> = {};
  if (idToken) headers.Authorization = `Bearer ${idToken}`;
  const res = await fetch(docUrl(docPath), { headers });
  if (res.status === 404) return null;
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Firestore GET ${docPath} failed (${res.status}): ${text.slice(0, 200)}`);
  }
  const raw = (await res.json()) as { name?: string; fields?: Record<string, FsValue> };
  return decodeFsDoc(raw);
}

export async function fsListCollection(
  collectionId: string,
  idToken: string,
  pageSize = 200
): Promise<FsDoc[]> {
  const url = `${FIRESTORE_BASE_URL}/${encodeURIComponent(collectionId)}?pageSize=${Math.min(300, Math.max(1, pageSize))}`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${idToken}` },
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Firestore LIST ${collectionId} failed (${res.status}): ${text.slice(0, 200)}`);
  }
  const data = (await res.json()) as {
    documents?: { name?: string; fields?: Record<string, FsValue> }[];
  };
  return (data.documents ?? []).map(decodeFsDoc);
}

export async function fsDeleteDoc(docPath: string, idToken: string): Promise<void> {
  const res = await fetch(docUrl(docPath), {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${idToken}` },
  });
  if (res.status === 404) return;
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Firestore DELETE ${docPath} failed (${res.status}): ${text.slice(0, 200)}`);
  }
}

export async function fsCommitWrites(
  writes: unknown[],
  idToken: string
): Promise<{ commitTime?: string }> {
  const commitUrl = `https://firestore.googleapis.com/v1/projects/${FIREBASE_PROJECT_ID}/databases/${TESTING_DATABASE_ID}/documents:commit`;
  const res = await fetch(commitUrl, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${idToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ writes }),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Firestore COMMIT failed (${res.status}): ${text.slice(0, 300)}`);
  }
  return (await res.json()) as { commitTime?: string };
}

export function buildSetWriteWithServerTime(
  docPath: string,
  plainFields: Record<string, unknown>,
  serverTimeFields: string[],
  updateMaskFields?: string[]
): unknown {
  const cleanPath = docPath.replace(/^\/+/, '');
  const fullName = `projects/${FIREBASE_PROJECT_ID}/databases/${TESTING_DATABASE_ID}/documents/${cleanPath}`;
  const fields: Record<string, FsValue> = {};
  for (const [k, v] of Object.entries(plainFields)) {
    if (v !== undefined) fields[k] = encodeFsValue(v);
  }
  const write: Record<string, unknown> = {
    update: {
      name: fullName,
      fields,
    },
  };
  if (updateMaskFields && updateMaskFields.length > 0) {
    // Only non-server-time fields go in updateMask or all fields including transforms.
    write.updateMask = { fieldPaths: updateMaskFields };
  }
  if (serverTimeFields.length > 0) {
    write.updateTransforms = serverTimeFields.map((fieldPath) => ({
      fieldPath,
      setToServerValue: 'REQUEST_TIME',
    }));
  }
  return write;
}

export interface AccessEvaluation {
  allowed: boolean;
  isAdmin: boolean;
  isTester: boolean;
  isBlocked: boolean;
  blockReason: string | null;
  uid: string;
  email: string;
}

export async function evaluateUserAccess(
  user: VerifiedFirebaseUser
): Promise<AccessEvaluation> {
  if (!user.emailVerified) {
    return {
      allowed: false,
      isAdmin: false,
      isTester: false,
      isBlocked: false,
      blockReason: null,
      uid: user.uid,
      email: user.email,
    };
  }

  const admin = isAdminEmail(user.email);
  if (admin) {
    return {
      allowed: true,
      isAdmin: true,
      isTester: true,
      isBlocked: false,
      blockReason: null,
      uid: user.uid,
      email: user.email,
    };
  }

  const key = emailToKey(user.email);
  const [testerDoc, blockedDoc] = await Promise.all([
    TESTING_SITE ? fsGetDoc(`testers/${key}`, user.idToken).catch(() => null) : Promise.resolve(null),
    fsGetDoc(`blockedUsers/${user.uid}`, user.idToken).catch(() => null),
  ]);

  const isTester = TESTING_SITE ? testerDoc !== null : true;
  const isBlocked = blockedDoc !== null;
  const blockReason =
    blockedDoc && typeof blockedDoc.fields.reason === 'string' && blockedDoc.fields.reason
      ? blockedDoc.fields.reason
      : null;

  return {
    allowed: (TESTING_SITE ? isTester : true) && !isBlocked,
    isAdmin: false,
    isTester,
    isBlocked,
    blockReason,
    uid: user.uid,
    email: user.email,
  };
}

export { ADMIN_EMAIL };
