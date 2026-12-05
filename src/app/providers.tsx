import type { ReactNode } from 'react';
import { AppErrorBoundary } from '../core/errors/AppErrorBoundary';
import { AuthProvider } from '../features/auth/presentation/AuthContext';

export interface AppProvidersProps {
  children: ReactNode;
}

export function AppProviders({ children }: AppProvidersProps) {
  return (
    <AppErrorBoundary>
      <AuthProvider>{children}</AuthProvider>
    </AppErrorBoundary>
  );
}
