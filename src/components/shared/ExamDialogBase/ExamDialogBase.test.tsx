import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ExamDialogBase } from './ExamDialogBase';
import { LogOut } from 'lucide-react';
import { awsDarkTheme } from '@/lib/theme';

describe('ExamDialogBase', () => {
  it('renders nothing when closed', () => {
    const { container } = render(
      <ExamDialogBase
        isOpen={false}
        icon={<LogOut />}
        iconBgClass="bg-slate-500/20"
        title="Test"
        onCancel={() => {}}
        theme={awsDarkTheme}
        testId="test-dialog"
        labelledBy="test-title"
      >
        <p>content</p>
      </ExamDialogBase>
    );
    expect(container.textContent).toBe('');
  });

  it('renders when open', () => {
    render(
      <ExamDialogBase
        isOpen
        icon={<LogOut />}
        iconBgClass="bg-slate-500/20"
        title="Leave Exam?"
        onCancel={() => {}}
        theme={awsDarkTheme}
        testId="test-dialog"
        labelledBy="test-title"
      >
        <p>some content</p>
      </ExamDialogBase>
    );
    expect(screen.getByTestId('test-dialog')).toBeDefined();
    expect(screen.getByText('Leave Exam?')).toBeDefined();
    expect(screen.getByText('some content')).toBeDefined();
  });
});
