/// <reference types='vitest' />
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import { fileURLToPath } from 'node:url';

export default defineConfig(() => ({
  root: import.meta.dirname,
  cacheDir: '../../node_modules/.vite/apps/travel-planner-nuxt',
  plugins: [vue()],
  // Nuxt-Aliase auch in Vitest (ohne Nuxt-Umgebung) auflösen
  resolve: {
    alias: {
      '~': fileURLToPath(new URL('./app', import.meta.url)),
      '#shared': fileURLToPath(new URL('./shared', import.meta.url)),
    },
  },
  // Uncomment this if you are using workers.
  // worker: {
  //  plugins: [],
  // },
  test: {
    name: '@travel-planner/travel-planner-nuxt',
    watch: false,
    globals: true,
    environment: 'jsdom',
    // Vor der Nuxt-Struktur: Tests unter src/ und tests/
    // include: ['{src,tests}/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],
    // Nuxt 4: Tests liegen neben dem Code in app/, server/ und shared/
    include: ['{app,server,shared}/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],
    reporters: ['default'],
    coverage: {
      reportsDirectory: './test-output/vitest/coverage',
      provider: 'v8' as const,
    },
    passWithNoTests: true,
  },
}));
