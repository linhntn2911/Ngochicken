import { createContext, useEffect, useState, type ReactNode } from 'react';
import { defaultAuthRepository, getCachedAdminProfile } from '../data/firebase-auth-repository';
import type { AdminProfile, AuthSessionState, LoginCredentials } from '../domain/admin-profile';
import type { AuthRepository } from '../domain/auth-repository';

export interface AuthContextValue {
  state: AuthSessionState;
  signIn: (credentials: LoginCredentials) => Promise<AdminProfile>;
  signOut: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export interface AuthProviderProps {
  children: ReactNode;
  repository?: AuthRepository;
  initialState?: AuthSessionState;
}

export function AuthProvider({
  children,
  repository = defaultAuthRepository,
  initialState,
}: AuthProviderProps) {
  const [state, setState] = useState<AuthSessionState>(() => {
    if (initialState) return initialState;
    if (repository === defaultAuthRepository) {
      const cached = getCachedAdminProfile();
      if (cached) {
        return { status: 'authenticated', profile: cached };
      }
    }
    return { status: 'loading' };
  });

  useEffect(() => {
    if (initialState) return undefined;
    return repository.subscribeAuthState(setState);
  }, [repository, initialState]);

  async function signIn(credentials: LoginCredentials): Promise<AdminProfile> {
    const profile = await repository.signInWithEmail(credentials);
    setState({ status: 'authenticated', profile });
    return profile;
  }

  async function signOut(): Promise<void> {
    await repository.signOut();
    setState({ status: 'unauthenticated' });
  }

  return (
    <AuthContext.Provider value={{ state, signIn, signOut }}>{children}</AuthContext.Provider>
  );
}
