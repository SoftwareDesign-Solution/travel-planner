/**
 * Seed für Drizzle – spielt den Reiseziel-Katalog in die Datenbank ein.
 *
 * @remarks
 * Aufruf: `pnpm next:db:seed` (nach `pnpm next:db:migrate`). Die Daten kommen
 * aus `src/db/seed/destinations.json` – dieselben Reiseziele wie in der
 * Mock-API von React und Vue, ohne Benutzer und Wishlist. Sie werden vorher
 * mit `destinationSchema` geprüft.
 *
 * Der Seed lässt sich beliebig oft ausführen: Vorhandene Reiseziele werden
 * anhand der `id` aktualisiert. Die IDs bleiben dieselben wie in der Mock-API,
 * weil `details.similarDestinationIds` darauf verweist; danach wird der Zähler
 * der Tabelle auf die höchste ID gesetzt.
 *
 * Eigene Verbindung statt `client.ts`: Der Client importiert `server-only`, das
 * außerhalb von Next.js absichtlich einen Fehler auslöst.
 *
 * @workshop next
 * @exercise next/07.3 Datenmodell des Travel Planners erstellen\Reiseziele einspielen
 */

/* Imports */
import { sql } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/node-postgres';
import { readFileSync } from 'node:fs';
import { z } from 'zod';

import { destinationSchema } from '../../schemas/destination.schema';
import { destinations } from './schemas/destinations';
/** @exercise-begin next/15.1 Benutzerbezogene Navigation erstellen\Session erstellen und prüfen */
/** @solution-start */
/** @solution-end */
/** @exercise-starter
import { users } from './schemas/users';
*/
/** @exercise-end */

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
/** @exercise-begin next/15.1 Benutzerbezogene Navigation erstellen\Session erstellen und prüfen */
/** @solution-start */
/** @solution-end */
/** @exercise-starter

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
*/
/** @exercise-end */

try {
  const count = await seedDestinations();
  console.log(`${count} Reiseziele eingespielt.`);
  /** @exercise-begin next/15.1 Benutzerbezogene Navigation erstellen\Session erstellen und prüfen */
  /** @solution-start */
  /** @solution-end */
  /** @exercise-starter
  await seedTestUser();
  console.log('Testkonto Anna ist vorhanden.');
  */
  /** @exercise-end */
} finally {
  await db.$client.end();
}
