/**
 * Drizzle-Client – Verbindung zur PostgreSQL-Datenbank (lokal per Docker oder Neon).
 *
 * @remarks
 * Nutzt den normalen Postgres-Treiber `pg` (TCP). Der funktioniert für beide
 * Varianten: lokal und bei Neon (mit `sslmode=require` in der `DATABASE_URL`).
 * Den HTTP-Treiber von Neon (`@neondatabase/serverless`) braucht es nur für
 * Edge-Runtimes; die Server-Routen laufen in Node.js.
 *
 * Nuxt: Dateien in `server/utils/` importiert Nitro automatisch in allen
 * Server-Routen; die Services importieren `db` trotzdem ausdrücklich, damit
 * sichtbar bleibt, woher er kommt. `server-only` braucht es nicht – Code in
 * `server/` landet nie im Browser. Die Adresse kommt aus `runtimeConfig`
 * (`NUXT_DATABASE_URL`, dieselbe Datenbank wie travel-planner-next).
 *
 * Kopie von `src/db/drizzle/client.ts` aus travel-planner-next.
 */

/* Imports */
// import 'server-only';
import { drizzle } from 'drizzle-orm/node-postgres';

import { destinations } from '../db/drizzle/schemas/destinations';
import { suggestionRequests } from '../db/drizzle/schemas/suggestion-requests';
import { trips } from '../db/drizzle/schemas/trips';
import { users } from '../db/drizzle/schemas/users';
import { wishlist } from '../db/drizzle/schemas/wishlist';

/* Konstanten */

/** Alle Tabellen; damit kennt Drizzle die Tabellen auch für `db.query.<tabelle>`. */
// Vor Phase 11: ohne Reisen
// const schema = { destinations, users, wishlist };
// Vor Phase 11a: ohne Anfragen der KI-Vorschläge
// const schema = { destinations, trips, users, wishlist };
const schema = { destinations, suggestionRequests, trips, users, wishlist };

/* Funktionen */

/**
 * Baut eine neue Verbindung auf.
 *
 * @remarks
 * Nicht exportiert: Alles Exportierte aus `server/utils/` wird global
 * auto-importiert, ein allgemeiner Name wie `connect` würde dort stören.
 *
 * @param connectionString - Postgres-Adresse aus `runtimeConfig.databaseUrl`
 * @returns Drizzle-Client mit kleinem Verbindungspool
 */
function connect(connectionString: string | undefined) {
  // Kein Fehler, wenn die Adresse fehlt: Der Pool von `pg` verbindet sich erst bei der
  // ersten Abfrage, `nuxt build` läuft also auch ohne Datenbank. Fehlt die Adresse zur
  // Laufzeit, versucht `pg` die Standardwerte (`localhost:5432`) und meldet `ECONNREFUSED`.
  // Vor dem Umbau auf die Konstante `db`:
  // if (!connectionString) {
  //   throw new Error('NUXT_DATABASE_URL fehlt – siehe apps/travel-planner-nuxt/.env.example');
  // }
  // Wenige Verbindungen reichen; Neon begrenzt sie im kostenlosen Tarif
  // casing: Spalten in der Datenbank snake_case (user_id), im Code camelCase (userId);
  // gleiche Einstellung wie in drizzle.config.ts
  return drizzle({ connection: { connectionString, max: 3 }, schema, casing: 'snake_case' });
}

/** Typ des Drizzle-Clients. */
export type Database = ReturnType<typeof connect>;

/**
 * Speicher für den Client über Hot Reloads hinweg.
 *
 * @remarks
 * Im Entwicklungsmodus lädt Nitro den Server-Code bei jeder Änderung neu. Ohne diesen
 * Speicher entstünde jedes Mal ein neuer Pool, bis die Datenbank keine
 * Verbindungen mehr annimmt.
 */
const globalForDb = globalThis as typeof globalThis & { travelPlannerDb?: Database };

/**
 * Gemeinsamer Drizzle-Client für `runtimeConfig.databaseUrl` (`NUXT_DATABASE_URL`).
 *
 * @remarks
 * Eine Konstante wie im Next.js-Projekt. Die Verbindung entsteht trotzdem erst bei
 * der ersten Abfrage, siehe `connect`. `useRuntimeConfig()` ohne `event`: Der Client
 * gehört zu keiner einzelnen Anfrage, die `NUXT_`-Variablen übernimmt Nitro trotzdem
 * zur Laufzeit.
 */
export const db: Database = (globalForDb.travelPlannerDb ??= connect(
  useRuntimeConfig().databaseUrl,
));

// Vorher als Funktion, Aufruf mit db().select() …
// export function db(): Database {
//   globalForDb.travelPlannerDb ??= connect(useRuntimeConfig().databaseUrl);
//   return globalForDb.travelPlannerDb;
// }
