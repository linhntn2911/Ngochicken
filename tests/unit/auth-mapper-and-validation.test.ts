import { describe, expect, it } from 'vitest';
import {
  mapFirebaseAuthError,
  mapFirestoreAdminProfile,
  validateLoginCredentials,
} from '../../src/features/auth/data/admin-profile-mapper';

describe('auth mapper and validation', () => {
  it('normalizes email and validates password length', () => {
    const valid = validateLoginCredentials({
      email: '  Admin@NgoChicken.Local ',
      password: 'password123',
    });
    expect(valid).toEqual({
      email: 'admin@ngochicken.local',
      password: 'password123',
    });

    expect(() =>
      validateLoginCredentials({ email: 'not-an-email', password: 'password123' }),
    ).toThrow();
    expect(() =>
      validateLoginCredentials({ email: 'admin@ngochicken.local', password: '123' }),
    ).toThrow();
  });

  it('maps credential errors to a uniform Vietnamese message without account enumeration', () => {
    const wrongPass = mapFirebaseAuthError({ code: 'auth/wrong-password' });
    const notFound = mapFirebaseAuthError({ code: 'auth/user-not-found' });
    const invalidCred = mapFirebaseAuthError({ code: 'auth/invalid-credential' });

    expect(wrongPass.userMessage).toBe('Email hoặc mật khẩu không đúng.');
    expect(notFound.userMessage).toBe(wrongPass.userMessage);
    expect(invalidCred.userMessage).toBe(wrongPass.userMessage);
  });

  it('maps valid Firestore admin profile and rejects non-admin roles', () => {
    const valid = mapFirestoreAdminProfile('uid-1', {
      displayName: 'Chủ quán',
      email: 'admin@ngochicken.local',
      role: 'admin',
      isActive: true,
    });
    expect(valid).toEqual({
      uid: 'uid-1',
      displayName: 'Chủ quán',
      email: 'admin@ngochicken.local',
      role: 'admin',
      isActive: true,
      createdAt: undefined,
      updatedAt: undefined,
    });

    const kitchenRole = mapFirestoreAdminProfile('uid-2', {
      displayName: 'Bếp',
      email: 'kitchen@ngochicken.local',
      role: 'kitchen',
      isActive: true,
    });
    expect(kitchenRole).toBeNull();
  });
});
