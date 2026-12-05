import {
  environmentConfigSchema,
  findForbiddenSecretKeys,
  type EnvironmentConfig,
} from './env.schema';

const FIELD_TO_ENV_KEY: Record<string, string> = {
  appEnv: 'VITE_APP_ENV',
  useEmulators: 'VITE_USE_EMULATORS',
  firebaseApiKey: 'VITE_FIREBASE_API_KEY',
  firebaseAuthDomain: 'VITE_FIREBASE_AUTH_DOMAIN',
  firebaseProjectId: 'VITE_FIREBASE_PROJECT_ID',
  firebaseStorageBucket: 'VITE_FIREBASE_STORAGE_BUCKET',
  firebaseMessagingSenderId: 'VITE_FIREBASE_MESSAGING_SENDER_ID',
  firebaseAppId: 'VITE_FIREBASE_APP_ID',
};

function parseBooleanFlag(value: unknown): boolean | undefined {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase();
    if (normalized === 'true') return true;
    if (normalized === 'false') return false;
  }
  return undefined;
}

export function parseEnvironmentConfig(rawEnv: Record<string, unknown>): EnvironmentConfig {
  const forbiddenKeys = findForbiddenSecretKeys(rawEnv);
  if (forbiddenKeys.length > 0) {
    throw new Error(
      `Cấu hình không hợp lệ: phát hiện khóa nhạy cảm bị cấm trong trình duyệt (${forbiddenKeys.join(', ')}).`,
    );
  }

  const useEmulators = parseBooleanFlag(rawEnv.VITE_USE_EMULATORS);
  const candidate = {
    appEnv: typeof rawEnv.VITE_APP_ENV === 'string' ? rawEnv.VITE_APP_ENV.trim() : undefined,
    useEmulators,
    firebaseApiKey: rawEnv.VITE_FIREBASE_API_KEY,
    firebaseAuthDomain: rawEnv.VITE_FIREBASE_AUTH_DOMAIN,
    firebaseProjectId: rawEnv.VITE_FIREBASE_PROJECT_ID,
    firebaseStorageBucket: rawEnv.VITE_FIREBASE_STORAGE_BUCKET,
    firebaseMessagingSenderId: rawEnv.VITE_FIREBASE_MESSAGING_SENDER_ID,
    firebaseAppId: rawEnv.VITE_FIREBASE_APP_ID,
  };

  const result = environmentConfigSchema.safeParse(candidate);
  if (!result.success) {
    const missingOrInvalidKeys = Array.from(
      new Set(
        result.error.issues.map((issue) => {
          const field = String(issue.path[0] ?? '');
          return FIELD_TO_ENV_KEY[field] ?? issue.message;
        }),
      ),
    );
    throw new Error(
      `Thiếu hoặc sai cấu hình bắt buộc: ${missingOrInvalidKeys.join(', ')}.`,
    );
  }

  return Object.freeze(result.data);
}

let cachedConfig: EnvironmentConfig | null = null;

export function getEnvironmentConfig(): EnvironmentConfig {
  if (!cachedConfig) {
    cachedConfig = parseEnvironmentConfig(import.meta.env as Record<string, unknown>);
  }
  return cachedConfig;
}
