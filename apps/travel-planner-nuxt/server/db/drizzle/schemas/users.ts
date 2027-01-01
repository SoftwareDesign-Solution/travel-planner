/**
 * Drizzle-Tabelle `users` – registrierte Benutzer.
 *
 * @remarks
 * Gespeichert wird nie das Passwort selbst, sondern sein Hash. Die E-Mail ist eindeutig
 * und wird klein geschrieben gespeichert.
 *
 * @workshop nuxt
 * @exercise nuxt/10.1 Datenmodell erstellen und Reiseziele importieren\Tabellen definieren
 */

/** @exercise-begin nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen */
/** @solution-start */
/* Imports */
import { sql } from 'drizzle-orm';
import { check, date, pgTable, serial, text } from 'drizzle-orm/pg-core';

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
    /** Erster Tag des Reisezeitraums; leer, solange keiner festgelegt ist. */
    travelStartDate: date({ mode: 'string' }),
    /** Letzter Tag des Reisezeitraums; nur zusammen mit dem Startdatum gesetzt. */
    travelEndDate: date({ mode: 'string' }),
  },
  (table) => [
    // „beide leer oder beide gesetzt“ eigens prüfen: Ein Vergleich mit NULL ergibt in SQL
    // „unbekannt“, und eine Check-Regel lässt „unbekannt“ durch
    check(
      'users_travel_period_check',
      sql`(${table.travelStartDate} is null and ${table.travelEndDate} is null) or (${table.travelStartDate} is not null and ${table.travelEndDate} is not null and ${table.travelEndDate} > ${table.travelStartDate})`,
    ),
  ],
);
/** @solution-end */
/** @exercise-starter
// Imports
import { pgTable, serial, text } from 'drizzle-orm/pg-core';

// Tabelle

export const users = pgTable('users', {
  id: serial().primaryKey(),
  // Anmeldename; eindeutig
  email: text().notNull().unique(),
  firstName: text().notNull(),
  lastName: text().notNull(),
  // Hash des Passworts; ohne ihn ist keine Anmeldung möglich
  passwordHash: text().notNull(),
});
*/
/** @exercise-end */
