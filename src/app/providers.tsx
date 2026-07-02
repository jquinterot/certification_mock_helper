'use client';

import { AppProvider } from '@/contexts/AppContext';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ErrorBoundary>
      <AppProvider>
        {children}
      </AppProvider>
    </ErrorBoundary>
  );
}
