/**
 * Drizzle-Tabelle `suggestion_requests` – Anfragen an das Sprachmodell (KI-Vorschläge).
 *
 * @remarks
 * Grundlage für das Tageslimit: Jede Anfrage an den Provider `llm` ist eine Zeile.
 * Die Vorschläge selbst werden nicht gespeichert, auch nicht der Wunsch des
 * Benutzers. Einträge verschwinden mit dem Benutzer (`cascade`).
 *
 * Der Zeitpunkt trägt eine Zeitzone (`timestamptz`), weil das Limit am deutschen
 * Kalendertag hängt, der Datenbankserver aber meist in UTC läuft.
 *
 * @workshop nuxt
 * @exercise nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen
 */

/* Imports */
import { index, integer, pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core';

import type { SuggestMode, SuggestProvider } from '#shared/schemas/suggestion.schema';

import { users } from './users';

/* Tabelle */

export const suggestionRequests = pgTable(
  'suggestion_requests',
  {
    id: serial().primaryKey(),
    /** Wer angefragt hat. */
    userId: integer()
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    provider: text().$type<SuggestProvider>().notNull(),
    /** Datenquelle, z. B. `hybrid`. */
    mode: text().$type<SuggestMode>().notNull(),
    /** Dauer in Millisekunden; leer, solange die Anfrage läuft oder wenn sie abgebrochen wurde. */
    durationMs: integer(),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  // Gezählt wird je Benutzer ab Tagesbeginn: beide Spalten in einem Index
  (table) => [
    index('suggestion_requests_user_id_created_at_idx').on(table.userId, table.createdAt),
  ],
);
