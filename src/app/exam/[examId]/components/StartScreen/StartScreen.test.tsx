import { describe, it, expect } from 'vitest';
import { renderWithProviders } from '@/test/utils/render';
import { StartScreen } from './StartScreen';
import { screen } from '@testing-library/react';
import { awsDarkTheme } from '@/lib/theme';

describe('StartScreen', () => {
  it('renders back button and exam info', () => {
    renderWithProviders(<StartScreen />, {
      appContextValue: {
        selectedExamConfig: {
          id: 'aws-ml',
          title: 'AWS Machine Learning',
          shortName: 'AWS ML',
        },
        selectedExamId: 'aws-ml',
        selectedDomain: 'all',
        selectedTestSet: 1,
        examMode: 'full',
        sectionDomainStats: [
          { domain: 'Data Engineering', set1Count: 14, set2Count: 14, set3Count: 14 },
          { domain: 'Modeling', set1Count: 25, set2Count: 25, set3Count: 25 },
          { domain: 'Exploratory Data Analysis', set1Count: 8, set2Count: 8, set3Count: 8 },
          { domain: 'ML Implementation', set1Count: 18, set2Count: 18, set3Count: 18 },
        ],
        totalQuestions: 65,
        maxTestSets: 4,
        filteredSavedTests: [],
        handleStartExam: () => {},
        handleBackToCategory: () => {},
        handleViewHistory: () => {},
        handleModeChange: () => {},
        handleTestSetChange: () => {},
        handleDomainChange: () => {},
        theme: awsDarkTheme,
      },
    });
    expect(screen.getByTestId('back-button')).toBeDefined();
  });
});
