import {
  browserLocalPersistence,
  onAuthStateChanged,
  setPersistence,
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

const ADMIN_PROFILE_CACHE_KEY = 'ngochicken:admin_profile_cache';

export function getCachedAdminProfile(expectedUid?: string): AdminProfile | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(ADMIN_PROFILE_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AdminProfile;
    if (
      parsed &&
      typeof parsed.uid === 'string' &&
      parsed.uid.length > 0 &&
      (!expectedUid || parsed.uid === expectedUid) &&
      parsed.role === 'admin' &&
      parsed.isActive
    ) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function saveCachedAdminProfile(profile: AdminProfile | null): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    if (!profile) {
      window.localStorage.removeItem(ADMIN_PROFILE_CACHE_KEY);
    } else {
      window.localStorage.setItem(ADMIN_PROFILE_CACHE_KEY, JSON.stringify(profile));
    }
  } catch {
    // ignore storage errors
  }
}

export class FirebaseAuthRepository implements AuthRepository {
  subscribeAuthState(onChange: (state: AuthSessionState) => void): () => void {
    const { auth } = getFirebaseClients();

    return onAuthStateChanged(auth, async (user) => {
      if (!user || user.isAnonymous) {
        saveCachedAdminProfile(null);
        onChange({ status: 'unauthenticated' });
        return;
      }

      const cached = getCachedAdminProfile(user.uid);
      if (cached) {
        onChange({ status: 'authenticated', profile: cached });
      }

      try {
        const profile = await resolveAdminProfile(user);
        saveCachedAdminProfile(profile);
        onChange({ status: 'authenticated', profile });
      } catch (error) {
        saveCachedAdminProfile(null);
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
      await setPersistence(auth, browserLocalPersistence);
      const credential = await signInWithEmailAndPassword(auth, validated.email, validated.password);
      const profile = await resolveAdminProfile(credential.user);
      saveCachedAdminProfile(profile);
      return profile;
    } catch (error) {
      saveCachedAdminProfile(null);
      throw mapFirebaseAuthError(error);
    }
  }

  async signOut(): Promise<void> {
    saveCachedAdminProfile(null);
    const { auth } = getFirebaseClients();
    await firebaseSignOut(auth);
  }
}

export const defaultAuthRepository = new FirebaseAuthRepository();
