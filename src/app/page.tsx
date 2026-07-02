'use client';

import { useApp } from '@/contexts/AppContext';
import { HomePage } from '@/app/_components/HomePage';
import { CategoryMenu } from '@/app/categories/components/CategoryMenu';
import { StartScreen } from '@/app/exam/[examId]/components/StartScreen';
import { ResultsScreen } from '@/app/exam/[examId]/results/components/ResultsScreen';
import { ExamSession } from '@/components/exam/ExamSession';
import { ExamHistory } from '@/app/saved/components/ExamHistory';

function AppContent() {
  const state = useApp();

  if (state.phase === 'home') {
    return <HomePage />;
  }

  if (state.phase === 'category') {
    return <CategoryMenu />;
  }

  if (state.phase === 'exam-start' && state.selectedExamConfig) {
    return <StartScreen />;
  }

  if (state.phase === 'results') {
    return <ResultsScreen />;
  }

  if (state.phase === 'history' && state.selectedExamConfig) {
    return <ExamHistory />;
  }

  return <ExamSession />;
}

export default function Home() {
  return <AppContent />;
}