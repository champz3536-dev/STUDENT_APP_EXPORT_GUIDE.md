export const TESTING_SITE = true;
export const ADMIN_EMAIL = 'electrolab360@gmail.com';
export const EXPECTED_PROJECT_ID = 'pacific-hologram-zw1rw';
export const EXPECTED_TESTING_DB_ID = 'ai-studio-electrolab360tes-6a8df861-a0c3-46a5-b40d-95df58272c72';

export function isAdminEmail(email: string | null | undefined): boolean {
  return (email ?? '').trim().toLowerCase() === ADMIN_EMAIL;
}

/**
 * Deterministic Firestore document ID encoding matching `emailToKey()` in firestore.rules.
 * Always passes `^[a-zA-Z0-9_\-]+$` for valid email addresses.
 */
export function emailToKey(email: string): string {
  return email
    .trim()
    .toLowerCase()
    .replace(/%/g, '_PCT_')
    .replace(/\+/g, '_PLUS_')
    .replace(/@/g, '_AT_')
    .replace(/\./g, '_DOT_');
}

export const LEVEL_COMPLETION_REQUIREMENTS = {
  L1: {
    experiments: Array.from({ length: 15 }, (_, i) => `exp-${i + 1}`),
    projects: ['proj-l1-traffic', 'proj-l1-doorbell'],
    title: 'Arduino Beginner Certificate',
    levelLabel: 'Beginner · Experiments 1–15',
  },
  L2: {
    experiments: Array.from({ length: 15 }, (_, i) => `exp-${i + 16}`),
    projects: ['proj-l2-nightlamp', 'proj-l2-tempalarm'],
    title: 'Arduino Basic Certificate',
    levelLabel: 'Basic · Experiments 16–30',
  },
  L3: {
    experiments: Array.from({ length: 15 }, (_, i) => `exp-${i + 31}`),
    projects: ['proj-l3-parking', 'proj-l3-dustbin'],
    title: 'Arduino Intermediate Certificate',
    levelLabel: 'Intermediate · Experiments 31–45',
  },
  L4: {
    experiments: Array.from({ length: 15 }, (_, i) => `exp-${i + 46}`),
    projects: ['proj-l4-blindstick', 'proj-l4-home'],
    title: 'Arduino Advanced Certificate',
    levelLabel: 'Advanced · Experiments 46–60',
  },
  ALL: {
    experiments: Array.from({ length: 60 }, (_, i) => `exp-${i + 1}`),
    projects: [
      'proj-l1-traffic',
      'proj-l1-doorbell',
      'proj-l2-nightlamp',
      'proj-l2-tempalarm',
      'proj-l3-parking',
      'proj-l3-dustbin',
      'proj-l4-blindstick',
      'proj-l4-home',
    ],
    title: 'Learning with Arduino',
    levelLabel: 'All 4 Levels · Complete Track',
  },
} as const;

export type CertTierKey = keyof typeof LEVEL_COMPLETION_REQUIREMENTS;

/**
 * Formats school/institute line for certificates. Returns empty string when "Other".
 */
export function formatSchoolForCertificate(school: string | null | undefined): string {
  const clean = (school ?? '').trim();
  if (!clean || clean.toLowerCase() === 'other') return '';
  return clean;
}

/**
 * Calculates exact earned points for a specific level or the full course from completed IDs.
 * Every experiment quiz is 10 pts, each of its 3 tasks is 5 pts, and each capstone project is 50 pts.
 */
export function computeTierPoints(
  tier: CertTierKey,
  completedExperiments: string[],
  completedTasks: string[],
  completedProjects: string[]
): number {
  const req = LEVEL_COMPLETION_REQUIREMENTS[tier];
  const expSet = new Set(completedExperiments);
  const projSet = new Set(completedProjects);
  const taskSet = new Set(completedTasks);

  let points = 0;
  const reqExpSet = new Set<string>(req.experiments);

  for (const expId of req.experiments) {
    if (expSet.has(expId)) {
      points += 10;
    }
  }

  for (const taskKey of taskSet) {
    const colonIdx = taskKey.indexOf(':');
    if (colonIdx <= 0) continue;
    const expId = taskKey.slice(0, colonIdx);
    const taskId = taskKey.slice(colonIdx + 1);
    if (reqExpSet.has(expId) && (taskId === 't1' || taskId === 't2' || taskId === 't3')) {
      points += 5;
    }
  }

  for (const projId of req.projects) {
    if (projSet.has(projId)) {
      points += 50;
    }
  }

  return points;
}
