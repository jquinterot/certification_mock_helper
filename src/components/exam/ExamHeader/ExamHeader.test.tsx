import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ExamHeader } from './ExamHeader';
import { awsDarkTheme } from '@/lib/theme';

describe('ExamHeader', () => {
  it('renders exit button and question info', () => {
    render(
      <ExamHeader
        theme={awsDarkTheme}
        themeMode="dark"
        toggleThemeMode={() => {}}
        currentQuestion={0}
        totalQuestions={10}
        config={{ testSet: 1, mode: 'full', selectedDomain: '' }}
        timer={3600}
        examDuration={7200}
        answeredCount={3}
        flaggedCount={1}
        showResults={false}
        remainingTime={3600}
        isLowTime={false}
        isCriticalTime={false}
        onExit={() => {}}
        onSave={() => {}}
        onSubmit={() => {}}
      />
    );
    expect(screen.getByTestId('exit-button')).toBeDefined();
    expect(screen.getByTestId('timer-display')).toBeDefined();
  });
});
