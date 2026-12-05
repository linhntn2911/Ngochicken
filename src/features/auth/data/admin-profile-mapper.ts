import { z } from 'zod';
import { createFoundationError, type FoundationError } from '../../../core/errors/error-messages';
import { vi } from '../../../core/i18n/vi';
import type { AdminProfile, LoginCredentials } from '../domain/admin-profile';

export const loginCredentialsSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, vi.auth.errors.validationEmail)
    .max(120, vi.auth.errors.validationEmail)
    .email(vi.auth.errors.validationEmail)
    .transform((value) => value.toLowerCase()),
  password: z
    .string()
    .min(6, vi.auth.errors.validationPassword)
    .max(128, vi.auth.errors.validationPassword),
});

export function validateLoginCredentials(input: LoginCredentials): LoginCredentials {
  const parsed = loginCredentialsSchema.safeParse(input);
  if (!parsed.success) {
    const firstMessage = parsed.error.issues[0]?.message ?? vi.auth.errors.validationEmail;
    throw createFoundationError('AUTH_VALIDATION_ERROR', firstMessage, { retryable: false });
  }
  return parsed.data;
}

export function mapFirestoreAdminProfile(
  uid: string,
  data: Record<string, unknown> | undefined,
): AdminProfile | null {
  if (!data) return null;

  const displayName = typeof data.displayName === 'string' ? data.displayName.trim() : '';
  const email = typeof data.email === 'string' ? data.email.trim().toLowerCase() : '';
  const role = data.role;
  const isActive = data.isActive;

  if (!displayName || displayName.length > 80 || !email || role !== 'admin' || typeof isActive !== 'boolean') {
    return null;
  }

  return {
    uid,
    displayName,
    email,
    role: 'admin',
    isActive,
    createdAt: data.createdAt,
    updatedAt: data.updatedAt,
  };
}

export function mapFirebaseAuthError(error: unknown): FoundationError {
  if (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    'userMessage' in error
  ) {
    return error as FoundationError;
  }

  const firebaseCode =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code: unknown }).code)
      : '';

  switch (firebaseCode) {
    case 'auth/invalid-credential':
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-email':
      return createFoundationError('AUTH_INVALID_CREDENTIALS', vi.auth.errors.invalidCredentials, {
        retryable: false,
      });
    case 'auth/too-many-requests':
      return createFoundationError('AUTH_RATE_LIMITED', vi.auth.errors.rateLimited, {
        retryable: true,
      });
    case 'auth/network-request-failed':
      return createFoundationError('AUTH_NETWORK_ERROR', vi.auth.errors.networkError, {
        retryable: true,
      });
    default:
      return createFoundationError('AUTH_NETWORK_ERROR', vi.auth.errors.networkError, {
        retryable: true,
        cause: error,
      });
  }
}
