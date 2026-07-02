'use client';

import { FileText } from 'lucide-react';
import type { Theme } from '@/lib/theme';
import { SelectableCard } from '@/components/shared/SelectableCard';

interface TestSetSelectionProps {
  testSet: number;
  onSetTestSet: (set: number) => void;
  maxTestSets: number;
  totalQuestions: number;
  theme: Theme;
}

export function TestSetSelection({ testSet, onSetTestSet, maxTestSets, totalQuestions, theme }: TestSetSelectionProps) {
  return (
    <div className="mb-8">
      <h3 className={`font-semibold mb-4 ${theme.primaryLightText} text-center`}>Select Test Set</h3>
      <div className={`grid gap-4 ${maxTestSets === 2 ? 'grid-cols-2' : 'grid-cols-3'}`}>
        {Array.from({ length: maxTestSets }, (_, i) => (
          <SelectableCard
            key={i + 1}
            active={testSet === i + 1}
            onClick={() => onSetTestSet(i + 1)}
            icon={<FileText className={`w-8 h-8 ${theme.primaryLightText}`} />}
            label={`Test Set ${i + 1}`}
            count={totalQuestions}
            testId={`testset-card-${i + 1}`}
            theme={theme}
          />
        ))}
      </div>
    </div>
  );
}
