export interface ExamMetadataConfig {
  id: string;
  name: string;
  shortName: string;
  category: string;
  description: string;
  questionCount: number;
  durationMinutes: number;
  passingScore: number;
  testSetCount: number;
  domains: string[];
  icon: string;
}

export interface ExamRuntimeConfig {
  mode: 'full' | 'section';
  selectedDomain: string;
  testSet: number;
}

export interface Score {
  correct: number;
  total: number;
  percentage: number;
}

export interface DomainScore {
  domain: string;
  correct: number;
  total: number;
  percentage: number;
}

export interface ExamAttempt {
  id: string;
  examId: string;
  testSet: number;
  mode: 'full' | 'section';
  selectedDomain?: string;
  score: number;
  totalQuestions: number;
  percentage: number;
  passed: boolean;
  domainScores: DomainScore[];
  timeElapsed: number;
  completedAt: number;
  answers: Record<number, number | number[]>;
}

export interface ExamHistory {
  examId: string;
  attempts: ExamAttempt[];
  bestScore: number;
  averageScore: number;
  totalAttempts: number;
  lastAttempt: number | null;
}

export interface DomainStudyGuide {
  domain: string;
  weight: number;
  keyTopics: string[];
  totalQuestions: number;
  averageDifficulty: number;
  resources: string[];
}
