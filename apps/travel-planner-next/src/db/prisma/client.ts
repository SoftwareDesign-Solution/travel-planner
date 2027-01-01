/**
 * Prisma-Client – Verbindung zur PostgreSQL-Datenbank (lokal per Docker oder Neon).
 *
 * @remarks
 * Gegenstück zu `src/db/drizzle/client.ts`. Prisma 7 verbindet sich über einen
 * Treiber-Adapter; `@prisma/adapter-pg` nutzt denselben Treiber `pg` wie
 * Drizzle und funktioniert lokal und mit Neon (`sslmode=require`). Der Client
 * wird mit `pnpm prisma:generate` nach `./generated` erzeugt (nicht im Repo).
 *
 * `server-only` verhindert, dass die Datei in Client-Code landet.
 *
 * @workshop next
 * @exercise next/07.1 Datenmodell des Travel Planners erstellen\Tabellen definieren
 */

/* Imports */
import 'server-only';
import { PrismaPg } from '@prisma/adapter-pg';

import { PrismaClient } from './generated/client';

/* Funktionen */

/**
 * Baut einen neuen Client auf.
 *
 * @remarks
 * Prisma verbindet sich erst bei der ersten Abfrage. Deshalb wirft die Funktion
 * nicht, wenn `DATABASE_URL` fehlt: `next build` läuft auch ohne Datenbank.
 *
 * @param connectionString - Postgres-Adresse, z. B. aus `DATABASE_URL`
 * @returns Prisma-Client mit kleinem Verbindungspool
 */
function connect(connectionString: string | undefined): PrismaClient {
  /** @workshop-begin reference */
  // Vor dem Umbau auf die Konstante `prisma`: Fehler schon beim Aufbau
  // if (!connectionString) {
  //   throw new Error('DATABASE_URL fehlt – siehe apps/travel-planner-next/.env.example');
  // }
  /** @workshop-end */
  // Wenige Verbindungen reichen; Neon begrenzt sie im kostenlosen Tarif
  return new PrismaClient({ adapter: new PrismaPg({ connectionString, max: 3 }) });
}

/**
 * Speicher für den Client über Hot Reloads hinweg, damit im Entwicklungsmodus
 * nicht bei jeder Änderung ein neuer Pool entsteht.
 */
const globalForPrisma = globalThis as typeof globalThis & { travelPlannerPrisma?: PrismaClient };

/**
 * Gemeinsamer Prisma-Client für `DATABASE_URL`.
 *
 * @remarks
 * Eine Konstante wie auf den Folien (Kapitel 09). Die Verbindung entsteht
 * trotzdem erst bei der ersten Abfrage, siehe `connect`.
 */
export const prisma: PrismaClient = (globalForPrisma.travelPlannerPrisma ??= connect(
  process.env.DATABASE_URL,
));

// Vorher als Funktion db(), Aufruf mit db().destination.findMany() …
// export function db(): PrismaClient {
//   globalForPrisma.travelPlannerPrisma ??= connect(process.env.DATABASE_URL);
//   return globalForPrisma.travelPlannerPrisma;
// }
