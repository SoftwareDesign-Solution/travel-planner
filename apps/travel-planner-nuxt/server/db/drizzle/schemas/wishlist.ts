/**
 * Drizzle-Tabelle `wishlist` – persönliche Wishlist-Einträge.
 *
 * @remarks
 * Gleiche Felder wie `wishlist` in der Mock-API von React und Vue: Kopie der
 * Kartendaten eines Reiseziels plus `userId`. Einträge aus dem Katalog haben
 * `destinationId`, `slug` und `details`; eigene Einträge („Ziel hinzufügen“)
 * nicht. Bearbeiten ändert nur die Kopie, der Katalog bleibt unberührt.
 *
 * @workshop nuxt
 * @exercise nuxt/10.1 Datenmodell erstellen und Reiseziele importieren\Tabellen definieren
 */

/* Imports */
import { integer, jsonb, pgTable, serial, text, unique } from 'drizzle-orm/pg-core';

import type { Wishlist } from '#shared/schemas/wishlist.schema';

import { destinations } from './destinations';
import { users } from './users';

/* Tabelle */

export const wishlist = pgTable(
  'wishlist',
  {
    id: serial().primaryKey(),
    /** Besitzer; Einträge verschwinden mit dem Benutzer. */
    userId: integer()
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    /** Verweis auf den Katalog, fehlt bei eigenen Einträgen. */
    destinationId: integer().references(() => destinations.id, { onDelete: 'set null' }),
    /** Bei Kopien aus dem Katalog und Zielen der KI (Link zur Detailseite). */
    slug: text(),
    title: text().notNull(),
    description: text().notNull(),
    country: text().notNull(),
    season: text().$type<Wishlist['season']>().notNull(),
    tags: text().array().notNull(),
    /** Startpreis in Euro. */
    price: integer().notNull(),
    /** Reisedauer in Tagen; bei einer Spanne die Mindestdauer. */
    duration: integer().notNull(),
    /** Höchstdauer in Tagen, nur bei einer Spanne. */
    durationMax: integer(),
    imageUrl: text().notNull(),
    /** Bei Kopien aus dem Katalog und Zielen der KI; selbst angelegte haben keine. */
    details: jsonb().$type<NonNullable<Wishlist['details']>>(),
  },
  // Ein Reiseziel aus dem Katalog nur einmal je Benutzer; eigene Einträge
  // (destinationId = NULL) sind davon nicht betroffen, NULL-Werte gelten in
  // Postgres nicht als gleich
  (table) => [unique().on(table.userId, table.destinationId)],
);
