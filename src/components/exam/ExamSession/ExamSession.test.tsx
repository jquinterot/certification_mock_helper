import { describe, it, expect } from 'vitest';
import { renderWithProviders } from '@/test/utils/render';
import { ExamSession } from './ExamSession';
import { screen } from '@testing-library/react';
import { awsDarkTheme } from '@/lib/theme';

describe('ExamSession', () => {
  it('renders the exam screen with header', () => {
    renderWithProviders(<ExamSession />, {
      appContextValue: {
        theme: awsDarkTheme,
        themeMode: 'dark',
        toggleThemeMode: () => {},
        selectedExamId: 'aws-ml',
        examDuration: 7200,
        showExitDialog: false,
        showSubmitDialog: false,
        closeExitDialog: () => {},
        closeSubmitDialog: () => {},
        handleSave: () => {},
        handleLeave: () => {},
        handleConfirmSubmit: () => {},
        handleSubmit: () => {},
        handleExit: () => {},
        exam: {
          activeQuestions: [
            {
              id: 1,
              question: 'Test question?',
              options: ['A', 'B', 'C', 'D'],
              correctAnswer: 0,
              explanation: 'Test',
              domain: 'Test',
              shuffledOptions: ['A', 'B', 'C', 'D'],
              shuffledCorrectIndex: 0,
            },
          ],
          currentQuestion: 0,
          answers: {},
          showExplanation: {},
          flaggedQuestions: new Set(),
          showResults: false,
          config: { testSet: 1, mode: 'full' as const, selectedDomain: '' },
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
      },
    });
    expect(screen.getByTestId('exit-button')).toBeDefined();
  });
});
