import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { vi } from '../../core/i18n/vi';
import { AppLoading } from '../../core/ui/AppLoading';
import { useAuthSession } from '../../features/auth/presentation/useAuthSession';

export interface RedirectIfAdminProps {
  children: ReactNode;
}

export function RedirectIfAdmin({ children }: RedirectIfAdminProps) {
  const { state } = useAuthSession();

  if (state.status === 'loading') {
    return <AppLoading label={vi.auth.verifyingSession} />;
  }

  if (state.status === 'authenticated') {
    return <Navigate to="/admin" replace />;
  }

  return <>{children}</>;
}
