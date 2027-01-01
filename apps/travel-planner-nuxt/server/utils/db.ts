/**
 * Drizzle-Client – Verbindung zur PostgreSQL-Datenbank.
 *
 * @remarks
 * Nutzt den Postgres-Treiber `pg`, lokal mit Docker genauso wie mit Neon. Die Adresse
 * kommt aus der privaten `runtimeConfig` (`NUXT_DATABASE_URL`). Code in `server/` landet
 * nie im Browser.
 *
 * @workshop nuxt
 * @exercise nuxt/09.2 PostgreSQL mit dem Travel Planner verbinden\Verbindung herstellen
 */

/* Imports */
import { drizzle } from 'drizzle-orm/node-postgres';

/** @exercise-begin nuxt/10.1 Datenmodell erstellen und Reiseziele importieren\Tabellen definieren */
/** @solution-start */
import { destinations } from '../db/drizzle/schemas/destinations';
/** @exercise-begin nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen */
/** @solution-start */
import { suggestionRequests } from '../db/drizzle/schemas/suggestion-requests';
/** @solution-end */
/** @exercise-end */
/** @exercise-begin nuxt/17.2 Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen\Reisen speichern */
/** @solution-start */
import { trips } from '../db/drizzle/schemas/trips';
/** @solution-end */
/** @exercise-end */
import { users } from '../db/drizzle/schemas/users';
import { wishlist } from '../db/drizzle/schemas/wishlist';

/* Konstanten */

/** Alle Tabellen; damit kennt Drizzle die Tabellen auch für `db.query.<tabelle>`. */
const schema = {
  destinations,
  /** @exercise-begin nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen */
  /** @solution-start */
  suggestionRequests,
  /** @solution-end */
  /** @exercise-end */
  /** @exercise-begin nuxt/17.2 Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen\Reisen speichern */
  /** @solution-start */
  trips,
  /** @solution-end */
  /** @exercise-end */
  users,
  wishlist,
};
/** @solution-end */
/** @exercise-end */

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
  // Wenige Verbindungen reichen; Neon begrenzt sie im kostenlosen Tarif
  // casing: Spalten in der Datenbank snake_case (user_id), im Code camelCase (userId);
  // gleiche Einstellung wie in drizzle.config.ts
  /** @exercise-begin nuxt/10.1 Datenmodell erstellen und Reiseziele importieren\Tabellen definieren */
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
 * Im Entwicklungsmodus lädt Nitro den Server-Code bei jeder Änderung neu. Ohne diesen
 * Speicher entstünde jedes Mal ein neuer Pool, bis die Datenbank keine
 * Verbindungen mehr annimmt.
 */
const globalForDb = globalThis as typeof globalThis & { travelPlannerDb?: Database };

/**
 * Gemeinsamer Drizzle-Client für `runtimeConfig.databaseUrl` (`NUXT_DATABASE_URL`).
 *
 * @remarks
 * Die Verbindung entsteht erst bei der ersten Abfrage, siehe `connect`. `useRuntimeConfig()` ohne `event`: Der Client
 * gehört zu keiner einzelnen Anfrage, die `NUXT_`-Variablen übernimmt Nitro trotzdem
 * zur Laufzeit.
 */
export const db: Database = (globalForDb.travelPlannerDb ??= connect(
  useRuntimeConfig().databaseUrl,
));

