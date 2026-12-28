/**
 * Prisma-Client – Verbindung zur PostgreSQL-Datenbank (lokal per Docker oder Neon).
 *
 * @remarks
 * Gegenstück zu `server/utils/db.ts` (Drizzle). Prisma 7 verbindet sich über einen
 * Treiber-Adapter; `@prisma/adapter-pg` nutzt denselben Treiber `pg` wie
 * Drizzle und funktioniert lokal und mit Neon (`sslmode=require`). Der Client
 * wird mit `pnpm nuxt:prisma:generate` nach `./generated` erzeugt (nicht im Repo).
 *
 * Nuxt: liegt bewusst nicht in `server/utils/`, damit `db` und der Prisma-Client nicht doppelt
 * auto-importiert wird – Services importieren den Prisma-Client ausdrücklich.
 * `server-only` braucht es nicht, Code in `server/` landet nie im Browser.
 */

/* Imports */
// import 'server-only';
import { PrismaPg } from '@prisma/adapter-pg';

import { PrismaClient } from './generated/client';

/* Funktionen */

/**
 * Baut einen neuen Client auf.
 *
 * @remarks
 * Prisma verbindet sich erst bei der ersten Abfrage. Deshalb wirft die Funktion
 * nicht, wenn die Adresse fehlt: `nuxt build` läuft auch ohne Datenbank.
 *
 * @param connectionString - Postgres-Adresse aus `runtimeConfig.databaseUrl`
 * @returns Prisma-Client mit kleinem Verbindungspool
 */
function connect(connectionString: string | undefined): PrismaClient {
  // Vor dem Umbau auf die Konstante `prisma`: Fehler schon beim Aufbau
  // if (!connectionString) {
  //   throw new Error('NUXT_DATABASE_URL fehlt – siehe apps/travel-planner-nuxt/.env.example');
  // }
  // Wenige Verbindungen reichen; Neon begrenzt sie im kostenlosen Tarif
  return new PrismaClient({ adapter: new PrismaPg({ connectionString, max: 3 }) });
}

/**
 * Speicher für den Client über Hot Reloads hinweg, damit im Entwicklungsmodus
 * nicht bei jeder Änderung ein neuer Pool entsteht.
 */
const globalForPrisma = globalThis as typeof globalThis & { travelPlannerPrisma?: PrismaClient };

/**
 * Gemeinsamer Prisma-Client für `runtimeConfig.databaseUrl` (`NUXT_DATABASE_URL`).
 *
 * @remarks
 * Eine Konstante wie im Next.js-Projekt. Die Verbindung entsteht trotzdem erst bei
 * der ersten Abfrage, siehe `connect`.
 */
export const prisma: PrismaClient = (globalForPrisma.travelPlannerPrisma ??= connect(
  useRuntimeConfig().databaseUrl,
));

// Vorher als Funktion db(), Aufruf mit db().destination.findMany() …
// export function db(): PrismaClient {
//   globalForPrisma.travelPlannerPrisma ??= connect(useRuntimeConfig().databaseUrl);
//   return globalForPrisma.travelPlannerPrisma;
// }
