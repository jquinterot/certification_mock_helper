export interface QuestionAnalytics {
  questionId: number;
  examId: string;
  timesSeen: number;
  timesCorrect: number;
  lastSeen: number;
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface WeaknessAnalysis {
  examId: string;
  weakestDomains: {
    domain: string;
    averageScore: number;
    questionCount: number;
    missedQuestionIds: number[];
  }[];
  recommendedStudyOrder: string[];
}
