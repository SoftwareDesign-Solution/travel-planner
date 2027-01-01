- [31. Produktionsumgebungen mit Playwright überprüfen](#31-produktionsumgebungen-mit-playwright-überprüfen)
  - [31.1 Lesende Tests erstellen](#311-lesende-tests-erstellen)
  - [31.2 Fehler protokollieren](#312-fehler-protokollieren)
  - [31.3 Ausfall untersuchen](#313-ausfall-untersuchen)

Bearbeitungszeit: 40 Minuten

The solution branch for the whole lab is `solution-31-produktionsumgebungen-mit-playwright-ueberpruefen`

# 31. Produktionsumgebungen mit Playwright überprüfen

In dieser Aufgabe prüfen Sie beide Produktionsumgebungen mit denselben Tests. Danach suchen Sie die Ursache eines Ausfalls mithilfe der Logs.

**Ausgangslage**

- Der Travel Planner läuft auf Vercel und mit Docker Compose.
- Die Tests aus Aufgabe 25 registrieren Benutzer. Gegen die Produktion dürfen sie deshalb **nicht** laufen.

## 31.1 Lesende Tests erstellen

1. Erstellen Sie `playwright.smoke.config.ts`. Die Tests liegen in `smoke`, die Adresse kommt aus `E2E_BASE_URL`. Diese Konfiguration startet keinen Server und löscht keine Benutzer.
2. Erstellen Sie `smoke/smoke.spec.ts` mit Tests, die nichts ändern:
   - Der Katalog zeigt zwölf Reiseziele.
   - Die Suche nach „kyoto“ zeigt genau eines.
   - Eine Detailseite hat den richtigen Titel und ein Vorschaubild mit `https`.
   - `/wishlist` führt ohne Anmeldung zum Login.
   - `/api/health` liefert den Status 200.
3. Ergänzen Sie in der `package.json` das Skript `test:smoke`.
4. Führen Sie die Tests gegen beide Umgebungen aus:

   ```bash
   # macOS, Linux, Git Bash
   E2E_BASE_URL=http://localhost:3000 pnpm test:smoke
   E2E_BASE_URL=https://<ihr-projekt>.vercel.app pnpm test:smoke
   ```

   ```powershell
   # Windows PowerShell
   $env:E2E_BASE_URL = 'https://<ihr-projekt>.vercel.app'; pnpm test:smoke
   ```

**Akzeptanzkriterien**

- [ ] Alle Tests laufen gegen Docker Compose und gegen Vercel durch.
- [ ] Nach den Tests gibt es in keiner Datenbank neue Benutzer.
- [ ] Die Tests brauchen zusammen weniger als eine Minute.

**Hinweise**

- Für Vercel müssen `/api/health` und die übrigen Änderungen aus Aufgabe 29 und 30 veröffentlicht sein.
- Vorschauen auf Vercel sind durch eine Anmeldung geschützt. Testen Sie die Adresse der Produktion.
- War die Datenbank bei Neon pausiert, dauert der erste Aufruf länger. Deshalb darf ein Test einmal wiederholt werden.
- Dokumentation: [Konfiguration](https://playwright.dev/docs/test-configuration)

<details>
<summary>Show solution</summary>
<p>

**/playwright.smoke.config.ts**

```ts
/* Imports */
import { defineConfig, devices } from '@playwright/test';

// Ohne webServer und globalSetup: Diese Tests laufen gegen eine schon veröffentlichte Anwendung
export default defineConfig({
  testDir: './smoke',
  retries: 1,
  use: {
    baseURL: process.env.E2E_BASE_URL ?? 'http://localhost:3000',
    trace: 'on-first-retry',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
```

**/smoke/smoke.spec.ts**

```ts
/* Imports */
import { expect, test } from '@playwright/test';

// Nur lesende Tests: Sie legen keine Benutzer an und ändern keine Daten

test('Katalog zeigt Reiseziele aus der Datenbank', async ({ page }) => {
  await page.goto('/destinations');

  await expect(page.getByRole('heading', { level: 1, name: 'Ziele entdecken' })).toBeVisible();
  await expect(page.getByRole('article')).toHaveCount(12);
});

test('Suche filtert den Katalog', async ({ page }) => {
  await page.goto('/destinations?search=kyoto');

  await expect(page.getByRole('article')).toHaveCount(1);
});

test('Detailseite setzt Titel und Vorschaubild', async ({ page }) => {
  await page.goto('/destinations/lissabon-pt');

  await expect(page).toHaveTitle(/Lissabon/);
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /^https:/);
});

test('Wishlist verlangt eine Anmeldung', async ({ page }) => {
  await page.goto('/wishlist');

  await expect(page).toHaveURL(/\/login\?redirect=%2Fwishlist$/);
  await expect(page.getByRole('button', { name: 'Anmelden' })).toBeEnabled();
});

test('Anwendung erreicht die Datenbank', async ({ request }) => {
  const response = await request.get('/api/health');

  expect(response.status()).toBe(200);
  expect(await response.json()).toEqual({ status: 'ok' });
});
```

**/package.json** (Ausschnitt)

```json
"test:smoke": "playwright test -c playwright.smoke.config.ts"
```

</p>
</details>

## 31.2 Fehler protokollieren

1. Erstellen Sie `src/instrumentation.ts` mit der Funktion `onRequestError`. Sie schreibt jeden Fehler auf dem Server als **eine** Zeile JSON: Zeitpunkt, Methode, Route, Art und `digest`.
2. Schreiben Sie keine personenbezogenen Daten und keine Kopfzeilen der Anfrage in das Log.
3. Bauen und starten Sie Docker Compose neu.

**Akzeptanzkriterien**

- [ ] Die Datei liegt in `src`, nicht in `src/app`.
- [ ] Eine Zeile sieht zum Beispiel so aus: `{"level":"error","time":"…","method":"GET","route":"/destinations","type":"render","digest":"2646194735"}`

**Hinweise**

- Next.js ruft `onRequestError` für Fehler in Seiten, Server Actions, Route Handlers und im Proxy auf.
- In der Produktion erfährt der Browser nur den `digest`. Über ihn finden Sie die passende Zeile im Log.
- Die Kopfzeilen enthalten das Session-Cookie. Es gehört nie in ein Log.
- Dokumentation: [instrumentation.js](https://nextjs.org/docs/app/api-reference/file-conventions/instrumentation)

<details>
<summary>Show solution</summary>
<p>

**/src/instrumentation.ts**

```ts
/* Imports */
import type { Instrumentation } from 'next';

export const onRequestError: Instrumentation.onRequestError = (error, request, context) => {
  const digest = error instanceof Error && 'digest' in error ? error.digest : undefined;
  console.error(
    JSON.stringify({
      level: 'error',
      time: new Date().toISOString(),
      method: request.method,
      route: context.routePath,
      type: context.routeType,
      digest,
    }),
  );
};
```

</p>
</details>

## 31.3 Ausfall untersuchen

1. Stoppen Sie die Datenbank und starten Sie die Anwendung neu:

   ```bash
   docker compose stop db
   docker compose --profile app restart app
   ```

2. Führen Sie die Tests gegen Docker Compose aus. Welche schlagen fehl, welcher läuft noch durch?
3. Suchen Sie die Ursache nur mit den Logs:

   ```bash
   docker compose --profile app logs app --tail 50
   docker compose --profile app ps
   ```

4. Beheben Sie den Ausfall und bestätigen Sie das mit den Tests.
5. Sehen Sie sich zum Vergleich in Vercel die Runtime Logs und das letzte Build-Log an.

**Akzeptanzkriterien**

- [ ] Sie haben im Log den `digest`, die Route und die eigentliche Ursache gefunden.
- [ ] Sie können erklären, warum der Test für die Wishlist trotz des Ausfalls durchläuft.
- [ ] Nach `docker compose start db` laufen alle Tests wieder durch, ohne dass Sie die Anwendung neu starten.

**Hinweise**

- Lassen Sie den Neustart in Schritt 1 weg, zeigt der Katalog weiterhin Reiseziele. Sie kommen aus dem Zwischenspeicher.
- Suchen Sie im Log von unten nach oben. Die Ursache steht bei `cause`.
- Ein fehlgeschlagener Healthcheck startet den Container nicht neu. Er ändert nur den Status in `ps`.

<details>
<summary>Show solution</summary>
<p>

| Test | Ergebnis | Grund |
| --- | --- | --- |
| Katalog, Suche, Detailseite | schlägt fehl | Die Abfrage erreicht die Datenbank nicht. |
| `/api/health` | schlägt fehl | Der Status ist 503. |
| Wishlist verlangt eine Anmeldung | läuft durch | Der Proxy prüft nur das Cookie und leitet ohne Datenbank um. |

Im Log steht die Ursache, zum Beispiel:

```text
{"level":"error","time":"2026-12-30T18:45:45.241Z","method":"GET","route":"/destinations","type":"render","digest":"2646194735"}
Error: Failed query: select … from "destinations"
  cause: Error: getaddrinfo ENOTFOUND db
```

Bei gestopptem Container ist der Name `db` nicht mehr bekannt. `ECONNREFUSED` hieße dagegen: Der Container läuft, aber PostgreSQL nimmt keine Verbindungen an.

</p>
</details>

## Lösung vergleichen

Zeigt alle Änderungen dieser Aufgabe:

```bash
git diff origin/solution-30-travel-planner-mit-docker-compose-bereitstellen origin/solution-31-produktionsumgebungen-mit-playwright-ueberpruefen
```
