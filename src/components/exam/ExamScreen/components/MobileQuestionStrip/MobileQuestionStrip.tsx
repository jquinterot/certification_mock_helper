'use client';

import { checkAnswer } from '@/lib/questions/shuffle';
import type { ShuffledQuestion } from '@/types';
import type { Theme } from '@/lib/theme';

interface MobileQuestionStripProps {
  questions: ShuffledQuestion[];
  currentQuestion: number;
  answers: Record<number, number | number[]>;
  flaggedQuestions: Set<number>;
  showResults: boolean;
  theme: Theme;
  onGoToQuestion: (index: number) => void;
}

export function MobileQuestionStrip({
  questions,
  currentQuestion,
  answers,
  flaggedQuestions,
  showResults,
  theme,
  onGoToQuestion,
}: MobileQuestionStripProps) {
  return (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white/10 dark:bg-slate-900/80 backdrop-blur-lg border-t border-white/10 dark:border-slate-700/50 p-4">
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
        {questions.map((_, idx) => {
          const isAnswered = idx in answers;
          const isCorrect = checkAnswer(questions[idx], answers[idx]);
          const isFlagged = flaggedQuestions.has(idx);
          const isCurrent = idx === currentQuestion;

          let className = 'w-8 h-8 rounded-lg text-xs font-semibold flex items-center justify-center flex-shrink-0 transition-all cursor-pointer';

          if (isCurrent) {
            className += ` ${theme.currentQuestion} text-white`;
          } else if (isAnswered && isCorrect) {
            className += ' bg-green-500/30 text-green-400';
          } else if (isAnswered && !isCorrect) {
            className += ' bg-red-500/30 text-red-400';
          } else {
            className += ' bg-white/10 dark:bg-slate-700/50 text-slate-400';
          }

          if (isFlagged) {
            className += ' ring-2 ring-yellow-400';
          }

          return (
            <button
              key={idx}
              onClick={() => onGoToQuestion(idx)}
              className={className}
              title={isFlagged ? 'Flagged for review' : `Question ${idx + 1}`}
              aria-label={`Question ${idx + 1}${isFlagged ? ', flagged for review' : ''}`}
            >
              {idx + 1}
            </button>
          );
        })}
      </div>
    </div>
  );
}
