- [9. PostgreSQL mit dem Travel Planner verbinden](#9-postgresql-mit-dem-travel-planner-verbinden)
  - [9.1 Datenbank mit Docker Compose starten](#91-datenbank-mit-docker-compose-starten)
  - [9.2 Verbindung herstellen](#92-verbindung-herstellen)

Bearbeitungszeit: 15 Minuten

The solution branch for the whole lab is `solution-9-postgresql-mit-dem-travel-planner-verbinden`

# 9. PostgreSQL mit dem Travel Planner verbinden

In dieser Aufgabe starten Sie eine lokale PostgreSQL-Datenbank und verbinden den Travel Planner damit. An der Oberfläche ändert sich noch nichts.

**Ausgangslage**

- Die API liest die Reiseziele aus der JSON-Datei.
- `docker-compose.yaml` beschreibt den Service `db`, `drizzle.config.ts` die Einstellungen für `drizzle-kit`. Beide Dateien sind fertig.
- Die Pakete `drizzle-orm`, `drizzle-kit` und `pg` sind installiert.
- `.env.example` enthält alle Umgebungsvariablen des Workshops. Jetzt brauchen Sie nur den Teil „Datenbank“.

## 9.1 Datenbank mit Docker Compose starten

1. Sehen Sie sich `docker-compose.yaml` an. Unter welchem Namen und mit welchem Passwort erreichen Sie die Datenbank?
2. Kopieren Sie `.env.example` nach `.env`.
3. Starten Sie Docker und danach die Datenbank:

   ```bash
   pnpm db:up
   ```

**Akzeptanzkriterien**

- [ ] `docker compose ps` zeigt den Service `db` mit dem Status `healthy`.
- [ ] `docker compose exec db psql -U travel_planner -c "select version()"` gibt PostgreSQL 18 aus.
- [ ] `git status` führt die `.env` nicht auf.

**Hinweise**

- Ist Port 5432 belegt, läuft bereits eine andere PostgreSQL. Beenden Sie diese, oder ändern Sie in `docker-compose.yaml` die Zahl links vor `:5432`, zum Beispiel in `127.0.0.1:5433:5432`. Passen Sie dann auch die Adresse in der `.env` an.
- Ohne Docker verwenden Sie eine Datenbank bei [Neon](https://neon.com). Die passenden Variablen stehen auskommentiert in der `.env.example`.
- Dokumentation: [Docker Compose](https://docs.docker.com/compose/), [PostgreSQL-Image](https://hub.docker.com/_/postgres)

<details>
<summary>Show solution</summary>
<p>

Die Antwort zu Schritt 1: Datenbank, Benutzer und Passwort heißen `travel_planner`. Die Datenbank ist nur vom eigenen Rechner aus erreichbar, weil vor dem Port `127.0.0.1` steht.

**/.env**

```dotenv
NUXT_DATABASE_URL=postgresql://travel_planner:travel_planner@localhost:5432/travel_planner
```

</p>
</details>

## 9.2 Verbindung herstellen

1. Legen Sie in der `nuxt.config.ts` unter `runtimeConfig` den Wert `databaseUrl` mit einem leeren Text an.
2. Erstellen Sie `server/utils/db.ts`:
   - Die Datei exportiert eine Konstante `db`, den Drizzle-Client.
   - Die Adresse kommt aus `useRuntimeConfig().databaseUrl`.
   - Der Pool öffnet höchstens drei Verbindungen.
   - `casing` hat denselben Wert wie in `drizzle.config.ts`.
   - Der Client liegt auf `globalThis`, damit bei Änderungen im Entwicklungsmodus kein neuer Pool entsteht.
3. Prüfen Sie die Verbindung mit einem vorübergehenden Endpunkt `server/api/db-check.get.ts`, der `select version()` ausführt. Löschen Sie ihn danach wieder.

**Akzeptanzkriterien**

- [ ] `/api/db-check` liefert die Version von PostgreSQL.
- [ ] Die Zugangsdaten stehen nur in der `.env`.
- [ ] `databaseUrl` steht nicht unter `runtimeConfig.public`.
- [ ] Nach dem Löschen des Endpunkts meldet `pnpm typecheck` keine Fehler.

**Hinweise**

- Nuxt ersetzt `runtimeConfig.databaseUrl` durch die Umgebungsvariable `NUXT_DATABASE_URL`. Aus Großbuchstaben nach einem Unterstrich wird die übliche Schreibweise.
- Alles unter `runtimeConfig.public` landet im Browser.
- Starten Sie `pnpm dev` nach einer Änderung an der `.env` neu.
- `ECONNREFUSED`: Die Datenbank läuft nicht, oder Adresse und Port sind falsch.
- `password authentication failed`: PostgreSQL übernimmt Benutzer und Passwort nur beim ersten Start. `docker compose down -v` löscht das Volume **mit allen Daten**, danach starten Sie die Datenbank neu.
- **Prisma statt Drizzle:** Die Verbindung entsteht in Aufgabe 10 zusammen mit dem Prisma-Client. `prisma.config.ts` ist schon fertig.
- Dokumentation: [Runtime Config](https://nuxt.com/docs/4.x/guide/going-further/runtime-config), [Drizzle mit PostgreSQL](https://orm.drizzle.team/docs/get-started-postgresql)

<details>
<summary>Show solution</summary>
<p>

**/server/utils/db.ts**

```ts
/* Imports */
import { drizzle } from 'drizzle-orm/node-postgres';

/* Funktionen */

/**
 * Baut eine neue Verbindung auf.
 *
 * @remarks
 * Nicht exportiert: Alles Exportierte aus `server/utils/` wird global
 * auto-importiert, ein allgemeiner Name wie `connect` würde dort stören.
 *
 * @param connectionString - Postgres-Adresse aus `runtimeConfig.databaseUrl`
 * @returns Drizzle-Client mit kleinem Verbindungspool
 */
function connect(connectionString: string | undefined) {
  // Kein Fehler, wenn die Adresse fehlt: Der Pool von `pg` verbindet sich erst bei der
  // ersten Abfrage, `nuxt build` läuft also auch ohne Datenbank. Fehlt die Adresse zur
  // Laufzeit, versucht `pg` die Standardwerte (`localhost:5432`) und meldet `ECONNREFUSED`.
  // Wenige Verbindungen reichen; Neon begrenzt sie im kostenlosen Tarif
  // casing: Spalten in der Datenbank snake_case (user_id), im Code camelCase (userId);
  // gleiche Einstellung wie in drizzle.config.ts
  return drizzle({ connection: { connectionString, max: 3 }, casing: 'snake_case' });
}

/** Typ des Drizzle-Clients. */
export type Database = ReturnType<typeof connect>;

/**
 * Speicher für den Client über Hot Reloads hinweg.
 *
 * @remarks
 * Im Entwicklungsmodus lädt Nitro den Server-Code bei jeder Änderung neu. Ohne diesen
 * Speicher entstünde jedes Mal ein neuer Pool, bis die Datenbank keine
 * Verbindungen mehr annimmt.
 */
const globalForDb = globalThis as typeof globalThis & { travelPlannerDb?: Database };

/**
 * Gemeinsamer Drizzle-Client für `runtimeConfig.databaseUrl` (`NUXT_DATABASE_URL`).
 *
 * @remarks
 * Die Verbindung entsteht erst bei der ersten Abfrage, siehe `connect`. `useRuntimeConfig()` ohne `event`: Der Client
 * gehört zu keiner einzelnen Anfrage, die `NUXT_`-Variablen übernimmt Nitro trotzdem
 * zur Laufzeit.
 */
export const db: Database = (globalForDb.travelPlannerDb ??= connect(
  useRuntimeConfig().databaseUrl,
));
```

**/nuxt.config.ts**

```diff
   // Nuxt UI ohne Dark Mode, das Design kennt nur helle Farben
   ui: {
     colorMode: false,
+  },
+  // Nur auf dem Server lesbar; die Werte kommen aus der .env (NUXT_DATABASE_URL, …)
+  runtimeConfig: {
+    databaseUrl: '',
   },
   compatibilityDate: '2026-12-01',
   typescript: {
```

**/server/api/db-check.get.ts** (nur vorübergehend)

```ts
import { sql } from 'drizzle-orm';
import { defineHandler } from 'nuxt/server';

export default defineHandler(async () => {
  const { rows } = await db.execute(sql`select version()`);
  return rows;
});
```

</p>
</details>

## Lösung vergleichen

Zeigt alle Änderungen dieser Aufgabe:

```bash
git diff origin/solution-8-ladezustaende-und-fehlerseiten-implementieren origin/solution-9-postgresql-mit-dem-travel-planner-verbinden
```
