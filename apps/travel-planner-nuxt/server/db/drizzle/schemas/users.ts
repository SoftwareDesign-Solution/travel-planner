/**
 * Drizzle-Tabelle `users` – registrierte Benutzer.
 *
 * @remarks
 * Gleiche Felder wie `users` in der Mock-API von React und Vue, nur heißt das
 * Passwort hier ehrlich `passwordHash`: Gespeichert wird nie das Passwort
 * selbst, sondern sein Hash (bcrypt bzw. argon2). Die E-Mail ist eindeutig und
 * wird klein geschrieben gespeichert (`userSchema` wandelt sie um).
 */

/* Imports */
import { pgTable, serial, text } from 'drizzle-orm/pg-core';

/* Tabelle */

export const users = pgTable('users', {
  id: serial().primaryKey(),
  /** Anmeldename; eindeutig. */
  email: text().notNull().unique(),
  firstName: text().notNull(),
  lastName: text().notNull(),
  /** Hash des Passworts; ohne ihn ist keine Anmeldung möglich. */
  passwordHash: text().notNull(),
});
