/**
 * Playwright-Konfiguration für die Screenshots in der README.
 *
 * @remarks
 * Nutzt dieselben Einstellungen wie `playwright.config.ts` (App, Datenbank,
 * Aufräumen der Testbenutzer), führt aber nur `*.screenshots.ts` aus. Die
 * normalen E2E-Läufe finden diese Dateien nicht (`testMatch: '**\/*.spec.ts'`).
 *
 * ```bash
 * pnpm next:screenshots
 * ```
 *
 * Die Bilder landen in `docs/screenshots/` und werden mit eingecheckt.
 */

/* Imports */
import { defineConfig } from '@playwright/test';

import baseConfig from './playwright.config';

/* Konfiguration */

export default defineConfig({
  ...baseConfig,
  testMatch: '**/*.screenshots.ts',
  reporter: [['list']],
  use: {
    ...baseConfig.use,
    // Feste Fenstergröße, damit die Bilder bei jedem Lauf gleich aussehen
    viewport: { width: 1440, height: 900 },
    locale: 'de-DE',
    timezoneId: 'Europe/Berlin',
  },
});
