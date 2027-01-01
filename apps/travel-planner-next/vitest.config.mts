import react from '@vitejs/plugin-react';
import { join } from 'node:path';
import { defineConfig } from 'vitest/config';

export default defineConfig(() => ({
  root: import.meta.dirname,
  cacheDir: '../../node_modules/.vite/apps/travel-planner-next',
  resolve: {
    alias: {
      '@': join(import.meta.dirname, './src'),
    },
  },
  plugins: [react()],
  test: {
    name: '@travel-planner/travel-planner-next',
    watch: false,
    globals: true,
    environment: 'jsdom',
    /** @exercise-begin next/24.1 Suchkomponente automatisiert testen\Suchfunktion testen */
    /** @solution-start */
    setupFiles: ['./src/test/setup.ts'],
    /** @solution-end */
    /** @exercise-end */
    include: [
      '{src,app,pages,specs}/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}',
    ],
    reporters: ['default'],
    coverage: {
      reportsDirectory: './test-output/vitest/coverage',
      provider: 'v8' as const,
    },
  },
}));
