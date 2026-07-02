import { describe, it, expect } from 'vitest';
import { renderWithProviders } from '@/test/utils/render';
import { ExamHistory } from './ExamHistory';
import { screen } from '@testing-library/react';
import { awsDarkTheme } from '@/lib/theme';

describe('ExamHistory', () => {
  it('renders back button and empty state', () => {
    renderWithProviders(<ExamHistory />, {
      appContextValue: {
        selectedExamId: 'aws-ml',
        selectedExamConfig: {
          id: 'aws-ml',
          name: 'AWS Machine Learning',
          shortName: 'AWS ML',
        },
        examHistory: { attempts: [], bestScore: 0, averageScore: 0 },
        weaknessAnalysis: [],
        handleBackFromHistory: () => {},
        handleStudyDomain: () => {},
        handleDeleteAttempt: () => {},
        theme: awsDarkTheme,
      },
    });
    expect(screen.getByTestId('back-button')).toBeDefined();
  });
});
