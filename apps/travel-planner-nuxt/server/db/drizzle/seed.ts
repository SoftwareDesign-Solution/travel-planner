/**
 * Seed für Drizzle – spielt den Reiseziel-Katalog in die Datenbank ein.
 *
 * @remarks
 * Aufruf: `pnpm nuxt:db:seed` (nach `pnpm next:db:migrate` – die Migrationen
 * führt travel-planner-next aus). Die Daten kommen aus
 * `server/db/seed/destinations.json` – dieselben Reiseziele wie in der
 * Mock-API von React und Vue, ohne Benutzer und Wishlist. Sie werden vorher
 * mit `destinationSchema` geprüft.
 *
 * Der Seed lässt sich beliebig oft ausführen: Vorhandene Reiseziele werden
 * anhand der `id` aktualisiert. Die IDs bleiben dieselben wie in der Mock-API,
 * weil `details.similarDestinationIds` darauf verweist; danach wird der Zähler
 * der Tabelle auf die höchste ID gesetzt.
 *
 * Eigene Verbindung statt `server/utils/db.ts`: Der Seed läuft außerhalb von
 * Nuxt, dort gibt es kein `useRuntimeConfig`.
 *
 * Kopie aus travel-planner-next; beide Apps nutzen dieselbe Datenbank, der
 * Seed lässt sich also aus beiden Apps ausführen.
 */

import { sql } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/node-postgres';
/* Imports */
import { readFileSync } from 'node:fs';
import { z } from 'zod';

// Relativ statt #shared: der Seed läuft mit jiti, ohne die Aliase von Nuxt
import { destinationSchema } from '../../../shared/schemas/destination.schema';
import { destinations } from './schemas/destinations';

/* Verbindung */

// .env des App-Ordners laden (Node.js ab 20.12); fehlt sie, gelten die Umgebungsvariablen
try {
  process.loadEnvFile('.env');
} catch {
  // keine .env vorhanden
}

// Gleiche Variable wie runtimeConfig.databaseUrl in nuxt.config.ts
const connectionString = process.env.NUXT_DATABASE_URL;
if (!connectionString) {
  throw new Error('NUXT_DATABASE_URL fehlt – siehe apps/travel-planner-nuxt/.env.example');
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

try {
  const count = await seedDestinations();
  console.log(`${count} Reiseziele eingespielt.`);
} finally {
  await db.$client.end();
}
