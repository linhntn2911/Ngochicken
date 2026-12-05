import { describe, expect, it } from 'vitest';
import { parseEnvironmentConfig } from '../../src/core/config/env';

const VALID_BASE_ENV = {
  VITE_APP_ENV: 'development',
  VITE_USE_EMULATORS: 'true',
  VITE_FIREBASE_API_KEY: 'test-api-key-secret-value',
  VITE_FIREBASE_AUTH_DOMAIN: 'demo-ngochicken.firebaseapp.com',
  VITE_FIREBASE_PROJECT_ID: 'demo-ngochicken',
  VITE_FIREBASE_STORAGE_BUCKET: 'demo-ngochicken.firebasestorage.app',
  VITE_FIREBASE_MESSAGING_SENDER_ID: '123456789012',
  VITE_FIREBASE_APP_ID: '1:123456789012:web:demo00000000',
};

describe('parseEnvironmentConfig', () => {
  it('parses valid development configuration as frozen immutable object', () => {
    const config = parseEnvironmentConfig(VALID_BASE_ENV);
    expect(config.appEnv).toBe('development');
    expect(config.useEmulators).toBe(true);
    expect(Object.isFrozen(config)).toBe(true);
  });

  it('lists missing key names without exposing secret values', () => {
    const incomplete = {
      ...VALID_BASE_ENV,
      VITE_FIREBASE_PROJECT_ID: '',
    };

    expect(() => parseEnvironmentConfig(incomplete)).toThrowError(/VITE_FIREBASE_PROJECT_ID/);
    expect(() => parseEnvironmentConfig(incomplete)).not.toThrowError(/test-api-key-secret-value/);
  });

  it('rejects forbidden secret-like VITE_ keys', () => {
    const withSecret = {
      ...VALID_BASE_ENV,
      VITE_SERVICE_ACCOUNT_JSON: '{"private_key":"nope"}',
    };

    expect(() => parseEnvironmentConfig(withSecret)).toThrowError(/VITE_SERVICE_ACCOUNT_JSON/);
  });

  it('rejects production configuration when emulators or localhost are enabled', () => {
    const prodWithEmulator = {
      ...VALID_BASE_ENV,
      VITE_APP_ENV: 'production',
      VITE_USE_EMULATORS: 'true',
    };
    expect(() => parseEnvironmentConfig(prodWithEmulator)).toThrowError(/VITE_USE_EMULATORS/);

    const prodWithLocalhost = {
      ...VALID_BASE_ENV,
      VITE_APP_ENV: 'production',
      VITE_USE_EMULATORS: 'false',
      VITE_FIREBASE_AUTH_DOMAIN: 'localhost:9099',
    };
    expect(() => parseEnvironmentConfig(prodWithLocalhost)).toThrowError(
      /VITE_FIREBASE_AUTH_DOMAIN/,
    );
  });
});
