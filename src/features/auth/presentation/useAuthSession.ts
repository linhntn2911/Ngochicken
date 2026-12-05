import { useContext } from 'react';
import { AuthContext, type AuthContextValue } from './AuthContext';

export function useAuthSession(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuthSession must be used inside AuthProvider');
  }
  return ctx;
}
