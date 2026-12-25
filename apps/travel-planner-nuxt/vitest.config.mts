/**
 * Vitest-Konfiguration – zwei Projekte mit unterschiedlicher Umgebung.
 *
 * @remarks
 * - `unit`: Utils, Schemas und Server-Routen in Node, ohne DOM – schnell, weil
 *   keine Browser-Umgebung je Datei aufgebaut wird.
 * - `nuxt`: Komponenten- und Seitentests (`*.nuxt.spec.ts`) in der Umgebung von
 *   `@nuxt/test-utils`. Sie startet eine Nuxt-App mit `happy-dom`; automatische
 *   Importe (`NuxtLink`, `useUserSession`, Utils) funktionieren wie im Browser.
 *
 * Gestartet werden beide über `pnpm nuxt:test`.
 */

/* Imports */
import { defineVitestProject } from '@nuxt/test-utils/config';
import vue from '@vitejs/plugin-vue';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

/* Constants */

const rootDir = fileURLToPath(new URL('.', import.meta.url));

// Vorher: ohne eigene Module (Phase 11b)
// const NUXT_SPECS = '{app,server,shared}/**/*.nuxt.spec.ts';
// Vorher: ohne Layer (Phase 11b)
// const NUXT_SPECS = '{app,modules,server,shared}/**/*.nuxt.spec.ts';
/** Komponenten- und Seitentests mit Nuxt-Umgebung. */
const NUXT_SPECS = '{app,layers,modules,server,shared}/**/*.nuxt.spec.ts';

/* Konfiguration */

// Vor den Komponententests: ein Projekt mit jsdom für alle Tests
// export default defineConfig(() => ({
//   root: import.meta.dirname,
//   cacheDir: '../../node_modules/.vite/apps/travel-planner-nuxt',
//   plugins: [vue()],
//   resolve: { alias: { '~': …/app, '#shared': …/shared } },
//   test: {
//     name: '@travel-planner/travel-planner-nuxt',
//     watch: false,
//     globals: true,
//     environment: 'jsdom',
//     include: ['{app,server,shared}/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],
//     …
//   },
// }));

export default defineConfig({
  root: rootDir,
  cacheDir: '../../node_modules/.vite/apps/travel-planner-nuxt',
  test: {
    watch: false,
    reporters: ['default'],
    coverage: {
      reportsDirectory: './test-output/vitest/coverage',
      provider: 'v8' as const,
    },
    passWithNoTests: true,
    projects: [
      {
        plugins: [vue()],
        // Nuxt-Aliase auch ohne Nuxt-Umgebung auflösen
        resolve: {
          alias: {
            '~': fileURLToPath(new URL('./app', import.meta.url)),
            // Ab Phase 11b: Schemas des Layers `auth`
            '#layers': fileURLToPath(new URL('./layers', import.meta.url)),
            '#shared': fileURLToPath(new URL('./shared', import.meta.url)),
            // Server-Routen ohne Nitro: Helfer aus `nuxt/server` arbeiten mit Fake-Events
            'nuxt/server': fileURLToPath(
              new URL('./server/test/nuxt-server.stub.ts', import.meta.url),
            ),
          },
        },
        test: {
          name: 'unit',
          root: rootDir,
          globals: true,
          environment: 'node',
          // Vorher: ohne eigene Module (Phase 11b)
          // include: ['{app,server,shared}/**/*.spec.ts'],
          // Vorher: ohne Layer (Phase 11b)
          // include: ['{app,modules,server,shared}/**/*.spec.ts'],
          include: ['{app,layers,modules,server,shared}/**/*.spec.ts'],
          exclude: [NUXT_SPECS],
          // Eigene Gruppe: @nuxt/test-utils setzt für `nuxt` andere Worker-Einstellungen
          sequence: { groupOrder: 0 },
        },
      },
      await defineVitestProject({
        test: {
          name: 'nuxt',
          root: rootDir,
          globals: true,
          environment: 'nuxt',
          include: [NUXT_SPECS],
          // Nach den Unit-Tests, in eigener Gruppe (andere `maxWorkers` als `unit`)
          sequence: { groupOrder: 1 },
          environmentOptions: {
            nuxt: {
              rootDir,
              domEnvironment: 'happy-dom',
            },
          },
        },
      }),
    ],
  },
});
