import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { StatCard } from './StatCard';
import { awsDarkTheme } from '@/lib/theme';

describe('StatCard', () => {
  it('renders value, label and test id', () => {
    render(<StatCard value={42} label="Correct" theme={awsDarkTheme} testId="score-correct" />);
    expect(screen.getByTestId('score-correct')).toBeDefined();
    expect(screen.getByText('42')).toBeDefined();
    expect(screen.getByText('Correct')).toBeDefined();
  });
});
