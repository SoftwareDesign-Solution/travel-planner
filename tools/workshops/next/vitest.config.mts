import react from '@vitejs/plugin-react';
import { join } from 'node:path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    alias: {
      '@': join(import.meta.dirname, './src'),
    },
  },
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    /** @exercise-begin next/24.1 Suchkomponente automatisiert testen\Suchfunktion testen */
    /** @solution-start */
    setupFiles: ['./src/test/setup.ts'],
    /** @solution-end */
    /** @exercise-end */
    include: ['src/**/*.spec.{ts,tsx}'],
  },
});
