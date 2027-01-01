- [7. Datenmodell des Travel Planners erstellen](#7-datenmodell-des-travel-planners-erstellen)
  - [7.1 Tabellen definieren](#71-tabellen-definieren)
  - [7.2 Migration erstellen und ausführen](#72-migration-erstellen-und-ausführen)
  - [7.3 Reiseziele einspielen](#73-reiseziele-einspielen)

Bearbeitungszeit: 45 Minuten

The solution branch for the whole lab is `solution-7-datenmodell-des-travel-planners-erstellen`

# 7. Datenmodell des Travel Planners erstellen

In dieser Aufgabe legen Sie die Tabellen für Reiseziele, Benutzer und Wishlist an und füllen den Katalog mit Daten. Außerdem richten Sie ein Testkonto ein. Die Seiten lesen weiterhin die JSON-Datei, die Umstellung folgt in Aufgabe 8.

**Ausgangslage**

- PostgreSQL läuft (`docker compose ps`), der Datenbank-Client und `drizzle.config.ts` aus Aufgabe 6 sind vorhanden.
- Die Datenbank ist noch leer.
- Die Zod-Schemas `destinationSchema` und `wishlistSchema` mit den Typen `Destination` und `Wishlist` finden Sie in `src/schemas`.
- Die zwölf Reiseziele stehen in `src/db/seed/destinations.json`.
- Diese Befehle sind in der `package.json` vorbereitet:

| Befehl | Wirkung |
|---|---|
| `pnpm db:generate --name <name>` | Migration aus den Tabellen erzeugen |
| `pnpm db:migrate` | Migrationen ausführen |
| `pnpm db:seed` | `src/db/drizzle/seed.ts` starten |
| `pnpm db:studio` | Daten im Browser ansehen |

**Drizzle oder Prisma:** Die Aufgabe beschreibt den Weg mit Drizzle. Arbeiten Sie lieber mit Prisma, folgen Sie den Hinweisen „Prisma statt Drizzle“ in jeder Teilaufgabe. Verwenden Sie nur **eines** der beiden Werkzeuge für Ihre Datenbank.

## 7.1 Tabellen definieren

Erstellen Sie im Ordner `src/db/drizzle/schemas` für jede Tabelle eine Datei. Alle Spalten sind Pflicht, wenn nichts anderes angegeben ist.

1. `destinations.ts` für den Katalog:

   | Spalte | Datentyp | Besonderheit |
   |---|---|---|
   | `id` | `serial` | Primärschlüssel |
   | `slug` | `text` | eindeutig |
   | `title`, `description`, `country`, `imageUrl` | `text` | |
   | `season` | `text` | nur die vier Reisezeiten aus `Destination` erlaubt |
   | `tags` | `text` | Array |
   | `price`, `duration` | `integer` | |
   | `durationMax` | `integer` | darf fehlen |
   | `details` | `jsonb` | Typ wie in `Destination` |

2. `users.ts` für die Benutzer: `id`, `email` (eindeutig), `firstName`, `lastName` und `passwordHash`.
3. `wishlist.ts` für die Wishlist. Ein Eintrag kopiert die Daten des Reiseziels, damit Benutzer ihn ändern können. Übernehmen Sie die Spalten aus `destinations` mit diesen Unterschieden:
   - `userId` verweist auf den Benutzer. Wird der Benutzer gelöscht, verschwinden auch seine Einträge.
   - `destinationId` verweist auf das Reiseziel und darf fehlen, denn Benutzer legen später auch eigene Ziele an. Wird das Reiseziel gelöscht, bleibt der Eintrag ohne Verweis bestehen.
   - `slug` und `details` dürfen fehlen, `slug` ist nicht eindeutig.
   - Jeder Benutzer kann ein Reiseziel aus dem Katalog nur einmal merken.
4. Übergeben Sie alle drei Tabellen als `schema` an den Client in `src/db/drizzle/client.ts`.

**Akzeptanzkriterien**

- [ ] `pnpm typecheck` meldet keine Fehler.
- [ ] `season: 'Regenzeit'` führt beim Einfügen in `destinations` schon im Editor zu einem Fehler.
- [ ] Sie können erklären, warum mehrere eigene Ziele eines Benutzers trotz der Eindeutigkeit möglich sind.

**Hinweise**

- Schreiben Sie die Spaltennamen im Code in camelCase. Durch `casing: 'snake_case'` heißt `imageUrl` in der Datenbank `image_url`.
- `.$type<Destination['season']>()` gibt einer Spalte einen genaueren TypeScript-Typ. Die Datenbank prüft ihn nicht.
- Eine Regel über mehrere Spalten steht als dritter Parameter von `pgTable`: `(table) => [unique().on(…)]`.
- In `passwordHash` steht später nie das Passwort selbst. Die Anmeldung folgt ab Aufgabe 13.
- **Prisma statt Drizzle:** Beschreiben Sie die drei Tabellen als Modelle `Destination`, `User` und `Wishlist` in `src/db/prisma/schema.prisma`. Mit `@map` und `@@map` heißen Spalten und Tabellen wie oben. Führen Sie `pnpm prisma:generate` aus und erstellen Sie danach den Client `src/db/prisma/client.ts`.
- Dokumentation: [Tabellen in Drizzle](https://orm.drizzle.team/docs/sql-schema-declaration), [Spaltentypen](https://orm.drizzle.team/docs/column-types/pg), [Constraints](https://orm.drizzle.team/docs/indexes-constraints), [Prisma-Schema](https://www.prisma.io/docs/orm/prisma-schema)

<details>
<summary>Show solution</summary>
<p>

### Drizzle

**/src/db/drizzle/schemas/destinations.ts**

```ts
/* Imports */
import { integer, jsonb, pgTable, serial, text } from 'drizzle-orm/pg-core';

import type { Destination } from '@/schemas/destination.schema';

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

**/src/db/drizzle/schemas/users.ts**

```ts
/* Imports */
import { pgTable, serial, text } from 'drizzle-orm/pg-core';

/* Tabelle */

export const users = pgTable('users', {
  id: serial().primaryKey(),
  /** Anmeldename; eindeutig. */
  email: text().notNull().unique(),
  firstName: text().notNull(),
  lastName: text().notNull(),
  /** Hash des Passworts; ohne ihn ist keine Anmeldung möglich. */
  passwordHash: text().notNull(),
});
```

**/src/db/drizzle/schemas/wishlist.ts**

```ts
/* Imports */
import { integer, jsonb, pgTable, serial, text, unique } from 'drizzle-orm/pg-core';

import type { Wishlist } from '@/schemas/wishlist.schema';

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
    /** Bei Kopien aus dem Katalog. */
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
    /** Bei Kopien aus dem Katalog; selbst angelegte haben keine. */
    details: jsonb().$type<NonNullable<Wishlist['details']>>(),
  },
  // Ein Reiseziel aus dem Katalog nur einmal je Benutzer; eigene Einträge
  // (destinationId = NULL) sind davon nicht betroffen, NULL-Werte gelten in
  // Postgres nicht als gleich
  (table) => [unique().on(table.userId, table.destinationId)],
);
```

**/src/db/drizzle/client.ts** (Ausschnitt)

```ts
import { destinations } from './schemas/destinations';
import { users } from './schemas/users';
import { wishlist } from './schemas/wishlist';

/* Konstanten */

const schema = { destinations, users, wishlist };

/* Funktionen */

function connect(connectionString: string | undefined) {
  // casing: gleiche Einstellung wie in drizzle.config.ts
  return drizzle({ connection: { connectionString, max: 3 }, schema, casing: 'snake_case' });
}
```

**Warum sind mehrere eigene Ziele möglich?** Eigene Ziele haben keine `destinationId`, in der Spalte steht `NULL`. PostgreSQL behandelt zwei `NULL`-Werte nicht als gleich. Die Regel greift deshalb nur bei Zielen aus dem Katalog.

### Prisma (Alternative)

**/src/db/prisma/schema.prisma**

```prisma
generator client {
  provider = "prisma-client"
  output   = "./generated"
}

datasource db {
  provider = "postgresql"
}

/// Registrierte Benutzer. Gespeichert wird nur der Hash des Passworts.
model User {
  id                 Int                 @id @default(autoincrement())
  /// Anmeldename; eindeutig, klein geschrieben.
  email              String              @unique
  firstName          String              @map("first_name")
  lastName           String              @map("last_name")
  /// Hash des Passworts; ohne ihn ist keine Anmeldung möglich.
  passwordHash       String              @map("password_hash")
  entries            Wishlist[]

  @@map("users")
}

/// Reiseziel-Katalog; für alle nur lesbar, befüllt über den Seed.
model Destination {
  id          Int        @id @default(autoincrement())
  /// URL-Kennung, z. B. „lissabon-pt“.
  slug        String     @unique
  title       String
  description String
  country     String
  /// Beste Reisezeit: Frühling, Sommer, Herbst oder Winter.
  season      String
  tags        String[]
  /// Startpreis in Euro.
  price       Int
  /// Reisedauer in Tagen; bei einer Spanne die Mindestdauer.
  duration    Int
  /// Höchstdauer in Tagen, nur bei einer Spanne.
  durationMax Int?       @map("duration_max")
  imageUrl    String     @map("image_url")
  /// Zusatzinformationen der Detailseite (Form wie destinationDetailsSchema).
  details     Json
  entries     Wishlist[]

  @@map("destinations")
}

/// Persönliche Wishlist-Einträge: Kopie der Kartendaten plus Besitzer.
/// Einträge aus dem Katalog haben destinationId, slug und details; eigene nicht.
model Wishlist {
  id            Int          @id @default(autoincrement())
  /// Besitzer; Einträge verschwinden mit dem Benutzer.
  userId        Int          @map("user_id")
  /// Verweis auf den Katalog, fehlt bei eigenen Einträgen.
  destinationId Int?         @map("destination_id")
  slug          String?
  title         String
  description   String
  country       String
  season        String
  tags          String[]
  price         Int
  duration      Int
  durationMax   Int?         @map("duration_max")
  imageUrl      String       @map("image_url")
  details       Json?
  user          User         @relation(fields: [userId], references: [id], onDelete: Cascade)
  destination   Destination? @relation(fields: [destinationId], references: [id], onDelete: SetNull)

  // Ein Katalogziel nur einmal je Benutzer; eigene Einträge (NULL) sind nicht betroffen
  @@unique([userId, destinationId])
  @@map("wishlist")
}
```

**/src/db/prisma/client.ts**

```ts
/* Imports */
import 'server-only';
import { PrismaPg } from '@prisma/adapter-pg';

import { PrismaClient } from './generated/client';

/* Funktionen */

/** Neuer Client mit kleinem Verbindungspool. */
function connect(connectionString: string | undefined): PrismaClient {
  // Wenige Verbindungen reichen; Neon begrenzt sie im kostenlosen Tarif
  return new PrismaClient({ adapter: new PrismaPg({ connectionString, max: 3 }) });
}

// Speicher für den Client über Hot Reloads hinweg
const globalForPrisma = globalThis as typeof globalThis & { travelPlannerPrisma?: PrismaClient };

/** Gemeinsamer Prisma-Client für `DATABASE_URL`. */
export const prisma: PrismaClient = (globalForPrisma.travelPlannerPrisma ??= connect(
  process.env.DATABASE_URL,
));
```

</p>
</details>

## 7.2 Migration erstellen und ausführen

1. Erzeugen Sie eine Migration mit dem Namen `init`.
2. Öffnen Sie die SQL-Datei in `src/db/drizzle/migrations`. Suchen Sie darin die Fremdschlüssel und die Regel gegen doppelte Einträge.
3. Führen Sie die Migration aus.
4. Sehen Sie sich die leeren Tabellen mit `pnpm db:studio` an.
5. Versuchen Sie, einen Wishlist-Eintrag für einen Benutzer anzulegen, den es nicht gibt:

   ```bash
   docker compose exec db psql -U travel_planner -c "insert into wishlist (user_id, title, description, country, season, tags, price, duration, image_url) values (99, 'Test', 'Test', 'Test', 'Sommer', '{}', 1, 1, 'test')"
   ```

**Akzeptanzkriterien**

- [ ] `docker compose exec db psql -U travel_planner -c "\dt"` führt `destinations`, `users` und `wishlist` auf.
- [ ] Der Eintrag für den Benutzer 99 wird abgelehnt. Die Meldung nennt den Fremdschlüssel.
- [ ] Ein zweites `pnpm db:generate` erzeugt keine neue Migration.

**Hinweise**

- Migrationen gehören ins Repository, auch der Ordner `meta`. Daraus erkennt Drizzle, was sich seit der letzten Migration geändert hat.
- Haben Sie sich bei einer Tabelle vertan? Ändern Sie nicht die ausgeführte SQL-Datei, sondern die Tabelle in TypeScript, und erzeugen Sie eine weitere Migration.
- Arbeiten Sie mit Neon, führen Sie das SQL im SQL Editor des Neon-Dashboards aus.
- **Prisma statt Drizzle:** `pnpm exec prisma migrate dev --name init` erzeugt die Migration und führt sie aus. Ihre Tabellen sehen Sie mit `pnpm prisma:studio`.
- Dokumentation: [Migrationen erzeugen](https://orm.drizzle.team/docs/drizzle-kit-generate), [Migrationen ausführen](https://orm.drizzle.team/docs/drizzle-kit-migrate), [Prisma Migrate](https://www.prisma.io/docs/orm/prisma-migrate)

<details>
<summary>Show solution</summary>
<p>

**Terminal**

```bash
pnpm db:generate --name init
pnpm db:migrate
pnpm db:studio
```

**/src/db/drizzle/migrations/0000_init.sql** (Ausschnitt)

```sql
	CONSTRAINT "wishlist_userId_destinationId_unique" UNIQUE("user_id","destination_id")
);
--> statement-breakpoint
ALTER TABLE "wishlist" ADD CONSTRAINT "wishlist_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "wishlist" ADD CONSTRAINT "wishlist_destination_id_destinations_id_fk" FOREIGN KEY ("destination_id") REFERENCES "public"."destinations"("id") ON DELETE set null ON UPDATE no action;
```

</p>
</details>

## 7.3 Reiseziele einspielen

Erstellen Sie das Seed-Skript `src/db/drizzle/seed.ts`. Es soll sich beliebig oft ausführen lassen.

1. Bauen Sie eine eigene Verbindung auf. Der Client aus `client.ts` funktioniert hier nicht, weil `server-only` außerhalb von Next.js einen Fehler auslöst.
2. Lesen Sie `destinations.json` und prüfen Sie **alle** Reiseziele mit `destinationSchema`, bevor Sie das erste speichern.
3. Speichern Sie jedes Reiseziel mit seiner `id` aus der JSON-Datei. Gibt es die `id` schon, aktualisieren Sie den Datensatz.
4. Setzen Sie danach den Zähler für neue IDs auf die höchste vorhandene ID:

   ```sql
   SELECT setval(pg_get_serial_sequence('destinations', 'id'), (SELECT MAX(id) FROM destinations))
   ```

5. Legen Sie das Testkonto Anna mit der E-Mail-Adresse `anna@example.com` in `users` an, wenn es noch nicht vorhanden ist. Als `passwordHash` tragen Sie `kein-passwort` ein.
6. Geben Sie die Anzahl der Reiseziele aus und schließen Sie die Verbindung, auch wenn ein Fehler auftritt.

**Akzeptanzkriterien**

- [ ] `pnpm db:seed` meldet zwölf Reiseziele, und der Befehl beendet sich von selbst.
- [ ] Nach einem zweiten Aufruf enthält `destinations` weiterhin genau zwölf Datensätze und `users` genau einen.
- [ ] Lissabon hat die `id` 1 wie in der JSON-Datei.
- [ ] Ändern Sie in der JSON-Datei einen `slug` in „Lissabon“, bricht der Seed mit einer Meldung von Zod ab und speichert nichts. Machen Sie die Änderung danach rückgängig.

**Hinweise**

- Die IDs müssen gleich bleiben, weil `details.similarDestinationIds` auf sie verweist.
- Importieren Sie Module mit relativen Pfaden (`../../schemas/…`). Den Alias `@/` kennt das Skript nicht.
- `new URL('../seed/destinations.json', import.meta.url)` liefert den Pfad unabhängig davon, wo Sie das Skript starten.
- Das Testkonto brauchen Sie ab Aufgabe 10 für die Wishlist, solange es noch keine Anmeldung gibt. Anmelden kann sich damit niemand, weil `kein-passwort` kein gültiger Hash ist.
- `onConflictDoNothing` überspringt einen Datensatz, den es schon gibt.
- `onConflictDoUpdate` lässt Felder unverändert, die fehlen. Setzen Sie `durationMax` deshalb ausdrücklich auf `null`, wenn es keinen Wert gibt.
- Das Skript liest die `.env` nicht selbst. Laden Sie sie wie in `drizzle.config.ts`.
- **Prisma statt Drizzle:** Erstellen Sie `src/db/prisma/seed.ts` mit `upsert` und starten Sie es mit `pnpm prisma:seed`.
- Dokumentation: [Upsert mit Drizzle](https://orm.drizzle.team/docs/insert#on-conflict-do-update), [Seeding mit Prisma](https://www.prisma.io/docs/orm/prisma-migrate/workflows/seeding)

<details>
<summary>Show solution</summary>
<p>

### Drizzle

**/src/db/drizzle/seed.ts**

```ts
/* Imports */
import { sql } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/node-postgres';
import { readFileSync } from 'node:fs';
import { z } from 'zod';

import { destinationSchema } from '../../schemas/destination.schema';
import { destinations } from './schemas/destinations';
import { users } from './schemas/users';

/* Verbindung */

// .env des App-Ordners laden (Node.js ab 20.12); fehlt sie, gelten die Umgebungsvariablen
try {
  process.loadEnvFile('.env');
} catch {
  // keine .env vorhanden
}

const connectionString = process.env.DIRECT_URL ?? process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error('DATABASE_URL fehlt – siehe .env.example');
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

### Prisma (Alternative)

**/src/db/prisma/seed.ts**

```ts
/* Imports */
import { PrismaPg } from '@prisma/adapter-pg';
import { readFileSync } from 'node:fs';
import { z } from 'zod';

import { destinationSchema } from '../../schemas/destination.schema';
import { type Prisma, PrismaClient } from './generated/client';

/* Verbindung */

// .env des App-Ordners laden (Node.js ab 20.12); fehlt sie, gelten die Umgebungsvariablen
try {
  process.loadEnvFile('.env');
} catch {
  // keine .env vorhanden
}

const connectionString = process.env.DIRECT_URL ?? process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error('DATABASE_URL fehlt – siehe .env.example');
}

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString, max: 1 }) });

/* Seed */

/** Prüft die Daten und schreibt sie in die Tabelle `destinations`. */
async function seedDestinations() {
  // Als Datei lesen statt importieren: JSON-Importe müsste jede tsconfig ausdrücklich einschließen
  const data: unknown = JSON.parse(
    readFileSync(new URL('../seed/destinations.json', import.meta.url), 'utf8'),
  );
  const rows = z.array(destinationSchema).parse(data);

  for (const { id, ...values } of rows) {
    const row = {
      ...values,
      // Fehlende Höchstdauer ausdrücklich leeren, sonst bliebe ein alter Wert stehen
      durationMax: values.durationMax ?? null,
      // JSON-Spalte: Prisma erwartet den eigenen JSON-Typ
      details: values.details as Prisma.InputJsonValue,
    };
    await prisma.destination.upsert({ where: { id }, create: { id, ...row }, update: row });
  }

  // Zähler für neue IDs hinter die höchste vorhandene ID setzen
  await prisma.$queryRaw`SELECT setval(pg_get_serial_sequence('destinations', 'id'), (SELECT MAX(id) FROM destinations))`;

  return rows.length;
}

// Testkonto für die Wishlist, bis es die Anmeldung gibt. Der Hash passt zu keinem Passwort
async function seedTestUser() {
  await prisma.user.upsert({
    where: { email: 'anna@example.com' },
    create: {
      email: 'anna@example.com',
      firstName: 'Anna',
      lastName: 'Test',
      passwordHash: 'kein-passwort',
    },
    update: {},
  });
}

try {
  const count = await seedDestinations();
  console.log(`${count} Reiseziele eingespielt.`);
  await seedTestUser();
  console.log('Testkonto Anna ist vorhanden.');
} finally {
  await prisma.$disconnect();
}
```

</p>
</details>

## Lösung vergleichen

Zeigt alle Änderungen dieser Aufgabe:

```bash
git diff origin/solution-6-postgresql-mit-dem-travel-planner-verbinden origin/solution-7-datenmodell-des-travel-planners-erstellen
```

Der Lösungsbranch enthält Drizzle und Prisma. Wechseln Sie auf den Branch, führen Sie einmal `pnpm prisma:generate` aus. Sonst meldet `pnpm typecheck`, dass der Prisma-Client fehlt.
