import type { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Timestamp,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  VALIDATION,
  validateProjectCode,
  validateProjectDescription,
  validateProjectName,
} from '../lib/validation';
import {
  DEFAULT_STARTER_SKETCH,
  type CircuitPart,
  type CircuitWire,
  type Project,
} from '../types/project';

const USERS_COLLECTION = 'users';
const PROJECTS_COLLECTION = 'projects';

function generateProjectId(): string {
  const randomPart =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 16)
      : Math.random().toString(36).slice(2, 12);
  return `proj_${Date.now().toString(36)}_${randomPart}`;
}

function getTimestampMs(ts: Timestamp | null | undefined): number {
  if (!ts) return 0;
  try {
    return ts.toMillis();
  } catch {
    return 0;
  }
}

export async function upsertUserProfile(user: User): Promise<void> {
  if (!user.uid || !user.email) return;
  const userPath = `${USERS_COLLECTION}/${user.uid}`;
  const userRef = doc(db, USERS_COLLECTION, user.uid);

  const safeDisplayName = (user.displayName || user.email.split('@')[0] || 'Maker')
    .trim()
    .slice(0, VALIDATION.DISPLAY_NAME_MAX_LENGTH);
  const safeEmail = user.email.slice(0, VALIDATION.EMAIL_MAX_LENGTH);
  const safePhotoURL =
    user.photoURL && user.photoURL.length <= VALIDATION.PHOTO_URL_MAX_LENGTH
      ? user.photoURL
      : undefined;

  try {
    const snap = await getDoc(userRef);
    if (!snap.exists()) {
      const payload: Record<string, unknown> = {
        uid: user.uid,
        displayName: safeDisplayName,
        email: safeEmail,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (safePhotoURL) {
        payload.photoURL = safePhotoURL;
      }
      await setDoc(userRef, payload);
    } else {
      const existingData = snap.data();
      const needsNameUpdate = existingData.displayName !== safeDisplayName;
      const needsPhotoUpdate =
        safePhotoURL !== undefined && existingData.photoURL !== safePhotoURL;
      if (needsNameUpdate || needsPhotoUpdate) {
        const updates: Record<string, unknown> = {
          displayName: safeDisplayName,
          updatedAt: serverTimestamp(),
        };
        if (safePhotoURL !== undefined) {
          updates.photoURL = safePhotoURL;
        }
        await updateDoc(userRef, updates);
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }
}

export async function listUserProjects(ownerId: string): Promise<Project[]> {
  if (!ownerId) return [];
  try {
    const q = query(
      collection(db, PROJECTS_COLLECTION),
      where('ownerId', '==', ownerId),
      limit(50)
    );
    const snapshot = await getDocs(q);
    const projects = snapshot.docs.map((docSnap) => {
      const data = docSnap.data();
      return {
        id: String(data.id ?? docSnap.id),
        ownerId: String(data.ownerId ?? ownerId),
        name: String(data.name ?? 'Untitled Project'),
        description: String(data.description ?? ''),
        board: 'arduino-uno',
        code: String(data.code ?? ''),
        circuitParts: Array.isArray(data.circuitParts) ? (data.circuitParts as CircuitPart[]) : [],
        circuitWires: Array.isArray(data.circuitWires) ? (data.circuitWires as CircuitWire[]) : [],
        createdAt: (data.createdAt as Timestamp | undefined) ?? null,
        updatedAt: (data.updatedAt as Timestamp | undefined) ?? null,
      } satisfies Project;
    });
    return projects.sort((a, b) => getTimestampMs(b.updatedAt) - getTimestampMs(a.updatedAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, PROJECTS_COLLECTION);
  }
}

export async function getUserProject(projectId: string): Promise<Project | null> {
  const path = `${PROJECTS_COLLECTION}/${projectId}`;
  try {
    const snap = await getDoc(doc(db, PROJECTS_COLLECTION, projectId));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      id: String(data.id ?? snap.id),
      ownerId: String(data.ownerId ?? ''),
      name: String(data.name ?? 'Untitled Project'),
      description: String(data.description ?? ''),
      board: 'arduino-uno',
      code: String(data.code ?? ''),
      circuitParts: Array.isArray(data.circuitParts) ? (data.circuitParts as CircuitPart[]) : [],
      circuitWires: Array.isArray(data.circuitWires) ? (data.circuitWires as CircuitWire[]) : [],
      createdAt: (data.createdAt as Timestamp | undefined) ?? null,
      updatedAt: (data.updatedAt as Timestamp | undefined) ?? null,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function createProject(
  ownerId: string,
  name: string,
  description: string
): Promise<Project> {
  const nameErr = validateProjectName(name);
  if (nameErr) throw new Error(nameErr);
  const descErr = validateProjectDescription(description);
  if (descErr) throw new Error(descErr);

  const projectId = generateProjectId();
  const path = `${PROJECTS_COLLECTION}/${projectId}`;
  const cleanName = name.trim();
  const cleanDesc = description.trim();

  try {
    await setDoc(doc(db, PROJECTS_COLLECTION, projectId), {
      id: projectId,
      ownerId,
      name: cleanName,
      description: cleanDesc,
      board: 'arduino-uno',
      code: DEFAULT_STARTER_SKETCH,
      circuitParts: [],
      circuitWires: [],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }

  const created = await getUserProject(projectId);
  if (!created) {
    throw new Error('Project was created but could not be loaded back.');
  }
  return created;
}

export async function renameProject(
  projectId: string,
  name: string,
  description: string
): Promise<void> {
  const nameErr = validateProjectName(name);
  if (nameErr) throw new Error(nameErr);
  const descErr = validateProjectDescription(description);
  if (descErr) throw new Error(descErr);

  const path = `${PROJECTS_COLLECTION}/${projectId}`;
  try {
    await updateDoc(doc(db, PROJECTS_COLLECTION, projectId), {
      name: name.trim(),
      description: description.trim(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

function sanitizePart(part: CircuitPart): CircuitPart {
  const clean: CircuitPart = {
    id: String(part.id),
    type: part.type,
    x: Math.round(Number(part.x) || 0),
    y: Math.round(Number(part.y) || 0),
    rotation: Math.round(Number(part.rotation ?? 0)),
    label: String(part.label ?? ''),
  };
  if (part.props) {
    const cleanProps: NonNullable<CircuitPart['props']> = {};
    if (part.props.ledColor !== undefined) cleanProps.ledColor = part.props.ledColor;
    if (part.props.resistanceOhms !== undefined) {
      cleanProps.resistanceOhms = Number(part.props.resistanceOhms);
    }
    if (part.props.capacitanceUf !== undefined) {
      cleanProps.capacitanceUf = Number(part.props.capacitanceUf);
    }
    if (part.props.distanceCm !== undefined) {
      cleanProps.distanceCm = Number(part.props.distanceCm);
    }
    if (part.props.potPercent !== undefined) {
      cleanProps.potPercent = Number(part.props.potPercent);
    }
    if (part.props.servoAngle !== undefined) {
      cleanProps.servoAngle = Number(part.props.servoAngle);
    }
    if (part.props.tempC !== undefined) {
      cleanProps.tempC = Number(part.props.tempC);
    }
    if (part.props.humidityPct !== undefined) {
      cleanProps.humidityPct = Number(part.props.humidityPct);
    }
    if (part.props.gasPpm !== undefined) {
      cleanProps.gasPpm = Number(part.props.gasPpm);
    }
    if (part.props.moisturePct !== undefined) {
      cleanProps.moisturePct = Number(part.props.moisturePct);
    }
    if (part.props.detected !== undefined) {
      cleanProps.detected = Boolean(part.props.detected);
    }
    if (part.props.supplyVolts !== undefined) {
      cleanProps.supplyVolts = Number(part.props.supplyVolts);
    }
    if (part.props.supplyOn !== undefined) {
      cleanProps.supplyOn = Boolean(part.props.supplyOn);
    }
    if (Object.keys(cleanProps).length > 0) {
      clean.props = cleanProps;
    }
  }
  return clean;
}

function sanitizeWire(wire: CircuitWire): CircuitWire {
  return {
    id: String(wire.id),
    fromPartId: String(wire.fromPartId),
    fromPin: String(wire.fromPin),
    toPartId: String(wire.toPartId),
    toPin: String(wire.toPin),
    color: String(wire.color || '#dc2626'),
  };
}

export async function saveProjectWorkspace(
  projectId: string,
  code: string,
  circuitParts: CircuitPart[],
  circuitWires: CircuitWire[]
): Promise<void> {
  const codeErr = validateProjectCode(code);
  if (codeErr) throw new Error(codeErr);
  if (circuitParts.length > VALIDATION.MAX_CIRCUIT_PARTS) {
    throw new Error(`Maximum of ${VALIDATION.MAX_CIRCUIT_PARTS} parts allowed.`);
  }
  if (circuitWires.length > VALIDATION.MAX_CIRCUIT_WIRES) {
    throw new Error(`Maximum of ${VALIDATION.MAX_CIRCUIT_WIRES} wires allowed.`);
  }

  const cleanParts = circuitParts.map(sanitizePart);
  const cleanWires = circuitWires.map(sanitizeWire);

  const path = `${PROJECTS_COLLECTION}/${projectId}`;
  try {
    await updateDoc(doc(db, PROJECTS_COLLECTION, projectId), {
      code,
      circuitParts: cleanParts,
      circuitWires: cleanWires,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteProject(projectId: string): Promise<void> {
  const path = `${PROJECTS_COLLECTION}/${projectId}`;
  try {
    await deleteDoc(doc(db, PROJECTS_COLLECTION, projectId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
