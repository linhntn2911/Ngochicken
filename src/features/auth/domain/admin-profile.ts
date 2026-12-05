import type { FoundationError } from '../../../core/errors/error-messages';

export type AdminRole = 'admin';

export interface AdminProfile {
  uid: string;
  displayName: string;
  email: string;
  role: AdminRole;
  isActive: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export type AuthSessionState =
  | { status: 'loading' }
  | { status: 'unauthenticated'; error?: FoundationError }
  | { status: 'unauthorized'; error: FoundationError }
  | { status: 'authenticated'; profile: AdminProfile };
