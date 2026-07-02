export interface ExamQuestion {
  id: number;
  domain: string;
  question: string;
  options: string[];
  correctAnswer: number | number[];
  correctAnswers?: number[];
  explanation: string;
}

export interface ShuffledQuestion extends ExamQuestion {
  shuffledOptions: string[];
  shuffledCorrectIndex: number | number[];
}
