import { nxReadySignal } from '@nx/vite/plugins/nx-ready-signal.plugin';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

export default defineConfig(() => ({
  root: import.meta.dirname,
  cacheDir: '../../node_modules/.vite/apps/travel-planner-react',
  server: {
    port: 4200,
    host: 'localhost',
    // Mock-API-Daten nicht beobachten: json-server schreibt bei jeder Änderung
    // (Registrieren, Wishlist) in data.json – sonst reagiert Vite darauf
    watch: {
      ignored: ['**/mock-api/**'],
    },
  },
  preview: {
    port: 4300,
    host: 'localhost',
  },
  plugins: [react(), nxReadySignal(), tailwindcss()],
  resolve: {
    // Import-Alias `@/` → `src/` (gleicher Eintrag unter `paths` in den tsconfig-Dateien)
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  // Uncomment this if you are using workers.
  // worker: {
  //  plugins: [],
  // },
  build: {
    emptyOutDir: true,
    transformMixedEsModules: true,
    outDir: './dist',
    reportCompressedSize: true,
    commonjsOptions: { transformMixedEsModules: true },
  },
  test: {
    name: '@travel-planner/travel-planner-react',
    watch: false,
    globals: true,
    environment: 'jsdom',
    // DOM-Matcher für die React Testing Library (toBeVisible, toHaveValue, …)
    setupFiles: ['src/test-setup.ts'],
    include: ['src/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],
    reporters: ['default'],
    coverage: {
      reportsDirectory: './test-output/vitest/coverage',
      provider: 'v8' as const,
    },
  },
}));
