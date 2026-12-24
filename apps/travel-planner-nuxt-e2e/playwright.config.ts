/**
 * Playwright-Konfiguration für die E2E-Tests von travel-planner-nuxt.
 *
 * @remarks
 * Nutzt die Playwright-Anbindung von `@nuxt/test-utils`: Die Fixture `nuxt`
 * baut die App selbst (`nuxt build`), startet den Server auf einem freien Port
 * und setzt `baseURL`. Ein eigener `webServer` wie bei Next.js entfällt. Die
 * Tests importieren `test` und `expect` deshalb aus
 * `@nuxt/test-utils/playwright` (über `src/support/fixtures.ts`).
 *
 * Datenbank: die vorhandene Datenbank der App (`NUXT_DATABASE_URL` aus
 * `apps/travel-planner-nuxt/.env`), dieselbe wie in der Entwicklung und bei
 * travel-planner-next. Die Tests legen nur eigene Benutzer mit E-Mails nach
 * dem Muster `e2e-…@example.com` an; `globalSetup` prüft vorher den Katalog
 * und entfernt Testbenutzer früherer Läufe, `globalTeardown` danach die des
 * aktuellen Laufs (ihre Wishlist-Einträge löscht die Datenbank mit). Andere
 * Daten bleiben unberührt.
 *
 * Der gebaute Testserver liest keine `.env` – deshalb lädt die Config sie
 * selbst und gibt die Adresse über `env` weiter.
 *
 * Ein Worker: Jeder Worker würde die App einmal bauen.
 */

/* Imports */
import type { ConfigOptions } from '@nuxt/test-utils/playwright';

import { defineConfig, devices } from '@playwright/test';
import { fileURLToPath } from 'node:url';

/* Constants */

// Direkt hier statt in einer eigenen Datei: Das Nx-Plugin lädt diese Datei,
// um die Targets zu erkennen, und löst dabei lokale Importe ohne Endung nicht auf.

/** Ordner der Nuxt-App. */
const appDir = fileURLToPath(new URL('../travel-planner-nuxt', import.meta.url));

// .env der App laden (Node.js ab 20.12); gesetzte Variablen haben Vorrang, z. B. in CI
try {
  process.loadEnvFile(`${appDir}/.env`);
} catch {
  // keine .env vorhanden – dann müssen die Variablen gesetzt sein
}

/** Datenbank der App (wie in der Entwicklung); für `globalSetup` und `globalTeardown` im selben Prozess. */
const DATABASE_URL = process.env['NUXT_DATABASE_URL'] ?? '';

/** Geheimnis für das Sitzungs-Cookie; ohne Angabe ein fester Wert nur für die Tests. */
const APP_SECRET = process.env['NUXT_APP_SECRET'] || 'e2e-only-secret-not-for-production-0000';

/* Konfiguration */

export default defineConfig<ConfigOptions>({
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
    trace: 'on-first-retry',
    nuxt: {
      rootDir: appDir,
      // Der gebaute Server liest keine .env: Datenbank und Geheimnis ausdrücklich mitgeben
      env: {
        NUXT_DATABASE_URL: DATABASE_URL,
        NUXT_APP_SECRET: APP_SECRET,
        // KI-Vorschläge nur mit fester Testantwort. Der Testserver erbt auch die Werte aus der
        // .env; ohne Modell ist `llm` dort nicht verfügbar, selbst mit API-Schlüssel
        NUXT_AI_PROVIDER: 'mock',
        NUXT_AI_MODEL: '',
        NUXT_AI_MOCK_DELAY_MS: '0',
      },
      // Bauen dauert, besonders unter Windows
      setupTimeout: 300_000,
    },
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
