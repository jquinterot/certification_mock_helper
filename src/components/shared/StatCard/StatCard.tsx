'use client';

import type { Theme } from '@/lib/theme';

interface StatCardProps {
  value: string | number;
  label: string;
  theme: Theme;
  valueClassName?: string;
  testId: string;
  className?: string;
}

export function StatCard({ value, label, theme, valueClassName, testId, className = '' }: StatCardProps) {
  return (
    <div className={`${theme.bgCard} rounded-xl p-4 text-center ${className}`} data-test-id={testId}>
      <p className={`text-3xl font-bold ${valueClassName ?? theme.primaryLightText}`}>{value}</p>
      <p className={`text-sm ${theme.bgTextSecondary}`}>{label}</p>
    </div>
  );
}
