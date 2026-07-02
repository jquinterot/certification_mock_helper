import { describe, it, expect } from 'vitest';
import { renderWithProviders } from '@/test/utils/render';
import ExamTestPage from './page';
import { screen } from '@testing-library/react';
import { awsDarkTheme } from '@/lib/theme';

describe('Exam [examId]/test route', () => {
  it('renders the ExamSession', () => {
    renderWithProviders(<ExamTestPage />, {
      appContextValue: {
        theme: awsDarkTheme,
        themeMode: 'dark',
        toggleThemeMode: () => {},
        selectedExamId: 'aws-ml',
        examDuration: 7200,
        exam: {
          activeQuestions: [
            {
              id: 1,
              question: 'Test question?',
              options: ['A', 'B', 'C', 'D'],
              correctAnswer: 0,
              explanation: 'Test explanation',
              domain: 'Test',
              shuffledOptions: ['A', 'B', 'C', 'D'],
              shuffledCorrectIndex: 0,
            },
          ],
          currentQuestion: 0,
          answers: {},
          showExplanation: false,
          flaggedQuestions: new Set(),
          showResults: false,
          config: { testSet: 1, mode: 'full' as const },
          flaggedCount: 0,
          answeredCount: 0,
          selectAnswer: () => {},
          toggleFlag: () => {},
          toggleExplanation: () => {},
          goToPrevious: () => {},
          goToNext: () => {},
          goToQuestion: () => {},
          goToNextFlagged: () => {},
        },
        timer: { timer: 7200, isRunning: false },
        showExitDialog: false,
        showSubmitDialog: false,
        handleSubmit: () => {},
        handleExit: () => {},
        handleSave: () => {},
        closeExitDialog: () => {},
        closeSubmitDialog: () => {},
        handleLeave: () => {},
        handleConfirmSubmit: () => {},
      },
    });
    expect(screen.getByTestId('exit-button')).toBeDefined();
  });
});
