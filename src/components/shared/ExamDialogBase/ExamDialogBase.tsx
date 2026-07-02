'use client';

import type { Theme } from '@/lib/theme';

interface ExamDialogBaseProps {
  isOpen: boolean;
  icon: React.ReactNode;
  iconBgClass: string;
  title: string;
  theme: Theme;
  testId: string;
  labelledBy: string;
  children: React.ReactNode;
}

export function ExamDialogBase({
  isOpen,
  icon,
  iconBgClass,
  title,
  theme,
  testId,
  labelledBy,
  children,
}: ExamDialogBaseProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby={labelledBy}
      data-test-id={testId}
    >
      <div className={`${theme.bgCard} border ${theme.borderColor} rounded-2xl p-6 max-w-md w-full shadow-2xl`}>
        <div className="text-center mb-6">
          <div className={`inline-flex items-center justify-center w-12 h-12 ${iconBgClass} rounded-full mb-3`}>
            {icon}
          </div>
          <h2 id={labelledBy} className={`text-xl font-bold mb-1 ${theme.bgText}`}>
            {title}
          </h2>
        </div>
        {children}
      </div>
    </div>
  );
}
