import { describe, it, expect } from 'vitest';
import { renderWithProviders } from '@/test/utils/render';
import ExamStartPage from './page';
import { screen } from '@testing-library/react';
import { awsDarkTheme } from '@/lib/theme';

describe('Exam [examId] route', () => {
  it('renders the StartScreen', () => {
    renderWithProviders(<ExamStartPage />, {
      appContextValue: {
        selectedExamConfig: { id: 'aws-ml', title: 'AWS Machine Learning' },
        selectedExamId: 'aws-ml',
        selectedDomain: 'all',
        selectedTestSet: 1,
        examMode: 'full',
        sectionDomainStats: [
          { domain: 'Data Engineering', set1Count: 14, set2Count: 14, set3Count: 14 },
          { domain: 'Exploratory Data Analysis', set1Count: 8, set2Count: 8, set3Count: 8 },
          { domain: 'Modeling', set1Count: 25, set2Count: 25, set3Count: 25 },
          { domain: 'ML Implementation and Operations', set1Count: 18, set2Count: 18, set3Count: 18 },
        ],
        handleStartExam: () => {},
        handleBackToCategory: () => {},
        theme: awsDarkTheme,
        maxTestSets: 4,
        filteredSavedTests: [],
      },
    });
    expect(screen.getByText(/start/i)).toBeDefined();
  });
});
