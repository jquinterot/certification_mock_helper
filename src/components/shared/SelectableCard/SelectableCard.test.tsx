import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { SelectableCard } from './SelectableCard';
import { awsDarkTheme } from '@/lib/theme';
import { Layers } from 'lucide-react';

describe('SelectableCard', () => {
  it('renders label, count and test id', () => {
    render(
      <SelectableCard
        active={false}
        onClick={() => {}}
        icon={<Layers />}
        label="Full Exam"
        count={65}
        testId="selectable-full"
        theme={awsDarkTheme}
      />
    );
    expect(screen.getByTestId('selectable-full')).toBeDefined();
    expect(screen.getByText('Full Exam')).toBeDefined();
    expect(screen.getByText('65 questions')).toBeDefined();
  });
});
