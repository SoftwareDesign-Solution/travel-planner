/**
 * Playwright-Konfiguration für die E2E-Tests von travel-planner-next.
 *
 * @remarks
 * Normales Playwright mit `webServer`: Vor den Tests startet Playwright die
 * App über das Nx-Target `start` (baut vorher mit `next build`) und wartet,
 * bis sie unter `baseURL` antwortet. Läuft lokal schon ein Server auf dem
 * Port (z. B. `pnpm next:dev`), nutzt Playwright ihn (`reuseExistingServer`).
 * Eine Anbindung wie `@nuxt/test-utils/playwright` gibt es für Next.js nicht
 * (Entscheidung vom 22.12.2026).
 *
 * Datenbank: die vorhandene Datenbank der App. Den Server startet Next.js mit
 * der eigenen `.env` der App (`DATABASE_URL`, `SESSION_SECRET`); die Config
 * lädt dieselbe Datei für `globalSetup` und `globalTeardown`. Die Tests legen
 * nur eigene Benutzer mit E-Mails nach dem Muster `e2e-…@example.com` an, die
 * vor und nach dem Lauf gelöscht werden; andere Daten bleiben unberührt.
 *
 * Ein Worker: Die Tests teilen sich Server und Datenbank.
 */

/* Imports */
import { defineConfig, devices } from '@playwright/test';
import { fileURLToPath } from 'node:url';

/* Constants */

// Direkt hier statt in einer eigenen Datei: Das Nx-Plugin lädt diese Datei,
// um die Targets zu erkennen, und löst dabei lokale Importe ohne Endung nicht auf.

/** Ordner der Next.js-App. */
const appDir = fileURLToPath(new URL('../travel-planner-next', import.meta.url));

// .env der App laden (Node.js ab 20.12); gesetzte Variablen haben Vorrang, z. B. in CI
try {
  process.loadEnvFile(`${appDir}/.env`);
} catch {
  // keine .env vorhanden – dann müssen die Variablen gesetzt sein
}

/** Adresse der App; Port wie `next dev` und `next start`. */
const baseURL = process.env['E2E_BASE_URL'] ?? 'http://localhost:3000';

/* Konfiguration */

export default defineConfig({
  testDir: './src',
  testMatch: '**/*.spec.ts',
  outputDir: './test-output/results',
  globalSetup: './src/global-setup.ts',
  globalTeardown: './src/global-teardown.ts',
  fullyParallel: false,
  workers: 1,
  forbidOnly: !!process.env['CI'],
  retries: process.env['CI'] ? 2 : 0,
  reporter: [['list'], ['html', { outputFolder: './test-output/report', open: 'never' }]],
  use: {
    baseURL,
    trace: 'on-first-retry',
  },
  webServer: {
    command: 'pnpm exec nx run @travel-planner/travel-planner-next:start',
    url: baseURL,
    reuseExistingServer: !process.env['CI'],
    // KI-Vorschläge nur mit fester Testantwort; ein schon laufender Server behält seine Einstellung,
    // deshalb sperrt `support/suggestions-panel.ts` echte Sprachmodelle zusätzlich
    env: { AI_PROVIDER: 'mock' },
    // Bauen und Starten dauern, besonders unter Windows
    timeout: 300_000,
    stdout: 'pipe',
    stderr: 'pipe',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
