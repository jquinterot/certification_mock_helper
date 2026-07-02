import { describe, it, expect } from 'vitest';
import { renderWithProviders } from '@/test/utils/render';
import { ExamScreen } from './ExamScreen';
import { screen } from '@testing-library/react';
import { awsDarkTheme } from '@/lib/theme';

describe('ExamScreen', () => {
  it('renders exit button and question navigation', () => {
    renderWithProviders(<ExamScreen />, {
      appContextValue: {
        theme: awsDarkTheme,
        themeMode: 'dark',
        toggleThemeMode: () => {},
        selectedExamId: 'aws-ml',
        examDuration: 7200,
        handleSubmit: () => {},
        handleExit: () => {},
        handleSave: () => {},
        exam: {
          activeQuestions: [
            {
              id: 1,
              question: 'What is ML?',
              options: ['Supervised', 'Unsupervised', 'Reinforcement', 'All'],
              correctAnswer: 3,
              explanation: 'All are ML paradigms.',
              domain: 'ML Fundamentals',
              shuffledOptions: ['Supervised', 'Unsupervised', 'Reinforcement', 'All'],
              shuffledCorrectIndex: 3,
            },
            {
              id: 2,
              question: 'What is overfitting?',
              options: ['A', 'B', 'C', 'D'],
              correctAnswer: 0,
              explanation: 'Test.',
              domain: 'ML Fundamentals',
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
    expect(screen.getByTestId('previous-button')).toBeDefined();
    expect(screen.getByTestId('flag-button')).toBeDefined();
  });
});
