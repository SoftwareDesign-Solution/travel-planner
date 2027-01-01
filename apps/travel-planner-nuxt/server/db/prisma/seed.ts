/**
 * Seed für Prisma – spielt den Reiseziel-Katalog in die Datenbank ein.
 *
 * @remarks
 * Gegenstück zu `server/db/drizzle/seed.ts`, mit denselben Daten aus
 * `server/db/seed/destinations.json`. Aufruf: `pnpm nuxt:prisma:seed` bzw.
 * automatisch über `prisma migrate reset` (siehe `prisma.config.ts`).
 *
 * Lässt sich beliebig oft ausführen (`upsert` anhand der `id`). Die IDs bleiben
 * dieselben wie in der Mock-API, weil `details.similarDestinationIds` darauf
 * verweist; danach wird der Zähler der Tabelle auf die höchste ID gesetzt.
 *
 * Eigene Verbindung statt `client.ts`: Der Seed läuft außerhalb von Nuxt,
 * dort gibt es kein `useRuntimeConfig`.
 *
 * @workshop nuxt
 * @exercise nuxt/10.3 Datenmodell erstellen und Reiseziele importieren\Reiseziele importieren
 */

/* Imports */
import { PrismaPg } from '@prisma/adapter-pg';
import { readFileSync } from 'node:fs';
import { z } from 'zod';

// Relativ statt #shared: der Seed läuft mit jiti, ohne die Aliase von Nuxt
import { destinationSchema } from '../../../shared/schemas/destination.schema';
import { type Prisma, PrismaClient } from './generated/client';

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
  throw new Error('NUXT_DATABASE_URL fehlt – siehe .env.example');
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
