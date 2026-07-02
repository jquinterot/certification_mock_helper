import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { TestSetSelection } from './TestSetSelection';
import { awsDarkTheme } from '@/lib/theme';

describe('TestSetSelection', () => {
  it('renders test set cards for each available set', () => {
    render(
      <TestSetSelection
        testSet={1}
        onSetTestSet={() => {}}
        maxTestSets={4}
        totalQuestions={65}
        theme={awsDarkTheme}
      />
    );
    expect(screen.getByText('Test Set 1')).toBeDefined();
    expect(screen.getByText('Test Set 4')).toBeDefined();
  });
});
