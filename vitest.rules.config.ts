import { defineConfig } from 'vitest/config';

process.env.FIRESTORE_EMULATOR_HOST ??= '127.0.0.1:8080';

export default defineConfig({
  test: {
    environment: 'node',
    fileParallelism: false,
    include: ['tests/rules/**/*.test.ts'],
  },
});
