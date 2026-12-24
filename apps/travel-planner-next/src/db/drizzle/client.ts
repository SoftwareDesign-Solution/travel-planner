/**
 * Drizzle-Client – Verbindung zur PostgreSQL-Datenbank (lokal per Docker oder Neon).
 *
 * @remarks
 * Nutzt den normalen Postgres-Treiber `pg` (TCP). Der funktioniert für beide
 * Varianten: lokal und bei Neon (mit `sslmode=require` in der `DATABASE_URL`).
 * Den HTTP-Treiber von Neon (`@neondatabase/serverless`) braucht es nur für
 * Edge-Runtimes; die Server Components und Server Actions laufen in Node.js.
 *
 * `server-only` verhindert, dass die Datei versehentlich in Client-Code landet
 * – der Build bricht dann mit einer Fehlermeldung ab, statt Zugangsdaten an den
 * Browser zu schicken.
 */

/* Imports */
import 'server-only';
import { drizzle } from 'drizzle-orm/node-postgres';

import { destinations } from './schemas/destinations';
import { suggestionRequests } from './schemas/suggestion-requests';
import { trips } from './schemas/trips';
import { users } from './schemas/users';
import { wishlist } from './schemas/wishlist';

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
 * @param connectionString - Postgres-Adresse, z. B. aus `DATABASE_URL`
 * @returns Drizzle-Client mit kleinem Verbindungspool
 */
export function connect(connectionString: string | undefined) {
  if (!connectionString) {
    throw new Error('DATABASE_URL fehlt – siehe apps/travel-planner-next/.env.example');
  }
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
 * Im Entwicklungsmodus lädt Next.js Module bei jeder Änderung neu. Ohne diesen
 * Speicher entstünde jedes Mal ein neuer Pool, bis die Datenbank keine
 * Verbindungen mehr annimmt.
 */
const globalForDb = globalThis as typeof globalThis & { travelPlannerDb?: Database };

/**
 * Liefert den gemeinsamen Drizzle-Client.
 *
 * @remarks
 * Eine Funktion statt einer Konstante: Die Verbindung entsteht erst beim ersten
 * Aufruf. So bricht `next build` nicht ab, wenn beim Bauen noch keine
 * `DATABASE_URL` gesetzt ist.
 *
 * @returns Drizzle-Client für `DATABASE_URL`
 */
export function db(): Database {
  globalForDb.travelPlannerDb ??= connect(process.env.DATABASE_URL);
  return globalForDb.travelPlannerDb;
}
