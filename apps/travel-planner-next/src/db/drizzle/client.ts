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
 *
 * @workshop next
 * @exercise next/06.2 PostgreSQL mit dem Travel Planner verbinden\Drizzle konfigurieren
 */

/* Imports */
import 'server-only';
import { drizzle } from 'drizzle-orm/node-postgres';

/** @exercise-begin next/07.1 Datenmodell des Travel Planners erstellen\Tabellen definieren */
/** @solution-start */
import { destinations } from './schemas/destinations';
/** @exercise-begin next/23 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen */
/** @solution-start */
import { suggestionRequests } from './schemas/suggestion-requests';
/** @solution-end */
/** @exercise-end */
/** @exercise-begin next/17.1 Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen\Reisen speichern */
/** @solution-start */
import { trips } from './schemas/trips';
/** @solution-end */
/** @exercise-end */
import { users } from './schemas/users';
import { wishlist } from './schemas/wishlist';
/** @solution-end */
/** @exercise-end */

/** @exercise-begin next/07.1 Datenmodell des Travel Planners erstellen\Tabellen definieren */
/** @solution-start */
/* Konstanten */

/** Alle Tabellen; damit kennt Drizzle die Tabellen auch für `db.query.<tabelle>`. */
/** @exercise-begin next/17.1 Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen\Reisen speichern */
/** @solution-start */
/** @exercise-begin next/23 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen */
/** @solution-start */
const schema = { destinations, suggestionRequests, trips, users, wishlist };
/** @solution-end */
/** @exercise-starter
const schema = { destinations, trips, users, wishlist };
*/
/** @exercise-end */
/** @solution-end */
/** @exercise-starter
const schema = { destinations, users, wishlist };
*/
/** @exercise-end */

/** @solution-end */
/** @exercise-end */

/* Funktionen */

/**
 * Baut einen neuen Client auf.
 *
 * @remarks
 * Der Pool von `pg` verbindet sich erst bei der ersten Abfrage. Deshalb wirft
 * die Funktion nicht, wenn `DATABASE_URL` fehlt: `next build` läuft auch ohne
 * Datenbank (z. B. im Docker-Build). Fehlt die Adresse zur Laufzeit, versucht
 * `pg` die Standardwerte (`localhost:5432`) und meldet `ECONNREFUSED`.
 *
 * @param connectionString - Postgres-Adresse, z. B. aus `DATABASE_URL`
 * @returns Drizzle-Client mit kleinem Verbindungspool
 */
function connect(connectionString: string | undefined) {
  // Wenige Verbindungen reichen; Neon begrenzt sie im kostenlosen Tarif
  // casing: Spalten in der Datenbank snake_case (user_id), im Code camelCase (userId);
  // gleiche Einstellung wie in drizzle.config.ts
  /** @exercise-begin next/07.1 Datenmodell des Travel Planners erstellen\Tabellen definieren */
  /** @solution-start */
  return drizzle({ connection: { connectionString, max: 3 }, schema, casing: 'snake_case' });
  /** @solution-end */
  /** @exercise-starter
  return drizzle({ connection: { connectionString, max: 3 }, casing: 'snake_case' });
  */
  /** @exercise-end */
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
 * Gemeinsamer Drizzle-Client für `DATABASE_URL`.
 *
 * @remarks
 * Eine Konstante wie auf den Folien (Kapitel 09). Die Verbindung entsteht
 * trotzdem erst bei der ersten Abfrage, siehe `connect`.
 */
export const db: Database = (globalForDb.travelPlannerDb ??= connect(process.env.DATABASE_URL));
