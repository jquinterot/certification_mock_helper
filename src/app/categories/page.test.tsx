import { describe, it, expect } from 'vitest';
import { renderWithProviders } from '@/test/utils/render';
import CategoriesPage from './page';
import { screen } from '@testing-library/react';
import { awsDarkTheme } from '@/lib/theme';

describe('Categories route', () => {
  it('renders the CategoryMenu', () => {
    renderWithProviders(<CategoriesPage />, {
      appContextValue: {
        selectedCategory: 'AWS Cloud',
        handleSelectExam: () => {},
        handleBackToHome: () => {},
        theme: awsDarkTheme,
      },
    });
    expect(screen.getByTestId('exam-card-aws-ml')).toBeDefined();
  });
});
