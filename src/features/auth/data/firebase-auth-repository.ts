import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  type User,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { createFoundationError } from '../../../core/errors/error-messages';
import { getFirebaseClients } from '../../../core/firebase/client';
import { vi } from '../../../core/i18n/vi';
import type { AdminProfile, AuthSessionState, LoginCredentials } from '../domain/admin-profile';
import type { AuthRepository } from '../domain/auth-repository';
import {
  mapFirebaseAuthError,
  mapFirestoreAdminProfile,
  validateLoginCredentials,
} from './admin-profile-mapper';

async function resolveAdminProfile(user: User): Promise<AdminProfile> {
  if (user.isAnonymous) {
    throw createFoundationError('AUTH_NOT_ADMIN', vi.auth.errors.notAdmin, { retryable: false });
  }

  const { firestore } = getFirebaseClients();
  const snap = await getDoc(doc(firestore, 'users', user.uid));
  const profile = mapFirestoreAdminProfile(user.uid, snap.data() as Record<string, unknown> | undefined);

  if (!profile) {
    throw createFoundationError('AUTH_NOT_ADMIN', vi.auth.errors.notAdmin, { retryable: false });
  }

  if (!profile.isActive) {
    throw createFoundationError('AUTH_ACCOUNT_DISABLED', vi.auth.errors.accountDisabled, {
      retryable: false,
    });
  }

  return profile;
}

export class FirebaseAuthRepository implements AuthRepository {
  subscribeAuthState(onChange: (state: AuthSessionState) => void): () => void {
    const { auth } = getFirebaseClients();

    return onAuthStateChanged(auth, async (user) => {
      if (!user || user.isAnonymous) {
        onChange({ status: 'unauthenticated' });
        return;
      }

      try {
        const profile = await resolveAdminProfile(user);
        onChange({ status: 'authenticated', profile });
      } catch (error) {
        onChange({
          status: 'unauthorized',
          error: mapFirebaseAuthError(error),
        });
      }
    });
  }

  async signInWithEmail(credentials: LoginCredentials): Promise<AdminProfile> {
    const validated = validateLoginCredentials(credentials);
    const { auth } = getFirebaseClients();

    try {
      const credential = await signInWithEmailAndPassword(auth, validated.email, validated.password);
      return await resolveAdminProfile(credential.user);
    } catch (error) {
      throw mapFirebaseAuthError(error);
    }
  }

  async signOut(): Promise<void> {
    const { auth } = getFirebaseClients();
    await firebaseSignOut(auth);
  }
}

export const defaultAuthRepository = new FirebaseAuthRepository();
