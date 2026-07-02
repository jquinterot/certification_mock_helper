import { describe, it, expect } from 'vitest';
import { renderWithProviders } from '@/test/utils/render';
import Home from './page';
import { screen } from '@testing-library/react';
import { awsDarkTheme } from '@/lib/theme';

describe('Home route', () => {
  it('renders the HomePage when phase is home', () => {
    renderWithProviders(<Home />, {
      appContextValue: {
        phase: 'home',
        handleSelectCategory: () => {},
        theme: awsDarkTheme,
      },
    });
    expect(screen.getByTestId('stat-certifications')).toBeDefined();
  });
});
