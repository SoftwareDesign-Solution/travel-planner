- [32. Produktionsumgebungen mit Playwright überprüfen](#32-produktionsumgebungen-mit-playwright-überprüfen)
  - [32.1 Lesende Tests erstellen](#321-lesende-tests-erstellen)
  - [32.2 Fehler protokollieren](#322-fehler-protokollieren)
  - [32.3 Ausfall untersuchen](#323-ausfall-untersuchen)

Bearbeitungszeit: 30 Minuten

The solution branch for the whole lab is `solution-32-produktionsumgebungen-mit-playwright-ueberpruefen`

# 32. Produktionsumgebungen mit Playwright überprüfen

In dieser Aufgabe prüfen Sie beide Produktionsumgebungen mit denselben Tests. Danach suchen Sie die Ursache eines Ausfalls mithilfe der Logs.

**Ausgangslage**

- Der Travel Planner läuft auf Vercel und mit Docker Compose.
- Die Tests aus Aufgabe 26 registrieren Benutzer. Gegen die Produktion dürfen sie deshalb **nicht** laufen.

## 32.1 Lesende Tests erstellen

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

- Importieren Sie `test` hier aus `@playwright/test`. Die Anbindung von Nuxt würde die Anwendung bauen und selbst starten.
- Für Vercel muss der Endpunkt `/api/health` aus Aufgabe 31 veröffentlicht sein.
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

// Ohne `nuxt` und globalSetup: Diese Tests laufen gegen eine schon veröffentlichte Anwendung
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

  await expect(page).toHaveURL(/\/login\?redirect=/);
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

## 32.2 Fehler protokollieren

1. Erstellen Sie das Nitro-Plugin `server/plugins/error-log.ts`. Es schreibt jeden Fehler mit einem Status ab 500 als **eine** Zeile JSON: Zeitpunkt, Methode, Pfad, Status und Ursache.
2. Schreiben Sie keine personenbezogenen Daten, keine Suchparameter und keine Kopfzeilen der Anfrage in das Log.
3. Bauen und starten Sie Docker Compose neu.

**Akzeptanzkriterien**

- [ ] Stoppen Sie die Datenbank und öffnen `/api/destinations/lissabon-pt`, erscheint eine Zeile wie diese: `{"level":"error","time":"…","method":"GET","path":"/api/destinations/lissabon-pt","status":500,"message":"getaddrinfo ENOTFOUND db"}`
- [ ] Ein unbekanntes Reiseziel (404) erzeugt keine Zeile.

**Hinweise**

- Plugins im Ordner `server/plugins` startet Nitro einmal beim Start des Servers.
- Der Hook `error` bekommt den Fehler und, falls es eine Anfrage gibt, das `event`.
- Die Meldung von Drizzle enthält die Parameter der Abfrage, bei der Anmeldung also die E-Mail-Adresse. Die eigentliche Ursache steht in `cause`.
- Nitro selbst schreibt unerwartete Fehler zusätzlich mit allen Einzelheiten in die Ausgabe des Servers. Behandeln Sie Logs deshalb immer wie vertrauliche Daten.
- Die Kopfzeilen enthalten das Cookie der Anmeldung. Es gehört nie in ein Log.
- Dokumentation: [Nitro-Plugins](https://v2.nitro.build/guide/plugins), [Server-Engine](https://nuxt.com/docs/4.x/guide/concepts/server-engine)

<details>
<summary>Show solution</summary>
<p>

**/server/plugins/error-log.ts**

```ts
/* Functions */

/** Innerste Ursache eines Fehlers; ohne `cause` der Fehler selbst. */
function rootCause(error: Error): Error {
  return error.cause instanceof Error ? rootCause(error.cause) : error;
}

/* Plugin */
export default defineNitroPlugin((nitroApp) => {
  nitroApp.hooks.hook('error', (error, { event }) => {
    const status = 'statusCode' in error ? Number(error.statusCode) : 500;
    // 404, 401 und andere erwartete Antworten sind kein Ausfall
    if (status < 500) return;

    console.error(
      JSON.stringify({
        level: 'error',
        time: new Date().toISOString(),
        method: event?.method,
        path: event?.path.split('?')[0],
        status,
        message: rootCause(error).message,
      }),
    );
  });
});
```

</p>
</details>

## 32.3 Ausfall untersuchen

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

- [ ] Sie haben im Log den Pfad und die eigentliche Ursache gefunden.
- [ ] Sie können erklären, warum der Test für die Wishlist trotz des Ausfalls durchläuft.
- [ ] Nach `docker compose start db` laufen alle Tests wieder durch, ohne dass Sie die Anwendung neu starten.

**Hinweise**

- Lassen Sie den Neustart in Schritt 1 weg, zeigt der Katalog weiterhin Reiseziele. Sie kommen aus dem Zwischenspeicher aus Aufgabe 13.
- Auf der Katalogseite sieht ein Besucher die Meldung aus Aufgabe 8, der Status der Seite ist aber 200. Ein Test, der nur den Status prüft, würde den Ausfall übersehen.
- Ein fehlgeschlagener Healthcheck startet den Container nicht neu. Er ändert nur den Status in `ps`.

<details>
<summary>Show solution</summary>
<p>

| Test | Ergebnis | Grund |
| --- | --- | --- |
| Katalog, Suche, Detailseite | schlägt fehl | Die Abfrage erreicht die Datenbank nicht. |
| `/api/health` | schlägt fehl | Der Status ist 503. |
| Wishlist verlangt eine Anmeldung | läuft durch | Die Middleware prüft nur das Cookie und leitet ohne Datenbank um. |

Im Log steht die Ursache, zum Beispiel:

```text
{"level":"error","time":"2027-01-01T11:26:19.106Z","method":"GET","path":"/api/destinations","status":500,"message":"getaddrinfo ENOTFOUND db"}
```

Bei gestopptem Container ist der Name `db` nicht mehr bekannt. `ECONNREFUSED` hieße dagegen: Der Container läuft, aber PostgreSQL nimmt keine Verbindungen an.

</p>
</details>

## Lösung vergleichen

Zeigt alle Änderungen dieser Aufgabe:

```bash
git diff origin/solution-31-travel-planner-mit-docker-compose-bereitstellen origin/solution-32-produktionsumgebungen-mit-playwright-ueberpruefen
```
