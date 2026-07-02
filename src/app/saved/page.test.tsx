import { describe, it, expect } from 'vitest';
import { renderWithProviders } from '@/test/utils/render';
import SavedPage from './page';
import { screen } from '@testing-library/react';
import { awsDarkTheme } from '@/lib/theme';

describe('Saved route', () => {
  it('renders the ExamHistory', () => {
    renderWithProviders(<SavedPage />, {
      appContextValue: {
        selectedExamConfig: { id: 'aws-ml', title: 'AWS Machine Learning' },
        savedResults: [],
        handleBackToHome: () => {},
        handleSelectResult: () => {},
        theme: awsDarkTheme,
      },
    });
    expect(screen.getByText(/no exam attempts/i)).toBeDefined();
  });
});
