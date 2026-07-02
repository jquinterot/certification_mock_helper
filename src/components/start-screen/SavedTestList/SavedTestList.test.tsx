import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { SavedTestList } from './SavedTestList';
import { awsDarkTheme } from '@/lib/theme';

describe('SavedTestList', () => {
  it('renders a saved test entry', () => {
    render(
      <SavedTestList
        savedTests={[
          {
            id: 'test-1',
            examId: 'aws-ml',
            timestamp: Date.now(),
            mode: 'full',
            selectedDomain: '',
            testSet: 1,
            currentQuestion: 5,
            answers: {},
            flaggedQuestions: [],
            timer: 3600,
            questionCount: 65,
            answeredCount: 10,
            questionSeed: 123,
            status: 'in-progress',
          },
        ]}
        theme={awsDarkTheme}
        onResumeTest={() => {}}
        onDeleteTest={() => {}}
      />
    );
    expect(screen.getByTestId('saved-test-test-1')).toBeDefined();
  });
});
