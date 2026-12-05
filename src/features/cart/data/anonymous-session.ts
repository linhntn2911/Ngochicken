import { signInAnonymously } from 'firebase/auth';
import { getFirebaseClients } from '../../../core/firebase/client';

const FALLBACK_SESSION_KEY = 'ngochicken:anon_session_id';

function getOrCreateFallbackSessionId(): string {
  if (typeof window !== 'undefined' && window.sessionStorage) {
    const existing = window.sessionStorage.getItem(FALLBACK_SESSION_KEY);
    if (existing) return existing;
    const created =
      typeof globalThis.crypto?.randomUUID === 'function'
        ? globalThis.crypto.randomUUID()
        : `guest_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
    window.sessionStorage.setItem(FALLBACK_SESSION_KEY, created);
    return created;
  }
  return 'guest_local_session';
}

export async function getAnonymousSessionId(): Promise<string> {
  try {
    const { auth } = getFirebaseClients();
    if (auth.currentUser) {
      return auth.currentUser.uid;
    }
    const credential = await signInAnonymously(auth);
    return credential.user.uid;
  } catch {
    return getOrCreateFallbackSessionId();
  }
}
