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
 * Gestartet werden beide über `pnpm test`.
 */

/* Imports */
import { defineVitestProject } from '@nuxt/test-utils/config';
import vue from '@vitejs/plugin-vue';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

/* Constants */

const rootDir = fileURLToPath(new URL('.', import.meta.url));
/** Komponenten- und Seitentests mit Nuxt-Umgebung. */
const NUXT_SPECS = '{app,layers,modules,server,shared}/**/*.nuxt.spec.ts';

/* Konfiguration */

export default defineConfig({
  root: rootDir,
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
