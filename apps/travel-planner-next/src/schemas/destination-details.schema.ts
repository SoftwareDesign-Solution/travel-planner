/**
 * Zusatzinformationen neuer Ziele der KI (Phase 11a).
 *
 * @remarks
 * Im Katalog ist jede Angabe vorhanden ({@link destinationDetailsSchema}), bei Zielen der
 * KI kann sie fehlen. Drei Formen:
 * - {@link suggestionDetailsSchema}: was die KI liefert; kommt beim Speichern aus dem
 *   Browser zurück, deshalb mit Höchstlängen.
 * - {@link wishlistDetailsSchema}: was in der Wishlist steht, für Kopien aus dem Katalog und
 *   Ziele der KI. Höhepunkte haben hier ein Bild, wenn eins gefunden wurde.
 *
 * @workshop next
 * @exercise next/23 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen
 */

/* Imports */
import { z } from 'zod';

import { destinationDetailsSchema, destinationSchema, highlightSchema } from './destination.schema';

/* Constants */

/** Höchstlängen und Höchstzahlen; der Provider `llm` kürzt darauf. */
export const DETAILS_LIMITS = {
  flightTime: 40,
  language: 60,
  priceDescription: 200,
  costs: 8,
  costText: 80,
  highlights: 3,
  highlightTitle: 80,
  highlightDescription: 300,
} as const;

/* Schemas */

const { shape } = destinationDetailsSchema;

/** Kurzer Pflichttext. */
const text = (maxLength: number) => z.string().trim().min(1).max(maxLength);

/** Angaben der KI; unbekannte Werte sind `null`, unbekannte Listen leer. */
export const suggestionDetailsSchema = z.object({
  flightTime: text(DETAILS_LIMITS.flightTime).nullable(),
  language: text(DETAILS_LIMITS.language).nullable(),
  monthlyRatings: shape.monthlyRatings.nullable(),
  priceDescription: text(DETAILS_LIMITS.priceDescription).nullable(),
  costs: z
    .array(z.object({ label: text(DETAILS_LIMITS.costText), value: text(DETAILS_LIMITS.costText) }))
    .max(DETAILS_LIMITS.costs),
  coordinates: shape.coordinates.nullable(),
  highlights: z
    .array(
      z.object({
        title: text(DETAILS_LIMITS.highlightTitle),
        description: text(DETAILS_LIMITS.highlightDescription),
      }),
    )
    .max(DETAILS_LIMITS.highlights),
});

/** Was ein Vorschlag außer den Formularfeldern für seine Detailseite mitbringt. */
export const suggestionExtrasSchema = z.object({
  /** URL-Kennung; `null`, wenn sich aus dem Namen keine bilden lässt. */
  slug: destinationSchema.shape.slug.nullable(),
  details: suggestionDetailsSchema,
});

/** Zusatzinformationen eines Wishlist-Eintrags; Katalogdaten passen immer hinein. */
export const wishlistDetailsSchema = destinationDetailsSchema.extend({
  flightTime: shape.flightTime.nullable(),
  language: shape.language.nullable(),
  monthlyRatings: shape.monthlyRatings.nullable(),
  priceDescription: shape.priceDescription.nullable(),
  coordinates: shape.coordinates.nullable(),
  highlights: z.array(highlightSchema.extend({ imageUrl: z.url().nullable() })),
});

/* Types */

export type SuggestionDetails = z.infer<typeof suggestionDetailsSchema>;
export type SuggestionExtras = z.infer<typeof suggestionExtrasSchema>;
export type WishlistDetails = z.infer<typeof wishlistDetailsSchema>;
