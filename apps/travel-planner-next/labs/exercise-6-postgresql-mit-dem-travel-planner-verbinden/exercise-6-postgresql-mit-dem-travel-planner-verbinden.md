- [6. PostgreSQL mit dem Travel Planner verbinden](#6-postgresql-mit-dem-travel-planner-verbinden)
  - [6.1 Datenbank mit Docker Compose starten](#61-datenbank-mit-docker-compose-starten)
  - [6.2 Drizzle konfigurieren](#62-drizzle-konfigurieren)
  - [6.3 Verbindung prüfen](#63-verbindung-prüfen)

Bearbeitungszeit: 25 Minuten

The solution branch for the whole lab is `solution-6-postgresql-mit-dem-travel-planner-verbinden`

# 6. PostgreSQL mit dem Travel Planner verbinden

In dieser Aufgabe starten Sie eine lokale PostgreSQL-Datenbank und verbinden den Travel Planner über einen zentralen Datenbank-Client damit. An der Oberfläche ändert sich noch nichts.

**Ausgangslage**

- Der Katalog liest die Reiseziele aus `src/db/seed/destinations.json`.
- Die Pakete `drizzle-orm`, `drizzle-kit`, `pg` und `server-only` sind installiert.
- `.env` steht in der `.gitignore`.
- Es fehlen: `docker-compose.yaml`, `drizzle.config.ts` und der Datenbank-Client. Tabellen und Daten folgen in Aufgabe 7.

Alle Befehle führen Sie im Projekt-Root aus. Docker muss laufen.

## 6.1 Datenbank mit Docker Compose starten

1. Legen Sie im Projekt-Root die Datei `docker-compose.yaml` mit dem Service `db` an:
   - Image `postgres:18-alpine`
   - Datenbank, Benutzer und Passwort jeweils `travel_planner`
   - Port `5432`, nur vom eigenen Rechner erreichbar (`127.0.0.1`)
   - Volume `travel` für `/var/lib/postgresql`
2. Übernehmen Sie für den Service diesen Healthcheck. Er meldet, wann die Datenbank bereit ist:

   ```yaml
   healthcheck:
     test: ["CMD", "pg_isready", "-h", "127.0.0.1", "-U", "travel_planner", "-d", "travel_planner"]
     interval: 3s
     timeout: 5s
     retries: 20
   ```

3. Tragen Sie `DATABASE_URL` und `DIRECT_URL` in die `.env` ein. Lokal haben beide denselben Wert.
4. Starten Sie die Datenbank und warten Sie, bis sie bereit ist.

**Akzeptanzkriterien**

- [ ] `docker compose ps` zeigt den Service `db` mit dem Status `healthy`.
- [ ] `docker compose exec db psql -U travel_planner -c "select version()"` gibt PostgreSQL 18 aus.
- [ ] `git status` führt die `.env` nicht auf.

**Hinweise**

- Bis PostgreSQL 17 lag das Volume unter `/var/lib/postgresql/data`.
- Ist Port 5432 belegt, läuft bereits eine andere PostgreSQL. Beenden Sie diese oder verwenden Sie links vom Doppelpunkt einen anderen Port, zum Beispiel `127.0.0.1:5433:5432`. Passen Sie dann auch die beiden Adressen in der `.env` an.
- Ohne Docker können Sie eine Datenbank bei [Neon](https://neon.com) verwenden: `DATABASE_URL` erhält die gepoolte, `DIRECT_URL` die direkte Verbindung. Hängen Sie an beide `?sslmode=require&connect_timeout=15` an. Die Schritte mit Docker entfallen dann.
- Dokumentation: [Docker Compose](https://docs.docker.com/compose/), [PostgreSQL-Image](https://hub.docker.com/_/postgres), [Umgebungsvariablen in Next.js](https://nextjs.org/docs/app/guides/environment-variables)

<details>
<summary>Show solution</summary>
<p>

**/docker-compose.yaml**

```yaml
name: travel-planner

services:
  db:
    image: postgres:18-alpine
    environment:
      POSTGRES_DB: travel_planner
      POSTGRES_USER: travel_planner
      POSTGRES_PASSWORD: travel_planner
    ports:
      - "127.0.0.1:5432:5432"
    volumes:
      - travel:/var/lib/postgresql
    healthcheck:
      test: ["CMD", "pg_isready", "-h", "127.0.0.1", "-U", "travel_planner", "-d", "travel_planner"]
      interval: 3s
      timeout: 5s
      retries: 20

volumes:
  travel:
```

**/.env**

```dotenv
DATABASE_URL=postgresql://travel_planner:travel_planner@localhost:5432/travel_planner
DIRECT_URL=postgresql://travel_planner:travel_planner@localhost:5432/travel_planner
```

**Terminal**

```bash
docker compose up -d --wait
docker compose ps
```

</p>
</details>

## 6.2 Drizzle konfigurieren

1. Erstellen Sie `drizzle.config.ts` im Projekt-Root:
   - Dialekt `postgresql`
   - Schemas unter `./src/db/drizzle/schemas`, Migrationen unter `./src/db/drizzle/migrations`
   - Spaltennamen in der Datenbank als `snake_case`
   - Verbindung über `DIRECT_URL`, ersatzweise über `DATABASE_URL`
   - `drizzle-kit` liest die `.env` nicht selbst. Laden Sie die Datei mit `process.loadEnvFile()`.
2. Erstellen Sie den Datenbank-Client `src/db/drizzle/client.ts`:
   - Exportieren Sie eine Konstante `db`, die `DATABASE_URL` verwendet.
   - Der Pool öffnet höchstens drei Verbindungen.
   - Verwenden Sie dieselbe `casing`-Einstellung wie in `drizzle.config.ts`.
   - Verhindern Sie mit `server-only`, dass Client Components das Modul verwenden.
   - Speichern Sie den Client auf `globalThis`, damit bei Änderungen im Entwicklungsmodus kein neuer Pool entsteht.

**Akzeptanzkriterien**

- [ ] `pnpm typecheck` meldet keine Fehler.
- [ ] `client.ts` enthält keine Zugangsdaten.
- [ ] Im Projekt gibt es genau eine Stelle, die einen Verbindungspool anlegt.

**Hinweise**

- Der Pool verbindet sich erst bei der ersten Abfrage. Ein fehlerhafter Wert in `DATABASE_URL` fällt deshalb erst in Teilaufgabe 6.3 auf.
- `drizzle-kit` hat noch nichts zu tun, weil die Tabellen fehlen. Den ersten Aufruf machen Sie in Aufgabe 7.
- **Prisma statt Drizzle:** Legen Sie hier nur `prisma.config.ts` an. Der Prisma-Client wird aus den Modellen erzeugt und folgt in Aufgabe 7. Teilaufgabe 6.3 entfällt für Sie.
- Dokumentation: [Drizzle mit PostgreSQL](https://orm.drizzle.team/docs/get-started-postgresql), [Pooling mit node-postgres](https://node-postgres.com/features/pooling), [server-only](https://nextjs.org/docs/app/getting-started/server-and-client-components)

<details>
<summary>Show solution</summary>
<p>

### Drizzle

**/drizzle.config.ts**

```ts
/* Imports */
import { defineConfig } from 'drizzle-kit';

// .env laden; fehlt sie, gelten die Umgebungsvariablen
try {
  process.loadEnvFile('.env');
} catch {
  // keine .env vorhanden
}

/* Konfiguration */

export default defineConfig({
  dialect: 'postgresql',
  schema: './src/db/drizzle/schemas',
  out: './src/db/drizzle/migrations',
  casing: 'snake_case',
  dbCredentials: {
    url: process.env.DIRECT_URL ?? process.env.DATABASE_URL ?? '',
  },
  strict: true,
  verbose: true,
});
```

**/src/db/drizzle/client.ts**

```ts
/* Imports */
import 'server-only';
import { drizzle } from 'drizzle-orm/node-postgres';

/* Funktionen */

function connect(connectionString: string | undefined) {
  // casing: gleiche Einstellung wie in drizzle.config.ts
  return drizzle({ connection: { connectionString, max: 3 }, casing: 'snake_case' });
}

/** Typ des Drizzle-Clients. */
export type Database = ReturnType<typeof connect>;

// Speicher für den Client über Hot Reloads hinweg
const globalForDb = globalThis as typeof globalThis & { travelPlannerDb?: Database };

/** Gemeinsamer Drizzle-Client für `DATABASE_URL`. */
export const db: Database = (globalForDb.travelPlannerDb ??= connect(process.env.DATABASE_URL));
```

### Prisma (Alternative)

**/prisma.config.ts**

```ts
/* Imports */
import { defineConfig } from 'prisma/config';

// .env laden; fehlt sie, gelten die Umgebungsvariablen
try {
  process.loadEnvFile('.env');
} catch {
  // keine .env vorhanden
}

/* Konfiguration */

export default defineConfig({
  schema: 'src/db/prisma/schema.prisma',
  migrations: {
    path: 'src/db/prisma/migrations',
    seed: 'jiti src/db/prisma/seed.ts',
  },
  datasource: {
    url: process.env.DIRECT_URL ?? process.env.DATABASE_URL ?? '',
  },
});
```

</p>
</details>

## 6.3 Verbindung prüfen

1. Fragen Sie auf der Katalogseite `/destinations` vorübergehend die Version der Datenbank ab und geben Sie das Ergebnis mit `console.log` aus.
2. Starten Sie den Entwicklungsserver und öffnen Sie `/destinations`.
3. Entfernen Sie die Abfrage danach wieder.

**Akzeptanzkriterien**

- [ ] Die PostgreSQL-Version erscheint im Terminal des Entwicklungsservers.
- [ ] Nach dem Entfernen der Abfrage zeigt `/destinations` weiterhin alle Reiseziele.

**Hinweise**

- Schlägt die Verbindung fehl, erscheint im Browser Ihre Fehlerseite aus Aufgabe 4. Die Ursache steht im Terminal.
- Nach einer Änderung an der `.env` starten Sie den Entwicklungsserver neu. Der Client auf `globalThis` behält sonst die alte Adresse.
- `ECONNREFUSED`: Die Datenbank läuft nicht, oder Adresse und Port in `DATABASE_URL` sind falsch.
- `password authentication failed`: Die Zugangsdaten in der `.env` weichen von denen beim ersten Start ab. PostgreSQL übernimmt sie nur bei einem leeren Volume. `docker compose down -v` löscht das Volume **mit allen Daten**, danach starten Sie die Datenbank neu.
- Dokumentation: [SQL mit Drizzle ausführen](https://orm.drizzle.team/docs/sql)

<details>
<summary>Show solution</summary>
<p>

**/src/app/(main)/destinations/(overview)/page.tsx** (nur vorübergehend)

```tsx
import { sql } from 'drizzle-orm';

import { db } from '@/db/drizzle/client';

// am Anfang der Komponente DestinationsPage
const { rows } = await db.execute(sql`select version()`);
console.log(rows);
```

**Terminal**

```bash
pnpm dev
```

</p>
</details>

## Lösung vergleichen

Zeigt alle Änderungen dieser Aufgabe:

```bash
git diff origin/solution-5-reiseziel-detailseiten-fuer-suchmaschinen-optimieren origin/solution-6-postgresql-mit-dem-travel-planner-verbinden
```
