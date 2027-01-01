- [26. Wishlist-Suche automatisiert testen](#26-wishlist-suche-automatisiert-testen)
  - [26.1 Playwright einrichten](#261-playwright-einrichten)
  - [26.2 Suche testen](#262-suche-testen)

Bearbeitungszeit: 30 Minuten

# 26. Wishlist-Suche automatisiert testen

In dieser Aufgabe testen Sie die Suche so, wie ein Benutzer sie erlebt: im echten Browser, mit Anmeldung und Datenbank.

**Ausgangslage**

- Die Datenbank läuft und enthält zwölf Reiseziele.
- Kopieren Sie den Ordner `e2e` aus `files` in Ihr Projekt:
  - `support/fixtures.ts` registriert für jeden Test einen neuen Benutzer und meldet ihn an.
  - `support/app-page.ts` findet Karten, Suchfeld und Navigation.
  - `global-setup.ts` und `global-teardown.ts` löschen alle Testbenutzer. Ihre E-Mail beginnt mit `e2e-`.
- Die Tests verwenden Ihre vorhandene Datenbank. Andere Daten bleiben unberührt.

## 26.1 Playwright einrichten

1. Installieren Sie Playwright und einen Browser:

   ```bash
   pnpm add -D @playwright/test
   pnpm exec playwright install chromium
   ```

2. Erstellen Sie `playwright.config.ts`:
   - Die Tests liegen in `e2e`. Vorher und nachher laufen `global-setup.ts` und `global-teardown.ts`.
   - Unter `use.nuxt` steht der Ordner des Projekts. Die Anbindung von `@nuxt/test-utils` baut und startet damit die Anwendung selbst.
   - Der Testserver bekommt `NUXT_DATABASE_URL` und `NUXT_APP_SECRET`.
   - Es läuft immer nur ein Test zur gleichen Zeit, weil sich alle eine Datenbank teilen.
   - Bei einem Fehler zeichnet Playwright den Ablauf auf.

**Akzeptanzkriterien**

- [ ] `pnpm test:e2e --list` meldet „No tests found“ und keinen Fehler in der Konfiguration.
- [ ] `git status` zeigt nur Konfiguration, Lockdatei und den Ordner `e2e`.

**Hinweise**

- Weder Playwright noch der gebaute Server lesen die `.env`. Laden Sie sie in der Konfiguration wie in `drizzle.config.ts` und geben Sie die Werte weiter.
- Der Testserver läuft auf einem freien Port. `pnpm dev` darf dabei geöffnet bleiben.
- Dokumentation: [E2E-Tests mit Nuxt](https://nuxt.com/docs/4.x/getting-started/testing#end-to-end-testing), [Konfiguration](https://playwright.dev/docs/test-configuration)

<details>
<summary>Show solution</summary>
<p>

**/playwright.config.ts**

```ts
/* Imports */
import type { ConfigOptions } from '@nuxt/test-utils/playwright';

import { defineConfig, devices } from '@playwright/test';
import { fileURLToPath } from 'node:url';

// .env laden: globalSetup, globalTeardown und der Testserver brauchen NUXT_DATABASE_URL
try {
  process.loadEnvFile('.env');
} catch {
  // Keine .env: Die Variablen müssen schon gesetzt sein
}

export default defineConfig<ConfigOptions>({
  testDir: './e2e',
  globalSetup: './e2e/global-setup.ts',
  globalTeardown: './e2e/global-teardown.ts',
  // Alle Tests teilen sich eine Datenbank; jeder Worker würde die App außerdem neu bauen
  fullyParallel: false,
  workers: 1,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    trace: 'retain-on-failure',
    nuxt: {
      rootDir: fileURLToPath(new URL('.', import.meta.url)),
      // Der gebaute Server liest keine .env
      env: {
        NUXT_DATABASE_URL: process.env.NUXT_DATABASE_URL ?? '',
        NUXT_APP_SECRET: process.env.NUXT_APP_SECRET || 'nur-fuer-e2e-tests-0123456789-0123456789',
      },
      // Der Build dauert, besonders unter Windows
      setupTimeout: 300_000,
    },
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
```

</p>
</details>

## 26.2 Suche testen

Erstellen Sie `e2e/wishlist-search.spec.ts`. Vor jedem Test merkt der angemeldete Benutzer Lissabon und Kyoto.

1. Die Suche nach „kyoto“ zeigt genau eine Karte.
2. Nach dem Neuladen steht der Suchbegriff noch im Feld, und das Ergebnis ist dasselbe.
3. Eine leere Suche zeigt beide Karten.
4. Die Suche nach „Atlantis“ zeigt „Keine passenden Einträge“ und keine Karte.
5. Ein zweiter Benutzer findet mit „Lissabon“ nichts, wenn er nur Bali gemerkt hat.

**Akzeptanzkriterien**

- [ ] `pnpm test:e2e` führt alle fünf Tests erfolgreich aus, auch beim zweiten Aufruf.
- [ ] Danach gibt es in der Tabelle `users` keine E-Mail mit `e2e-`.
- [ ] Die Tests enthalten keine festen Wartezeiten.
- [ ] Entfernen Sie zum Test in `searchWishlist` die Bedingung mit `userId`, schlägt mindestens ein Test fehl. Machen Sie die Änderung danach rückgängig.

**Hinweise**

- `test`, `expect` und die Hilfsfunktionen kommen aus `./support/fixtures`, nicht aus `@playwright/test`.
- Verlangt ein Test die Fixture `user`, ist die Seite schon angemeldet. Der Name `_user` zeigt, dass Sie den Wert nicht brauchen.
- `goto('/wishlist', { waitUntil: 'hydration' })` wartet, bis Vue im Browser übernommen hat. Vorher reagiert das Suchfeld noch nicht.
- `await expect(…).toHaveCount(1)` wartet von selbst, bis die Bedingung stimmt.
- `browser.newContext({ baseURL })` erzeugt ein Fenster mit eigenen Cookies, wie ein privates Fenster.
- Schlägt ein Test fehl, zeigt `pnpm exec playwright show-trace <datei>` jeden Schritt mit Bildern. Den Pfad zur Datei nennt die Ausgabe des Tests.
- Dokumentation: [Locators](https://playwright.dev/docs/locators), [Trace Viewer](https://playwright.dev/docs/trace-viewer-intro)

<details>
<summary>Show solution</summary>
<p>

**/e2e/wishlist-search.spec.ts**

```ts
/* Imports */
import { addToWishlist, createUserData, expect, registerUser, test } from './support/fixtures';

/* Constants */
const LISSABON = 1;
const KYOTO = 4;
const BALI = 5;

test.describe('Suche in der Wishlist', () => {
  test.beforeEach(async ({ page, user: _user }) => {
    await addToWishlist(page.request, LISSABON);
    await addToWishlist(page.request, KYOTO);
  });

  test('findet genau den passenden Eintrag', async ({ app, goto }) => {
    await goto('/wishlist', { waitUntil: 'hydration' });
    await expect(app.cards()).toHaveCount(2);

    await app.searchField().fill('kyoto');

    await expect(app.cards()).toHaveCount(1);
    await expect(app.card('Kyoto')).toBeVisible();
  });

  test('behält die Suche nach dem Neuladen', async ({ app, goto, page }) => {
    await goto('/wishlist', { waitUntil: 'hydration' });
    await app.searchField().fill('kyoto');
    await expect(page).toHaveURL(/search=kyoto/);

    await page.reload();

    await expect(app.searchField()).toHaveValue('kyoto');
    await expect(app.cards()).toHaveCount(1);
  });

  test('zeigt bei leerer Suche wieder alle Einträge', async ({ app, goto }) => {
    await goto('/wishlist?search=kyoto', { waitUntil: 'hydration' });
    await expect(app.cards()).toHaveCount(1);

    await app.searchField().clear();

    await expect(app.cards()).toHaveCount(2);
  });

  test('meldet, wenn nichts passt', async ({ app, goto, page }) => {
    await goto('/wishlist', { waitUntil: 'hydration' });
    await app.searchField().fill('Atlantis');

    await expect(page.getByRole('heading', { name: 'Keine passenden Einträge' })).toBeVisible();
    await expect(app.cards()).toHaveCount(0);
  });

  test('findet keine Einträge anderer Benutzer', async ({ baseURL, browser }) => {
    const context = await browser.newContext({ baseURL });
    await registerUser(context.request, createUserData('Max'));
    await addToWishlist(context.request, BALI);

    const page = await context.newPage();
    await page.goto('/wishlist?search=Lissabon');

    await expect(page.getByRole('heading', { name: 'Keine passenden Einträge' })).toBeVisible();
    await expect(page.locator('article')).toHaveCount(0);
    await context.close();
  });
});
```

</p>
</details>
