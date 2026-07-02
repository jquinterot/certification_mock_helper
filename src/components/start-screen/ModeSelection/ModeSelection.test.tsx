import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ModeSelection } from './ModeSelection';
import { awsDarkTheme } from '@/lib/theme';

describe('ModeSelection', () => {
  it('renders both mode options', () => {
    render(
      <ModeSelection
        mode="full"
        onSetMode={() => {}}
        theme={awsDarkTheme}
        totalQuestions={65}
      />
    );
    expect(screen.getByText('Full Exam')).toBeDefined();
    expect(screen.getByText('Section Mode')).toBeDefined();
  });
});
