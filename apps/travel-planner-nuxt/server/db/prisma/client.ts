/**
 * Prisma-Client – Verbindung zur PostgreSQL-Datenbank (lokal per Docker oder Neon).
 *
 * @remarks
 * Gegenstück zu `server/utils/db.ts` (Drizzle). Prisma 7 verbindet sich über einen
 * Treiber-Adapter; `@prisma/adapter-pg` nutzt denselben Treiber `pg` wie
 * Drizzle und funktioniert lokal und mit Neon (`sslmode=require`). Der Client
 * wird mit `pnpm nuxt:prisma:generate` nach `./generated` erzeugt (nicht im Repo).
 *
 * Nuxt: liegt bewusst nicht in `server/utils/`, damit `db()` nicht doppelt
 * auto-importiert wird – Services importieren den Prisma-Client ausdrücklich.
 * `server-only` braucht es nicht, Code in `server/` landet nie im Browser.
 */

/* Imports */
// import 'server-only';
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
    throw new Error('NUXT_DATABASE_URL fehlt – siehe apps/travel-planner-nuxt/.env.example');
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
 * Aufruf, `nuxt build` läuft also auch ohne Datenbank.
 *
 * @returns Prisma-Client für `runtimeConfig.databaseUrl` (`NUXT_DATABASE_URL`)
 */
export function db(): PrismaClient {
  globalForPrisma.travelPlannerPrisma ??= connect(useRuntimeConfig().databaseUrl);
  return globalForPrisma.travelPlannerPrisma;
}
