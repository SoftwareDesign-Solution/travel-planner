/**
 * Seed für Prisma – spielt den Reiseziel-Katalog in die Datenbank ein.
 *
 * @remarks
 * Gegenstück zu `src/db/drizzle/seed.ts`, mit denselben Daten aus
 * `src/db/seed/destinations.json`. Aufruf: `pnpm next:prisma:seed` bzw.
 * automatisch über `prisma migrate reset` (siehe `prisma.config.ts`).
 *
 * Lässt sich beliebig oft ausführen (`upsert` anhand der `id`). Die IDs bleiben
 * dieselben wie in der Mock-API, weil `details.similarDestinationIds` darauf
 * verweist; danach wird der Zähler der Tabelle auf die höchste ID gesetzt.
 *
 * Eigene Verbindung statt `client.ts`: Der Client importiert `server-only`, das
 * außerhalb von Next.js absichtlich einen Fehler auslöst.
 */

/* Imports */
import { readFileSync } from 'node:fs';

import { PrismaPg } from '@prisma/adapter-pg';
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
  throw new Error('DATABASE_URL fehlt – siehe apps/travel-planner-next/.env.example');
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

try {
  const count = await seedDestinations();
  console.log(`${count} Reiseziele eingespielt.`);
} finally {
  await prisma.$disconnect();
}
