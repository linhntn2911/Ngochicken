import { z } from 'zod';

const FORBIDDEN_SECRET_PATTERNS = [
  'PRIVATE_KEY',
  'SERVICE_ACCOUNT',
  'CLIENT_SECRET',
  'CLI_TOKEN',
  'ADMIN_SDK',
];

function isLocalhostEndpoint(value: string): boolean {
  const normalized = value.toLowerCase();
  return (
    normalized.includes('localhost') ||
    normalized.includes('127.0.0.1') ||
    normalized.includes('0.0.0.0')
  );
}

export const appEnvEnum = z.enum(['development', 'test', 'production']);

export const environmentConfigSchema = z
  .object({
    appEnv: appEnvEnum,
    useEmulators: z.boolean(),
    firebaseApiKey: z.string().trim().min(1, 'VITE_FIREBASE_API_KEY'),
    firebaseAuthDomain: z
      .string()
      .trim()
      .min(1, 'VITE_FIREBASE_AUTH_DOMAIN')
      .refine((v) => !v.includes('://'), 'VITE_FIREBASE_AUTH_DOMAIN'),
    firebaseProjectId: z.string().trim().min(1, 'VITE_FIREBASE_PROJECT_ID'),
    firebaseStorageBucket: z.string().trim().min(1, 'VITE_FIREBASE_STORAGE_BUCKET'),
    firebaseMessagingSenderId: z.string().trim().min(1, 'VITE_FIREBASE_MESSAGING_SENDER_ID'),
    firebaseAppId: z.string().trim().min(1, 'VITE_FIREBASE_APP_ID'),
  })
  .superRefine((data, ctx) => {
    if (data.appEnv === 'production') {
      if (data.useEmulators) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['useEmulators'],
          message: 'VITE_USE_EMULATORS',
        });
      }
      if (isLocalhostEndpoint(data.firebaseAuthDomain)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['firebaseAuthDomain'],
          message: 'VITE_FIREBASE_AUTH_DOMAIN',
        });
      }
      if (isLocalhostEndpoint(data.firebaseStorageBucket)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['firebaseStorageBucket'],
          message: 'VITE_FIREBASE_STORAGE_BUCKET',
        });
      }
    }
  });

export type EnvironmentConfig = Readonly<z.infer<typeof environmentConfigSchema>>;

export function findForbiddenSecretKeys(rawEnv: Record<string, unknown>): string[] {
  return Object.keys(rawEnv).filter((key) => {
    if (!key.startsWith('VITE_')) return false;
    const upper = key.toUpperCase();
    return FORBIDDEN_SECRET_PATTERNS.some((pattern) => upper.includes(pattern));
  });
}
