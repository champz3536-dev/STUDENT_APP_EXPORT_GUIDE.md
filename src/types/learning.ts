import type { Timestamp } from 'firebase/firestore';
import type { CircuitPart, CircuitWire, PartType } from './project';

export type LearningMode = 'junior' | 'standard';

export interface LearnerProfile {
  uid: string;
  fullName: string;
  email: string;
  age: number;
  school: string;
  learningMode: LearningMode;
  isMinor?: boolean;
  guardianConsent?: boolean;
  guardianName?: string;
  guardianEmail?: string;
  guardianRelationship?: 'Parent' | 'Legal Guardian';
  consentMethod?: 'parent-google-signin';
  consentVerifiedAt?: Timestamp | null;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface LearnerProgress {
  uid: string;
  completedExperiments: string[];
  completedTasks: string[];
  completedProjects: string[];
  quizScores: Record<string, number>;
  totalPoints: number;
  certificateId?: string;
  certificateIssuedAt?: Timestamp | null;
  certificateIds?: Partial<Record<'L1' | 'L2' | 'L3' | 'L4' | 'ALL', string>>;
  certificateIssuedDates?: Partial<Record<'L1' | 'L2' | 'L3' | 'L4' | 'ALL', string>>;
  updatedAt: Timestamp | null;
}

export interface ComponentLessonCard {
  partType: PartType | 'jumper-wire';
  name: string;
  juniorName: string;
  purpose: string;
  juniorPurpose: string;
  pins: { name: string; role: string }[];
}

export interface WireExplanation {
  id: string;
  from: string;
  to: string;
  color: string;
  colorName: string;
  why: string;
  juniorWhy: string;
}

export interface CodeLineExplanation {
  line: string;
  explain: string;
  juniorExplain: string;
}

export interface LearningTask {
  id: string;
  title: string;
  changePrompt: string;
  juniorChangePrompt: string;
  predictQuestion: string;
  predictOptions: string[];
  correctPredictionIndex: number;
  explanation: string;
  points: number;
}

export interface QuizQuestion {
  id: string;
  question: string;
  juniorQuestion: string;
  options: string[];
  correctIndex: number;
  why: string;
}

export type BlockKind =
  | 'led-on'
  | 'led-off'
  | 'wait'
  | 'if-button'
  | 'if-switch'
  | 'buzzer-on'
  | 'buzzer-off'
  | 'tone'
  | 'no-tone'
  | 'rgb-color';

export interface CodingBlock {
  id: string;
  kind: BlockKind;
  pin?: number;
  ms?: number;
  freq?: number;
  colorName?: 'Red' | 'Green' | 'Blue' | 'Yellow' | 'Cyan' | 'Purple' | 'White' | 'Off';
  label?: string;
}

export interface WiringRequirement {
  requiredPartCounts: Partial<Record<PartType, number>>;
  connections: {
    label: string;
    juniorLabel: string;
    fromType: PartType;
    fromPin: string;
    toType: PartType;
    toPin: string;
    allowViaResistor?: boolean;
  }[];
  mustPassElectricalChecks?: boolean;
}

export interface FullExperimentLesson {
  id: string;
  number: number;
  level: 1 | 2 | 3 | 4;
  title: string;
  juniorTitle: string;
  summary: string;
  points: number;
  aim: string;
  juniorAim: string;
  fullInstructions?: string[];
  juniorFullInstructions?: string[];
  whatYouLearn: string[];
  juniorWhatYouLearn: string[];
  adultHelperNote: string;
  components: ComponentLessonCard[];
  wireSteps: WireExplanation[];
  wiringCheck: WiringRequirement;
  starterParts: () => CircuitPart[];
  solutionCircuit: () => { parts: CircuitPart[]; wires: CircuitWire[] };
  code: string;
  codeLines: CodeLineExplanation[];
  defaultBlocks: CodingBlock[];
  allowedBlockKinds: BlockKind[];
  blockPins: { label: string; pin: number }[];
  runExpectation: string;
  juniorRunExpectation: string;
  runWhy: string;
  juniorRunWhy: string;
  tasks: LearningTask[];
  quiz: QuizQuestion[];
  simulatorStatus?: 'supported' | 'partial' | 'needs-part';
  simulatorNote?: string;
}

export interface PlannedCurriculumItem {
  id: string;
  number: number;
  level: 1 | 2 | 3 | 4;
  title: string;
  topic: string;
  simulatorStatus: 'supported' | 'partial' | 'needs-part';
  missingParts?: string[];
}

export interface LevelProjectItem {
  id: string;
  level: 1 | 2 | 3 | 4;
  title: string;
  requirements: string[];
  points: number;
  simulatorStatus: 'supported' | 'partial' | 'needs-part';
  missingParts?: string[];
}

export interface SimulatorGapItem {
  partName: string;
  usedIn: string;
  status: 'needs-part' | 'visual-only';
  note: string;
}
