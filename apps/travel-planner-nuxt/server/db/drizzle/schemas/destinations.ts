/**
 * Drizzle-Tabelle `destinations` – der Reiseziel-Katalog.
 *
 * @remarks
 * Gleiche Felder wie `destinations` in der Mock-API von React und Vue
 * (`destinationSchema`). Der Katalog ist für alle nur lesbar und wird über den
 * Seed befüllt. Die Zusatzinformationen der Detailseite (Flugzeit, Kosten,
 * Highlights …) liegen als JSON in `details`, weil sie nur gemeinsam gelesen
 * werden.
 *
 * @workshop nuxt
 * @exercise nuxt/10.1 Datenmodell erstellen und Reiseziele importieren\Tabellen definieren
 */

/* Imports */
import { integer, jsonb, pgTable, serial, text } from 'drizzle-orm/pg-core';

import type { Destination } from '#shared/schemas/destination.schema';

/* Tabelle */

export const destinations = pgTable('destinations', {
  id: serial().primaryKey(),
  /** URL-Kennung, z. B. „lissabon-pt“; eindeutig, weil die Detailseite darüber geladen wird. */
  slug: text().notNull().unique(),
  title: text().notNull(),
  description: text().notNull(),
  country: text().notNull(),
  /** Beste Reisezeit; Werte wie `SEASONS` im Zod-Schema. */
  season: text().$type<Destination['season']>().notNull(),
  tags: text().array().notNull(),
  /** Startpreis in Euro. */
  price: integer().notNull(),
  /** Reisedauer in Tagen; bei einer Spanne die Mindestdauer. */
  duration: integer().notNull(),
  /** Höchstdauer in Tagen, nur bei einer Spanne (z. B. „7–10 Tage“). */
  durationMax: integer(),
  imageUrl: text().notNull(),
  /** Zusatzinformationen der Detailseite, Form wie `destinationDetailsSchema`. */
  details: jsonb().$type<Destination['details']>().notNull(),
});
