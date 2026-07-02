import { describe, it, expect } from 'vitest';
import { renderWithProviders } from '@/test/utils/render';
import ExamResultsPage from './page';
import { screen } from '@testing-library/react';
import { awsDarkTheme } from '@/lib/theme';

describe('Exam [examId]/results route', () => {
  it('renders the ResultsScreen', () => {
    renderWithProviders(<ExamResultsPage />, {
      appContextValue: {
        exam: {
          score: { percentage: 70, total: 10, correct: 7, incorrect: 3, unanswered: 0 },
          domainScores: {
            'Data Engineering': { correct: 3, total: 5 },
            'Modeling': { correct: 4, total: 5 },
          },
          config: { testSet: 1, mode: 'full' as const },
          flaggedCount: 0,
          answers: {},
        },
        timer: { timer: 600, isRunning: false },
        theme: awsDarkTheme,
        themeMode: 'dark',
        toggleThemeMode: () => {},
        selectedExamId: 'aws-ml',
        selectedExamConfig: { id: 'aws-ml', title: 'AWS Machine Learning', passingScore: 75 },
        questions: [],
        handleReview: () => {},
        handleReviewFlagged: () => {},
        handleReset: () => {},
        handleBackToHome: () => {},
      },
    });
    expect(screen.getByText(/result/i)).toBeDefined();
  });
});
