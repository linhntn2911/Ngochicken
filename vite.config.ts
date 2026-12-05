import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

function isLocalhostHost(value: string | undefined): boolean {
  if (!value) return false;
  const normalized = value.toLowerCase();
  return (
    normalized.includes('localhost') ||
    normalized.includes('127.0.0.1') ||
    normalized.includes('0.0.0.0')
  );
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  if (mode === 'production' || env.VITE_APP_ENV === 'production') {
    if (env.VITE_USE_EMULATORS === 'true') {
      throw new Error(
        'Production build blocked: VITE_USE_EMULATORS must not be true in production.',
      );
    }
    if (
      isLocalhostHost(env.VITE_FIREBASE_AUTH_DOMAIN) ||
      isLocalhostHost(env.VITE_FIREBASE_STORAGE_BUCKET)
    ) {
      throw new Error(
        'Production build blocked: localhost endpoints are not allowed in production.',
      );
    }
  }

  return {
    plugins: [react()],
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules/firebase')) {
              return 'firebase';
            }
            if (id.includes('node_modules/react')) {
              return 'react-vendor';
            }
          },
        },
      },
    },
  };
});
