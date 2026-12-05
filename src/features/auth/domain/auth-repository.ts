import type { AdminProfile, AuthSessionState, LoginCredentials } from './admin-profile';

export interface AuthRepository {
  subscribeAuthState(onChange: (state: AuthSessionState) => void): () => void;
  signInWithEmail(credentials: LoginCredentials): Promise<AdminProfile>;
  signOut(): Promise<void>;
}
