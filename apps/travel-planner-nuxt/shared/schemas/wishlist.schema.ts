/**
 * Wishlist-Schema – gemerktes Reiseziel eines Benutzers.
 *
 * @remarks
 * Ein Eintrag ist eine Kopie der Kartendaten mit eigener `id`. `destinationId` verweist auf
 * das Reiseziel im Katalog und fehlt bei eigenen Einträgen, ebenso `slug` und `details`.
 */

/* Imports */
import { z } from 'zod';

/** @exercise-begin nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen */
/** @solution-start */
import { wishlistDetailsSchema } from './destination-details.schema';
import { destinationSchema, SEASONS } from './destination.schema';
/** @solution-end */
/** @exercise-starter
import { destinationDetailsSchema, destinationSchema, SEASONS } from './destination.schema';
*/
/** @exercise-end */

/* Schemas */

/**
 * Bild-URL oder leerer Text, wenn es kein Bild gibt.
 *
 * @remarks
 * Leerer Text statt `null`: Die Spalte bleibt `NOT NULL` wie im Katalog, und das
 * Formularfeld liefert ohnehin Text.
 */
const optionalImageUrlSchema = z.union([
  z.url('Bitte gib eine gültige Bild-URL ein (https://…) oder lass das Feld leer.'),
  z.literal(''),
]);

/** Eintrag der Wishlist. */
export const wishlistSchema = destinationSchema.extend({
  /** Besitzer des Eintrags. */
  userId: z.int().positive(),
  /** Verweis auf das Reiseziel im Katalog, fehlt bei eigenen Einträgen. */
  destinationId: z.int().positive().optional(),
  /** Bei Kopien aus dem Katalog und Zielen der KI; selbst angelegte haben keine Detailseite. */
  slug: destinationSchema.shape.slug.optional(),
  /** Bei Kopien aus dem Katalog und Zielen der KI; selbst angelegte haben keine. */
  /** @exercise-begin nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen */
  /** @solution-start */
  details: wishlistDetailsSchema.optional(),
  /** @solution-end */
  /** @exercise-starter
  details: destinationDetailsSchema.optional(),
  */
  /** @exercise-end */
  /** Leer, wenn ein eigener Eintrag kein Bild hat. */
  imageUrl: optionalImageUrlSchema,
});

/** Eingaben beim Hinzufügen zur Wishlist (die `id` vergibt die API). */
export const createWishlistSchema = wishlistSchema.omit({ id: true });

/**
 * Eingaben beim Bearbeiten eines Wishlist-Eintrags (nur geänderte Felder).
 *
 * @remarks
 * Besitzer (`userId`) und Katalog-Verweis (`destinationId`) sind nicht änderbar.
 */
export const updateWishlistSchema = createWishlistSchema
  .omit({ destinationId: true, userId: true })
  .partial();

/** @exercise-begin nuxt/12.1 Formular für eigene Ziele mit Validierung erstellen\Eingaben auf dem Server prüfen */
/** @solution-start */
/** Höchstanzahl an Tags je Eintrag. */
export const WISHLIST_MAX_TAGS = 8;

/**
 * Formular zum Anlegen und Bearbeiten eines Wishlist-Eintrags.
 *
 * @remarks
 * Enthält nur die Felder der Karte. Tags werden als kommagetrennter Text
 * eingegeben und zu einer Liste umgewandelt. Leere Zahlenfelder sind `NaN` bzw.
 * bei der Höchstdauer `undefined`.
 */
export const wishlistFormSchema = z
  .object({
    title: z.string().trim().min(1, 'Bitte gib einen Titel ein.'),
    country: z.string().trim().min(1, 'Bitte gib ein Land ein.'),
    description: z
      .string()
      .trim()
      .min(10, 'Die Beschreibung muss mindestens 10 Zeichen lang sein.')
      .max(500, 'Die Beschreibung darf höchstens 500 Zeichen lang sein.'),
    season: z.enum(SEASONS, 'Bitte wähle eine Saison.'),
    tags: z
      .string()
      .transform((value) =>
        [...new Set(value.split(',').map((tag) => tag.trim()).filter(Boolean))],
      )
      .pipe(
        z.array(z.string()).max(WISHLIST_MAX_TAGS, `Höchstens ${WISHLIST_MAX_TAGS} Tags.`),
      ),
    price: z
      .number({ error: 'Bitte gib einen Preis ein.' })
      .nonnegative('Der Preis darf nicht negativ sein.'),
    duration: z
      .int({ error: 'Bitte gib die Dauer in ganzen Tagen ein.' })
      .positive('Die Dauer muss mindestens 1 Tag betragen.'),
    durationMax: z
      .int({ error: 'Bitte gib die Höchstdauer in ganzen Tagen ein.' })
      .positive('Die Höchstdauer muss mindestens 1 Tag betragen.')
      .optional(),
    imageUrl: z.string().trim().pipe(optionalImageUrlSchema),
  })
  .refine((entry) => entry.durationMax === undefined || entry.durationMax > entry.duration, {
    path: ['durationMax'],
    message: 'Die Höchstdauer muss länger als die Dauer sein.',
    // Ohne `when` liefe die Prüfung erst, wenn ALLE Felder gültig sind – der Hinweis
    // käme dann erst ganz am Ende. So reicht es, dass Dauer und Höchstdauer gültig sind.
    when: (payload) =>
      payload.issues.every(
        (issue) => issue.path?.[0] !== 'duration' && issue.path?.[0] !== 'durationMax',
      ),
  });
/** @solution-end */
/** @exercise-end */

/* Types */

export type Wishlist = z.infer<typeof wishlistSchema>;
export type CreateWishlist = z.infer<typeof createWishlistSchema>;
export type UpdateWishlist = z.infer<typeof updateWishlistSchema>;
/** @exercise-begin nuxt/12.1 Formular für eigene Ziele mit Validierung erstellen\Eingaben auf dem Server prüfen */
/** @solution-start */
/** Geprüfte Formularwerte (Tags als Liste). */
export type WishlistFormValues = z.infer<typeof wishlistFormSchema>;
/** Rohwerte des Formulars (Tags als Text). */
export type WishlistFormInput = z.input<typeof wishlistFormSchema>;
/** @solution-end */
/** @exercise-end */
/** @exercise-begin nuxt/12.3 Formular für eigene Ziele mit Validierung erstellen\Einträge bearbeiten */
/** @solution-start */

/* Functions */

/**
 * Bereitet einen Eintrag als Startwerte für das Bearbeiten-Formular auf.
 *
 * @param entry - Vorhandener Wishlist-Eintrag
 * @returns Formularwerte mit Tags als kommagetrenntem Text
 */
export function toWishlistFormInput(entry: Wishlist): WishlistFormInput {
  return {
    title: entry.title,
    country: entry.country,
    description: entry.description,
    season: entry.season,
    tags: entry.tags.join(', '),
    price: entry.price,
    duration: entry.duration,
    durationMax: entry.durationMax,
    imageUrl: entry.imageUrl,
  };
}
/** @solution-end */
/** @exercise-end */
