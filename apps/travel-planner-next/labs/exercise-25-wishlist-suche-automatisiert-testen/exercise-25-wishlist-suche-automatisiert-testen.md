- [25. Wishlist-Suche automatisiert testen](#25-wishlist-suche-automatisiert-testen)
  - [25.1 Playwright einrichten](#251-playwright-einrichten)
  - [25.2 Suche testen](#252-suche-testen)

Bearbeitungszeit: 45 Minuten

# 25. Wishlist-Suche automatisiert testen

In dieser Aufgabe testen Sie die Suche so, wie ein Benutzer sie erlebt: im echten Browser, mit Anmeldung und Datenbank.

**Ausgangslage**

- Die Datenbank läuft und enthält zwölf Reiseziele.
- Kopieren Sie den Ordner `e2e` aus `files` in Ihr Projekt:
  - `support/fixtures.ts` registriert für jeden Test einen neuen Benutzer und meldet ihn an.
  - `support/app-page.ts` findet Karten, Suchfeld und Navigation.
  - `global-setup.ts` und `global-teardown.ts` löschen alle Testbenutzer. Ihre E-Mail beginnt mit `e2e-`.
- Die Tests verwenden Ihre vorhandene Datenbank. Andere Daten bleiben unberührt.

## 25.1 Playwright einrichten

1. Installieren Sie Playwright und einen Browser:

   ```bash
   pnpm add -D @playwright/test
   pnpm exec playwright install chromium
   ```

2. Erstellen Sie `playwright.config.ts`:
   - Die Tests liegen in `e2e`. Vorher und nachher laufen `global-setup.ts` und `global-teardown.ts`.
   - Playwright baut und startet die Anwendung selbst. Läuft schon ein Server auf Port 3000, verwendet es ihn.
   - Es läuft immer nur ein Test zur gleichen Zeit, weil sich alle eine Datenbank teilen.
   - Bei einem Fehler zeichnet Playwright den Ablauf auf.
   - Mit `E2E_BASE_URL` lässt sich eine andere Adresse testen.
3. Ergänzen Sie `test-results` und `playwright-report` in der `.gitignore`.

**Akzeptanzkriterien**

- [ ] `pnpm test:e2e --list` meldet „No tests found“ und keinen Fehler in der Konfiguration.
- [ ] `git status` zeigt nur Konfiguration und den Ordner `e2e`.

**Hinweise**

- `globalSetup` braucht `DATABASE_URL`. Playwright liest die `.env` nicht selbst. Laden Sie sie wie in `drizzle.config.ts`.
- Beenden Sie `pnpm dev`, wenn Sie den Produktionsbuild testen wollen. Next.js empfiehlt das für E2E-Tests.
- `pnpm create playwright` legt ebenfalls eine Konfiguration an, dazu aber Beispieltests, die Sie hier nicht brauchen.
- Dokumentation: [Playwright mit Next.js](https://nextjs.org/docs/app/guides/testing/playwright), [webServer](https://playwright.dev/docs/test-webserver)

<details>
<summary>Show solution</summary>
<p>

**/playwright.config.ts**

```ts
/* Imports */
import { defineConfig, devices } from '@playwright/test';

// .env laden: globalSetup und globalTeardown brauchen DATABASE_URL
try {
  process.loadEnvFile('.env');
} catch {
  // keine .env vorhanden, dann müssen die Variablen gesetzt sein
}

/** Adresse der Anwendung; mit E2E_BASE_URL auch ein anderes System. */
const baseURL = process.env.E2E_BASE_URL ?? 'http://localhost:3000';

export default defineConfig({
  testDir: './e2e',
  globalSetup: './e2e/global-setup.ts',
  globalTeardown: './e2e/global-teardown.ts',
  // Alle Tests teilen sich eine Datenbank
  workers: 1,
  use: {
    baseURL,
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'pnpm build && pnpm start',
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    // Feste Testdaten statt Sprachmodell
    env: { AI_PROVIDER: 'mock' },
    timeout: 300_000,
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
```

**/.gitignore** (Ergänzung)

```text
test-results
playwright-report
```

</p>
</details>

## 25.2 Suche testen

Erstellen Sie `e2e/wishlist-search.spec.ts`. Vor jedem Test merkt der angemeldete Benutzer Lissabon und Kyoto.

1. Die Suche nach „kyoto“ zeigt genau eine Karte.
2. Nach dem Neuladen steht der Suchbegriff noch im Feld, und das Ergebnis ist dasselbe.
3. Eine leere Suche zeigt beide Karten.
4. Die Suche nach „Atlantis“ zeigt „Keine passenden Einträge“ und keine Karte.
5. Ein zweiter Benutzer findet mit „Lissabon“ nichts, wenn er nur Bali gemerkt hat.

**Akzeptanzkriterien**

- [ ] Alle fünf Tests laufen durch, auch beim zweiten Aufruf.
- [ ] Danach gibt es in der Tabelle `users` keine E-Mail mit `e2e-`.
- [ ] Die Tests enthalten keine festen Wartezeiten.
- [ ] Entfernen Sie zum Test in `buildWhere` die Bedingung mit `userId`, schlägt mindestens ein Test fehl. Machen Sie die Änderung danach rückgängig.

**Hinweise**

- `test`, `expect` und die Hilfsfunktionen kommen aus `./support/fixtures`, nicht aus `@playwright/test`.
- Verlangt ein Test die Fixture `user`, ist die Seite schon angemeldet. Der Name `_user` zeigt, dass Sie den Wert nicht brauchen.
- `await expect(…).toHaveCount(1)` wartet von selbst, bis die Bedingung stimmt.
- `browser.newContext({ baseURL })` erzeugt ein Fenster mit eigenen Cookies, wie ein privates Fenster.
- Next.js behält besuchte Seiten versteckt im Dokument. `app.cards()` zählt deshalb nur sichtbare Karten.
- Schlägt ein Test fehl, zeigt `pnpm exec playwright show-trace` jeden Schritt mit Bildern. Mit `pnpm test:e2e --ui` sehen Sie den Browser bei der Arbeit.
- Dokumentation: [Locators](https://playwright.dev/docs/locators), [Trace Viewer](https://playwright.dev/docs/trace-viewer-intro)

<details>
<summary>Show solution</summary>
<p>

**/e2e/wishlist-search.spec.ts**

```ts
/* Imports */
import {
  addToWishlistViaUi,
  createUserData,
  expect,
  registerViaUi,
  test,
} from './support/fixtures';

test.describe('Suche in der Wishlist', () => {
  test.beforeEach(async ({ page, user: _user }) => {
    await addToWishlistViaUi(page, 'Lissabon');
    await addToWishlistViaUi(page, 'Kyoto');
    await page.goto('/wishlist');
  });

  test('findet einen Eintrag unabhängig von der Schreibweise', async ({ app }) => {
    await expect(app.cards()).toHaveCount(2);

    await app.search('kyoto');

    await expect(app.cards()).toHaveCount(1);
    await expect(app.card('Kyoto')).toBeVisible();
  });

  test('behält die Suche nach dem Neuladen', async ({ page, app }) => {
    await app.search('Portugal');
    await page.reload();

    await expect(app.searchField()).toHaveValue('Portugal');
    await expect(app.cards()).toHaveCount(1);
    await expect(app.card('Lissabon')).toBeVisible();
  });

  test('zeigt bei leerer Suche alle Einträge', async ({ page, app }) => {
    await page.goto('/wishlist?search=');

    await expect(app.cards()).toHaveCount(2);
  });

  test('zeigt einen Hinweis, wenn nichts passt', async ({ page, app }) => {
    await app.search('Atlantis');

    await expect(page.getByRole('heading', { name: 'Keine passenden Einträge' })).toBeVisible();
    await expect(app.cards()).toHaveCount(0);
  });

  test('findet keine Einträge anderer Benutzer', async ({ browser, baseURL }) => {
    // Eigener Kontext: eigene Cookies, also eine eigene Session
    const context = await browser.newContext({ baseURL });
    const other = await context.newPage();
    await registerViaUi(other, createUserData('Max'));
    await addToWishlistViaUi(other, 'Bali');

    await other.goto('/wishlist?search=Lissabon');

    await expect(other.getByRole('heading', { name: 'Keine passenden Einträge' })).toBeVisible();
    await context.close();
  });
});
```

</p>
</details>
