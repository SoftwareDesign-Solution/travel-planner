/**
 * Prisma-Client – Verbindung zur PostgreSQL-Datenbank (lokal per Docker oder Neon).
 *
 * @remarks
 * Gegenstück zu `src/db/drizzle/client.ts`. Prisma 7 verbindet sich über einen
 * Treiber-Adapter; `@prisma/adapter-pg` nutzt denselben Treiber `pg` wie
 * Drizzle und funktioniert lokal und mit Neon (`sslmode=require`). Der Client
 * wird mit `pnpm next:prisma:generate` nach `./generated` erzeugt (nicht im Repo).
 *
 * `server-only` verhindert, dass die Datei in Client-Code landet.
 */

/* Imports */
import 'server-only';
import { PrismaPg } from '@prisma/adapter-pg';

import { PrismaClient } from './generated/client';

/* Funktionen */

/**
 * Baut eine neue Verbindung auf.
 *
 * @param connectionString - Postgres-Adresse, z. B. aus `DATABASE_URL`
 * @returns Prisma-Client mit kleinem Verbindungspool
 */
export function connect(connectionString: string | undefined): PrismaClient {
  if (!connectionString) {
    throw new Error('DATABASE_URL fehlt – siehe apps/travel-planner-next/.env.example');
  }
  // Wenige Verbindungen reichen; Neon begrenzt sie im kostenlosen Tarif
  return new PrismaClient({ adapter: new PrismaPg({ connectionString, max: 3 }) });
}

/**
 * Speicher für den Client über Hot Reloads hinweg, damit im Entwicklungsmodus
 * nicht bei jeder Änderung ein neuer Pool entsteht.
 */
const globalForPrisma = globalThis as typeof globalThis & { travelPlannerPrisma?: PrismaClient };

/**
 * Liefert den gemeinsamen Prisma-Client.
 *
 * @remarks
 * Eine Funktion statt einer Konstante: Die Verbindung entsteht erst beim ersten
 * Aufruf, `next build` läuft also auch ohne `DATABASE_URL`.
 *
 * @returns Prisma-Client für `DATABASE_URL`
 */
export function db(): PrismaClient {
  globalForPrisma.travelPlannerPrisma ??= connect(process.env.DATABASE_URL);
  return globalForPrisma.travelPlannerPrisma;
}
