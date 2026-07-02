export interface SavedTest {
  id: string;
  examId: string;
  timestamp: number;
  mode: 'full' | 'section';
  selectedDomain: string;
  testSet: number;
  currentQuestion: number;
  answers: Record<number, number | number[]>;
  flaggedQuestions: number[];
  timer: number;
  questionCount: number;
  answeredCount: number;
  questionSeed: number;
  status: 'in-progress' | 'submitted';
}
