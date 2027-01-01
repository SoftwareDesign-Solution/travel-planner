- [10. Datenmodell erstellen und Reiseziele importieren](#10-datenmodell-erstellen-und-reiseziele-importieren)
  - [10.1 Tabellen definieren](#101-tabellen-definieren)
  - [10.2 Migration erstellen und ausführen](#102-migration-erstellen-und-ausführen)
  - [10.3 Reiseziele importieren](#103-reiseziele-importieren)
  - [10.4 Reiseziele aus der Datenbank laden](#104-reiseziele-aus-der-datenbank-laden)

Bearbeitungszeit: 45 Minuten

The solution branch for the whole lab is `solution-10-datenmodell-erstellen-und-reiseziele-importieren`

# 10. Datenmodell erstellen und Reiseziele importieren

In dieser Aufgabe beschreiben Sie die Tabellen des Travel Planners, legen sie mit einer Migration an und füllen den Katalog. Danach kommen die Reiseziele aus der Datenbank.

**Ausgangslage**

- Die Datenbank läuft und ist leer. `db` steht in `server/utils/db.ts`.
- `destination.service.ts` liest noch die JSON-Datei.
- Die Anmeldung folgt in Aufgabe 14. Bis dahin gehört die Wishlist einem Testkonto mit dem Namen Anna.

**Drizzle oder Prisma:** Die Aufgabe beschreibt den Weg mit Drizzle. Verwenden Sie nur **eines** der beiden Werkzeuge für Ihre Datenbank. Das fertige Prisma-Schema liegt unter `server/db/prisma`, der Client und der Seed für Prisma liegen im Lösungsbranch im selben Ordner.

## 10.1 Tabellen definieren

1. Erstellen Sie unter `server/db/drizzle/schemas` eine Datei je Tabelle:

   | Tabelle | Spalten |
   | --- | --- |
   | `destinations` | alle Felder aus `destinationSchema`; `slug` ist eindeutig, `tags` eine Liste, `details` JSON, `durationMax` darf fehlen |
   | `users` | `id`, `email` (eindeutig), `firstName`, `lastName`, `passwordHash` |
   | `wishlist` | wie `destinations`, dazu `userId` und `destinationId`; `slug` und `details` dürfen fehlen |

2. Legen Sie die Beziehungen der Tabelle `wishlist` fest:
   - Wird ein Benutzer gelöscht, verschwinden seine Einträge.
   - Wird ein Reiseziel gelöscht, bleibt der Eintrag ohne Verweis bestehen.
   - Jeder Benutzer kann ein Reiseziel nur einmal merken.
3. Übergeben Sie die Tabellen in `server/utils/db.ts` als `schema` an Drizzle.

**Akzeptanzkriterien**

- [ ] `pnpm typecheck` meldet keine Fehler.
- [ ] Alle Pflichtfelder haben `.notNull()`.

**Hinweise**

- Ein Wishlist-Eintrag ist eine **Kopie** der Karte, weil Benutzer auch eigene Ziele anlegen und Einträge ändern dürfen.
- `casing: 'snake_case'` macht aus `userId` die Spalte `user_id`. Den Namen müssen Sie nicht angeben.
- `jsonb().$type<Destination['details']>()` legt fest, welchen Typ TypeScript für die Spalte annimmt.
- Importieren Sie Typen aus `#shared` mit `import type`. `drizzle-kit` kennt den Alias nicht, entfernt Typen aber vor dem Ausführen.
- **Prisma statt Drizzle:** Sehen Sie sich `server/db/prisma/schema.prisma` an und führen Sie `pnpm prisma:generate` aus.
- Dokumentation: [Tabellen in Drizzle](https://orm.drizzle.team/docs/sql-schema-declaration), [Spaltentypen](https://orm.drizzle.team/docs/column-types/pg), [Constraints](https://orm.drizzle.team/docs/indexes-constraints)

<details>
<summary>Show solution</summary>
<p>

**/server/db/drizzle/schemas/destinations.ts**

```ts
/* Imports */
import { integer, jsonb, pgTable, serial, text } from 'drizzle-orm/pg-core';

import type { Destination } from '#shared/schemas/destination.schema';

/* Tabelle */

export const destinations = pgTable('destinations', {
  id: serial().primaryKey(),
  /** URL-Kennung, z. B. „lissabon-pt“; eindeutig, weil die Detailseite darüber geladen wird. */
  slug: text().notNull().unique(),
  title: text().notNull(),
  description: text().notNull(),
  country: text().notNull(),
  /** Beste Reisezeit; Werte wie `SEASONS` im Zod-Schema. */
  season: text().$type<Destination['season']>().notNull(),
  tags: text().array().notNull(),
  /** Startpreis in Euro. */
  price: integer().notNull(),
  /** Reisedauer in Tagen; bei einer Spanne die Mindestdauer. */
  duration: integer().notNull(),
  /** Höchstdauer in Tagen, nur bei einer Spanne (z. B. „7–10 Tage“). */
  durationMax: integer(),
  imageUrl: text().notNull(),
  /** Zusatzinformationen der Detailseite, Form wie `destinationDetailsSchema`. */
  details: jsonb().$type<Destination['details']>().notNull(),
});
```

**/server/db/drizzle/schemas/users.ts**

```ts
/* Imports */
import { pgTable, serial, text } from 'drizzle-orm/pg-core';

/* Tabelle */

export const users = pgTable('users', {
  id: serial().primaryKey(),
  // Anmeldename; eindeutig
  email: text().notNull().unique(),
  firstName: text().notNull(),
  lastName: text().notNull(),
  // Hash des Passworts; ohne ihn ist keine Anmeldung möglich
  passwordHash: text().notNull(),
});
```

**/server/db/drizzle/schemas/wishlist.ts**

```ts
/* Imports */
import { integer, jsonb, pgTable, serial, text, unique } from 'drizzle-orm/pg-core';

import type { Wishlist } from '#shared/schemas/wishlist.schema';

import { destinations } from './destinations';
import { users } from './users';

/* Tabelle */

export const wishlist = pgTable(
  'wishlist',
  {
    id: serial().primaryKey(),
    /** Besitzer; Einträge verschwinden mit dem Benutzer. */
    userId: integer()
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    /** Verweis auf den Katalog, fehlt bei eigenen Einträgen. */
    destinationId: integer().references(() => destinations.id, { onDelete: 'set null' }),
    /** Bei Kopien aus dem Katalog und Zielen der KI (Link zur Detailseite). */
    slug: text(),
    title: text().notNull(),
    description: text().notNull(),
    country: text().notNull(),
    season: text().$type<Wishlist['season']>().notNull(),
    tags: text().array().notNull(),
    /** Startpreis in Euro. */
    price: integer().notNull(),
    /** Reisedauer in Tagen; bei einer Spanne die Mindestdauer. */
    duration: integer().notNull(),
    /** Höchstdauer in Tagen, nur bei einer Spanne. */
    durationMax: integer(),
    imageUrl: text().notNull(),
    /** Bei Kopien aus dem Katalog und Zielen der KI; selbst angelegte haben keine. */
    details: jsonb().$type<NonNullable<Wishlist['details']>>(),
  },
  // Ein Reiseziel aus dem Katalog nur einmal je Benutzer; eigene Einträge
  // (destinationId = NULL) sind davon nicht betroffen, NULL-Werte gelten in
  // Postgres nicht als gleich
  (table) => [unique().on(table.userId, table.destinationId)],
);
```

**/server/utils/db.ts**

```diff
 /* Imports */
 import { drizzle } from 'drizzle-orm/node-postgres';
+
+import { destinations } from '../db/drizzle/schemas/destinations';
+import { users } from '../db/drizzle/schemas/users';
+import { wishlist } from '../db/drizzle/schemas/wishlist';
+
+/* Konstanten */
+
+/** Alle Tabellen; damit kennt Drizzle die Tabellen auch für `db.query.<tabelle>`. */
+const schema = {
+  destinations,
+  users,
+  wishlist,
+};

 /* Funktionen */

…
   // Wenige Verbindungen reichen; Neon begrenzt sie im kostenlosen Tarif
   // casing: Spalten in der Datenbank snake_case (user_id), im Code camelCase (userId);
   // gleiche Einstellung wie in drizzle.config.ts
-  return drizzle({ connection: { connectionString, max: 3 }, casing: 'snake_case' });
+  return drizzle({ connection: { connectionString, max: 3 }, schema, casing: 'snake_case' });
 }

 /** Typ des Drizzle-Clients. */
```

</p>
</details>

## 10.2 Migration erstellen und ausführen

1. Erzeugen Sie die erste Migration:

   ```bash
   pnpm db:generate --name init
   ```

2. Lesen Sie die SQL-Datei unter `server/db/drizzle/migrations`. Finden Sie alle Regeln aus 10.1 wieder?
3. Führen Sie die Migration aus:

   ```bash
   pnpm db:migrate
   ```

**Akzeptanzkriterien**

- [ ] `docker compose exec db psql -U travel_planner -c "\dt"` zeigt `destinations`, `users` und `wishlist`.
- [ ] Ein zweiter Aufruf von `pnpm db:generate` meldet, dass es nichts zu tun gibt.
- [ ] Der Ordner `migrations` ist in Git.

**Hinweise**

- Ändern Sie eine ausgeführte Migration nicht mehr. Für jede Änderung am Schema erzeugen Sie eine neue.
- Die Lösungsbranches enthalten eigene Migrationen. Wechseln Sie später auf einen davon und fehlen Tabellen oder Spalten, gleicht `pnpm db:push` Ihre lokale Datenbank ohne Migration an.
- `pnpm db:studio` zeigt Tabellen und Daten im Browser.
- **Prisma statt Drizzle:** `pnpm exec prisma migrate dev --name init` erzeugt die Migration und führt sie aus.
- Dokumentation: [Migrationen erzeugen](https://orm.drizzle.team/docs/drizzle-kit-generate), [Migrationen ausführen](https://orm.drizzle.team/docs/drizzle-kit-migrate)

<details>
<summary>Show solution</summary>
<p>

```bash
pnpm db:generate --name init
pnpm db:migrate
docker compose exec db psql -U travel_planner -c "\dt"
```

In der SQL-Datei finden Sie zum Beispiel:

```sql
CONSTRAINT "wishlist_userId_destinationId_unique" UNIQUE("user_id","destination_id")
```

</p>
</details>

## 10.3 Reiseziele importieren

1. Erstellen Sie das Skript `server/db/drizzle/seed.ts`:
   - Es liest `server/db/seed/destinations.json` und prüft die Daten mit `destinationSchema`.
   - Es trägt jedes Reiseziel ein. Gibt es die ID schon, aktualisiert es den Eintrag.
   - Es legt das Testkonto `anna@example.com` an, falls es fehlt.
   - Am Ende schließt es die Verbindung.
2. Setzen Sie nach dem Eintragen den Zähler der IDs hinter die höchste vorhandene ID.
3. Führen Sie das Skript mit `pnpm db:seed` zweimal aus.

**Akzeptanzkriterien**

- [ ] Auch nach dem zweiten Aufruf enthält `destinations` genau zwölf Zeilen.
- [ ] `users` enthält Anna.

**Hinweise**

- Das Skript läuft außerhalb von Nuxt. Es gibt dort weder automatische Importe noch `#shared` oder `runtimeConfig`. Verwenden Sie relative Pfade und laden Sie die `.env` wie in `drizzle.config.ts`.
- Anna bekommt als `passwordHash` einen Text, der kein gültiger Hash ist. Mit diesem Konto kann sich niemand anmelden.
- Vergeben Sie IDs selbst, zählt PostgreSQL nicht mit. Ohne Schritt 2 stößt ein später angelegtes Ziel auf eine vorhandene ID.
- **Prisma statt Drizzle:** Übernehmen Sie `server/db/prisma/seed.ts` aus dem Lösungsbranch und starten Sie `pnpm prisma:seed`.
- Dokumentation: [Upsert mit Drizzle](https://orm.drizzle.team/docs/insert#on-conflict-do-update)

<details>
<summary>Show solution</summary>
<p>

**/server/db/drizzle/seed.ts**

```ts
/* Imports */
import { sql } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/node-postgres';
import { readFileSync } from 'node:fs';
import { z } from 'zod';

// Relativ statt #shared: der Seed läuft mit jiti, ohne die Aliase von Nuxt
import { destinationSchema } from '../../../shared/schemas/destination.schema';
import { destinations } from './schemas/destinations';
import { users } from './schemas/users';

/* Verbindung */

// .env des App-Ordners laden (Node.js ab 20.12); fehlt sie, gelten die Umgebungsvariablen
try {
  process.loadEnvFile('.env');
} catch {
  // keine .env vorhanden
}

// Bei Neon die direkte Verbindung, sonst dieselbe wie die App
const connectionString = process.env.NUXT_DATABASE_URL_UNPOOLED ?? process.env.NUXT_DATABASE_URL;
if (!connectionString) {
  throw new Error('NUXT_DATABASE_URL fehlt – siehe .env.example');
}

const db = drizzle({ connection: { connectionString, max: 1 }, casing: 'snake_case' });

/* Seed */

/** Prüft die Daten und schreibt sie in die Tabelle `destinations`. */
async function seedDestinations() {
  // Als Datei lesen statt importieren: JSON-Importe müsste jede tsconfig ausdrücklich einschließen
  const data: unknown = JSON.parse(
    readFileSync(new URL('../seed/destinations.json', import.meta.url), 'utf8'),
  );
  const rows = z.array(destinationSchema).parse(data);

  for (const { id, ...values } of rows) {
    // Fehlende Höchstdauer ausdrücklich leeren, sonst bliebe ein alter Wert stehen
    const row = { ...values, durationMax: values.durationMax ?? null };
    await db
      .insert(destinations)
      .values({ id, ...row })
      .onConflictDoUpdate({ target: destinations.id, set: row });
  }

  // Zähler für neue IDs hinter die höchste vorhandene ID setzen
  await db.execute(
    sql`SELECT setval(pg_get_serial_sequence('destinations', 'id'), (SELECT MAX(id) FROM destinations))`,
  );

  return rows.length;
}

// Testkonto für die Wishlist, bis es die Anmeldung gibt. Der Hash passt zu keinem Passwort
async function seedTestUser() {
  await db
    .insert(users)
    .values({
      email: 'anna@example.com',
      firstName: 'Anna',
      lastName: 'Test',
      passwordHash: 'kein-passwort',
    })
    .onConflictDoNothing({ target: users.email });
}

try {
  const count = await seedDestinations();
  console.log(`${count} Reiseziele eingespielt.`);
  await seedTestUser();
  console.log('Testkonto Anna ist vorhanden.');
} finally {
  await db.$client.end();
}
```

</p>
</details>

## 10.4 Reiseziele aus der Datenbank laden

1. Ersetzen Sie in `destination.service.ts` die JSON-Datei durch Abfragen. Namen und Rückgabewerte der drei Funktionen bleiben gleich.
2. Prüfen Sie jede Zeile mit Zod, bevor Sie sie zurückgeben.
3. Ändern Sie zum Test in Drizzle Studio den Preis von Lissabon und laden Sie den Katalog neu.

**Akzeptanzkriterien**

- [ ] Der Katalog zeigt zwölf Ziele und den geänderten Preis.
- [ ] Die Endpunkte und Seiten aus den Aufgaben 6 bis 8 sind unverändert.
- [ ] Nach `docker compose stop db` zeigt der Katalog die Fehlermeldung aus Aufgabe 8. Nach `docker compose start db` funktioniert „Erneut versuchen“.

**Hinweise**

- Die Datenbank liefert für fehlende Werte `null`, das Schema erwartet `undefined`. Lassen Sie `durationMax` in diesem Fall weg.
- `createSelectSchema` aus `drizzle-zod` erzeugt ein Schema aus der Tabelle. Für `season` und `details` geben Sie die vorhandenen Schemas an.
- PostgreSQL liefert Zeilen ohne `orderBy` in beliebiger Reihenfolge, auch bei `inArray`.
- **Prisma statt Drizzle:** `findMany`, `findUnique` und `findMany` mit `where: { id: { in: ids } }`.
- Dokumentation: [Select](https://orm.drizzle.team/docs/select), [drizzle-zod](https://www.npmjs.com/package/drizzle-zod)

<details>
<summary>Show solution</summary>
<p>

**/server/services/destination.service.ts**

```ts
/* Imports */
import { asc, eq, inArray } from 'drizzle-orm';
import { createSelectSchema } from 'drizzle-zod';

import type { Destination } from '#shared/schemas/destination.schema';

import { destinationDetailsSchema, seasonSchema } from '#shared/schemas/destination.schema';

import { destinations } from '../db/drizzle/schemas/destinations';
import { db } from '../utils/db';

/* Schemas */

/**
 * Zeile der Tabelle `destinations`, aus der Drizzle-Tabelle erzeugt.
 *
 * @remarks
 * `season` und `details` sind in der Datenbank nur Text bzw. JSON; hier werden
 * sie wie im Domänen-Schema genau geprüft.
 */
export const destinationRowSchema = createSelectSchema(destinations, {
  season: seasonSchema,
  details: destinationDetailsSchema,
});

/* Functions */

/**
 * Wandelt eine Datenbank-Zeile in ein `Destination` um.
 *
 * @param row - Zeile aus Drizzle oder Prisma (gleiche Feldnamen)
 * @returns Reiseziel ohne `null`-Werte
 */
export function toDestination(row: unknown): Destination {
  const { durationMax, ...rest } = destinationRowSchema.parse(row);
  return { ...rest, ...(durationMax !== null && { durationMax }) };
}

/**
 * Lädt alle Reiseziele.
 *
 * @returns Reiseziele, nach ID sortiert
 */
export async function getDestinations(): Promise<Destination[]> {
  const rows = await db.select().from(destinations).orderBy(asc(destinations.id));
  return rows.map(toDestination);
}

/**
 * Lädt ein Reiseziel anhand seiner URL-Kennung (Detailseite).
 *
 * @param slug - URL-Kennung, z. B. „lissabon-pt“
 * @returns Reiseziel oder `null`, wenn es keins gibt
 */
export async function getDestinationBySlug(slug: string): Promise<Destination | null> {
  const [row] = await db.select().from(destinations).where(eq(destinations.slug, slug));
  return row ? toDestination(row) : null;
}

/**
 * Lädt mehrere Reiseziele, z. B. „Ähnliche Reiseziele“ der Detailseite.
 *
 * @param ids - IDs aus `details.similarDestinationIds`
 * @returns Gefundene Reiseziele in der Reihenfolge von `ids`; unbekannte IDs fehlen
 */
export async function getDestinationsByIds(ids: number[]): Promise<Destination[]> {
  if (ids.length === 0) return [];
  const rows = await db.select().from(destinations).where(inArray(destinations.id, ids));
  const byId = new Map(rows.map((row) => [row.id, toDestination(row)]));
  return ids.flatMap((id) => byId.get(id) ?? []);
}
```

</p>
</details>

## Lösung vergleichen

Zeigt alle Änderungen dieser Aufgabe:

```bash
git diff origin/solution-9-postgresql-mit-dem-travel-planner-verbinden origin/solution-10-datenmodell-erstellen-und-reiseziele-importieren
```
