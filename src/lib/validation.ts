// Validation constants mirrored verbatim from firebase-blueprint.json and firestore.rules
export const VALIDATION = {
  ID_PATTERN: /^[a-zA-Z0-9_-]+$/,
  ID_MAX_LENGTH: 128,
  DISPLAY_NAME_MIN_LENGTH: 1,
  DISPLAY_NAME_MAX_LENGTH: 100,
  EMAIL_MAX_LENGTH: 200,
  PHOTO_URL_MAX_LENGTH: 500,
  PROJECT_NAME_MIN_LENGTH: 1,
  PROJECT_NAME_MAX_LENGTH: 80,
  PROJECT_DESC_MAX_LENGTH: 300,
  PROJECT_CODE_MAX_LENGTH: 32000,
  MAX_CIRCUIT_PARTS: 100,
  MAX_CIRCUIT_WIRES: 200,
  LEARNER_NAME_MIN: 1,
  LEARNER_NAME_MAX: 100,
  LEARNER_SCHOOL_MIN: 1,
  LEARNER_SCHOOL_MAX: 120,
  LEARNER_AGE_MIN: 1,
  LEARNER_AGE_MAX: 120,
  EMAIL_PATTERN: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
} as const;

export function getLearningModeForAge(age: number): 'junior' | 'standard' {
  return age <= 12 ? 'junior' : 'standard';
}

export function validateProjectName(raw: string): string | null {
  const trimmed = raw.trim();
  if (trimmed.length < VALIDATION.PROJECT_NAME_MIN_LENGTH) {
    return 'Project name is required.';
  }
  if (trimmed.length > VALIDATION.PROJECT_NAME_MAX_LENGTH) {
    return `Project name must be ${VALIDATION.PROJECT_NAME_MAX_LENGTH} characters or fewer.`;
  }
  return null;
}

export function validateProjectDescription(raw: string): string | null {
  if (raw.length > VALIDATION.PROJECT_DESC_MAX_LENGTH) {
    return `Description must be ${VALIDATION.PROJECT_DESC_MAX_LENGTH} characters or fewer.`;
  }
  return null;
}

export function validateProjectCode(raw: string): string | null {
  if (raw.length > VALIDATION.PROJECT_CODE_MAX_LENGTH) {
    return `Sketch code must be ${VALIDATION.PROJECT_CODE_MAX_LENGTH.toLocaleString()} characters or fewer.`;
  }
  return null;
}

export function validateLearnerName(raw: string): string | null {
  const trimmed = raw.trim();
  if (trimmed.length < VALIDATION.LEARNER_NAME_MIN) {
    return 'Please enter your name.';
  }
  if (trimmed.length > VALIDATION.LEARNER_NAME_MAX) {
    return `Name must be ${VALIDATION.LEARNER_NAME_MAX} characters or fewer.`;
  }
  return null;
}

export function validateLearnerAge(raw: number): string | null {
  if (!Number.isInteger(raw) || raw < VALIDATION.LEARNER_AGE_MIN || raw > VALIDATION.LEARNER_AGE_MAX) {
    return `Enter a valid age between ${VALIDATION.LEARNER_AGE_MIN} and ${VALIDATION.LEARNER_AGE_MAX}.`;
  }
  return null;
}

export function validateSchool(raw: string): string | null {
  const trimmed = raw.trim();
  if (trimmed.length < VALIDATION.LEARNER_SCHOOL_MIN) {
    return 'Enter your school/institute name, or choose "Other".';
  }
  if (trimmed.length > VALIDATION.LEARNER_SCHOOL_MAX) {
    return `School name must be ${VALIDATION.LEARNER_SCHOOL_MAX} characters or fewer.`;
  }
  return null;
}

export function validateEmailAddress(raw: string): string | null {
  const trimmed = raw.trim();
  if (!VALIDATION.EMAIL_PATTERN.test(trimmed) || trimmed.length > VALIDATION.EMAIL_MAX_LENGTH) {
    return 'Please enter a valid email address.';
  }
  return null;
}
