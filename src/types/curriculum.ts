export type LevelId = 'thcs' | 'thpt' | 'uni-1-2' | 'uni-3-4' | 'engineer';

export type LabType =
  | 'packet-journey'
  | 'tcp-handshake'
  | 'subnet-cidr'
  | 'http-sandbox'
  | 'device-match'
  | 'cli-debug'
  | 'topology-builder';

export interface LevelInfo {
  id: LevelId;
  order: number;
  badge: string;
  title: string;
  audience: string;
  subtitle: string;
  color: string;
  gradient: string;
  outcomes: string[];
  recommendedLab: LabType;
}

export interface CodeExampleTab {
  language: 'python' | 'javascript' | 'c_go';
  label: string;
  filename: string;
  code: string;
  lineNotes: { lines: string; explanation: string }[];
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface LessonSection {
  heading: string;
  body?: string;
  bullets?: string[];
  analogy?: string;
}

export interface Lesson {
  id: string;
  levelId: LevelId;
  order: number;
  title: string;
  durationMinutes: number;
  xpReward: number;
  summary: string;
  keyTakeaways: string[];
  sections: LessonSection[];
  realWorldExample: string;
  codeExamples?: CodeExampleTab[];
  interactiveLab?: LabType;
  quizzes: QuizQuestion[];
}

export interface UserProfile {
  id: number;
  username: string;
  fullName: string;
  role: 'student' | 'teacher';
  targetLevel: LevelId;
  xp: number;
  completedLessons: string[];
  quizScores: Record<string, { score: number; total: number }>;
  labsCompleted: string[];
}
