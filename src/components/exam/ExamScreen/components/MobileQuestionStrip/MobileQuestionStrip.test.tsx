import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MobileQuestionStrip } from './MobileQuestionStrip';
import { awsDarkTheme } from '@/lib/theme';

describe('MobileQuestionStrip', () => {
  it('renders a button for each question', () => {
    render(
      <MobileQuestionStrip
        questions={[
          { id: 1, question: 'Q1', options: ['A', 'B'], correctAnswer: 0, explanation: '', domain: 'Test', shuffledOptions: ['A', 'B'], shuffledCorrectIndex: 0 },
          { id: 2, question: 'Q2', options: ['A', 'B'], correctAnswer: 0, explanation: '', domain: 'Test', shuffledOptions: ['A', 'B'], shuffledCorrectIndex: 0 },
        ]}
        currentQuestion={0}
        answers={{}}
        flaggedQuestions={new Set()}
        showResults={false}
        theme={awsDarkTheme}
        onGoToQuestion={() => {}}
      />
    );
    expect(screen.getByLabelText('Question 1')).toBeDefined();
    expect(screen.getByLabelText('Question 2')).toBeDefined();
  });
});
