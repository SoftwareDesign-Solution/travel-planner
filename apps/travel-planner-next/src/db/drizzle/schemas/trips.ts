/**
 * Drizzle-Tabelle `trips` – geplante Reisen zu Zielen aus der Wishlist.
 *
 * @remarks
 * Normalisiert (anders als die Mock-API von React und Vue): Gespeichert werden
 * nur Besitzer, Wishlist-Eintrag, Zeitraum und Notizen. Die Kartendaten holt der
 * Service per Join aus `wishlist`. Dasselbe Ziel kann mehrmals geplant werden,
 * daher kein Unique-Index auf `wishlistId`.
 *
 * Fremdschlüssel:
 * - `userId` mit `cascade`: Reisen verschwinden mit dem Benutzer.
 * - `wishlistId` mit `no action` statt `restrict`: Ein Wishlist-Eintrag mit
 *   Reisen lässt sich nicht löschen. `restrict` würde sofort prüfen und könnte
 *   das kaskadierende Löschen eines Benutzers (Reisen und Wishlist zugleich)
 *   scheitern lassen; `no action` prüft erst am Ende der Anweisung.
 *
 * Die Check-Regel sichert den Zeitraum auch in der Datenbank ab; „Startdatum in
 * der Vergangenheit“ prüft nur das Formular, sonst ließen sich laufende Reisen
 * nicht mehr speichern. Datumswerte kommen als Text (`2027-04-12`, `mode: 'string'`).
 *
 * @workshop next
 * @exercise next/17.1 Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen\Reisen speichern
 */

/* Imports */
import { sql } from 'drizzle-orm';
import { check, date, index, integer, pgTable, serial, text } from 'drizzle-orm/pg-core';

import { users } from './users';
import { wishlist } from './wishlist';

/* Tabelle */

export const trips = pgTable(
  'trips',
  {
    id: serial().primaryKey(),
    /** Besitzer; Reisen verschwinden mit dem Benutzer. */
    userId: integer()
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    /** Ziel aus der Wishlist; solange Reisen darauf verweisen, bleibt es bestehen. */
    wishlistId: integer()
      .notNull()
      .references(() => wishlist.id, { onDelete: 'no action' }),
    /** Erster Reisetag. */
    startDate: date({ mode: 'string' }).notNull(),
    /** Letzter Reisetag (Abreise), liegt nach dem Startdatum. */
    endDate: date({ mode: 'string' }).notNull(),
    /** Unterkunft, Anreise, Ideen vor Ort … */
    notes: text(),
  },
  (table) => [
    check('trips_date_range_check', sql`${table.endDate} > ${table.startDate}`),
    // Abfragen laufen immer je Benutzer bzw. je Wishlist-Eintrag
    index('trips_user_id_idx').on(table.userId),
    index('trips_wishlist_id_idx').on(table.wishlistId),
  ],
);
