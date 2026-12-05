import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { vi } from '../../core/i18n/vi';
import { AppLoading } from '../../core/ui/AppLoading';
import { useAuthSession } from '../../features/auth/presentation/useAuthSession';

export interface RequireAdminProps {
  children: ReactNode;
}

export function RequireAdmin({ children }: RequireAdminProps) {
  const { state } = useAuthSession();
  const location = useLocation();

  if (state.status === 'loading') {
    return <AppLoading label={vi.auth.verifyingSession} />;
  }

  if (state.status !== 'authenticated') {
    return <Navigate to="/staff/login" state={{ from: location.pathname }} replace />;
  }

  return <>{children}</>;
}
