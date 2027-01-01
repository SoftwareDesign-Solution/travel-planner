/**
 * Drizzle-Tabelle `users` – registrierte Benutzer.
 *
 * @remarks
 * Gleiche Felder wie `users` in der Mock-API von React und Vue, nur heißt das
 * Passwort hier ehrlich `passwordHash`: Gespeichert wird nie das Passwort
 * selbst, sondern sein Hash (bcrypt bzw. argon2). Die E-Mail ist eindeutig und
 * wird klein geschrieben gespeichert (`userSchema` wandelt sie um).
 *
 * Ab Phase 11a gehört zum Benutzer ein optionaler Reisezeitraum, zu dem die
 * KI-Vorschläge passen sollen. Er ist unabhängig von den geplanten Reisen in
 * `trips`: Dort steht der Zeitraum je Ziel, hier der gewünschte Zeitraum für die
 * nächste Reise. Die Check-Regel lässt nur beide Daten oder keins zu; das Ende
 * liegt nach dem Start. Datumswerte kommen als Text (`2026-12-21`, `mode: 'string'`).
 *
 * @workshop next
 * @exercise next/07.1 Datenmodell des Travel Planners erstellen\Tabellen definieren
 */

/* Imports */
/** @exercise-begin next/23 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen */
/** @solution-start */
import { sql } from 'drizzle-orm';
import { check, date, pgTable, serial, text } from 'drizzle-orm/pg-core';
/** @solution-end */
/** @exercise-starter
import { pgTable, serial, text } from 'drizzle-orm/pg-core';
*/
/** @exercise-end */

/* Tabelle */

export const users = pgTable(
  'users',
  {
    id: serial().primaryKey(),
    /** Anmeldename; eindeutig. */
    email: text().notNull().unique(),
    firstName: text().notNull(),
    lastName: text().notNull(),
    /** Hash des Passworts; ohne ihn ist keine Anmeldung möglich. */
    passwordHash: text().notNull(),
    /** @exercise-begin next/23 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen */
    /** @solution-start */
    /** Erster Tag des Reisezeitraums; leer, solange keiner festgelegt ist. */
    travelStartDate: date({ mode: 'string' }),
    /** Letzter Tag des Reisezeitraums; nur zusammen mit dem Startdatum gesetzt. */
    travelEndDate: date({ mode: 'string' }),
    /** @solution-end */
    /** @exercise-end */
  },
  /** @exercise-begin next/23 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen */
  /** @solution-start */
  (table) => [
    // „beide leer oder beide gesetzt“ eigens prüfen: Ein Vergleich mit NULL ergibt in SQL
    // „unbekannt“, und eine Check-Regel lässt „unbekannt“ durch
    check(
      'users_travel_period_check',
      sql`(${table.travelStartDate} is null and ${table.travelEndDate} is null) or (${table.travelStartDate} is not null and ${table.travelEndDate} is not null and ${table.travelEndDate} > ${table.travelStartDate})`,
    ),
  ],
  /** @solution-end */
  /** @exercise-end */
);
