/**
 * Wishlist-Schema – gemerktes Reiseziel eines Benutzers.
 *
 * @remarks
 * Flaches Modell: ein Datensatz pro gemerktem Reiseziel. Beim Hinzufügen wird
 * die ausgewählte Destination vollständig kopiert und bekommt eine eigene `id`;
 * Änderungen an der Kopie betreffen den Katalog nicht. `destinationId` verweist
 * optional auf das Reiseziel im Katalog (z. B. zur Duplikat-Erkennung) und
 * fehlt bei eigenen Einträgen. Selbst angelegte Einträge haben außerdem weder `slug`
 * noch `details` (keine Detailseite); beides ist daher optional. Ziele aus den
 * KI-Vorschlägen (Phase 11a) haben `details`, wo Angaben fehlen können.
 *
 * Für Formulare gibt es {@link wishlistFormSchema} mit den Feldern der Karte.
 *
 * Ab Phase 11a darf bei eigenen Einträgen das Bild fehlen (`imageUrl` ist dann
 * leerer Text): Die KI schlägt Ziele ohne Bild vor. Reiseziele im Katalog haben
 * weiterhin immer ein Bild. Unterschied zu React und Vue, dort bleibt es Pflicht.
 */

/* Imports */
import { z } from 'zod';

/** @exercise-begin next/23 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen */
/** @solution-start */
import { wishlistDetailsSchema } from './destination-details.schema';
/** @solution-end */
/** @exercise-end */
/** @exercise-begin next/11.1 Formular für eigene Ziele mit Validierung erstellen\Eigenes Ziel anlegen */
/** @solution-start */
/** @exercise-begin next/23 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen */
/** @solution-start */
import { destinationSchema, SEASONS } from './destination.schema';
/** @solution-end */
/** @exercise-starter
import { destinationDetailsSchema, destinationSchema, SEASONS } from './destination.schema';
*/
/** @exercise-end */
/** @solution-end */
/** @exercise-starter
import { destinationDetailsSchema, destinationSchema } from './destination.schema';
*/
/** @exercise-end */

/* Schemas */

/** @exercise-begin next/23 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen */
/** @solution-start */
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

/** @solution-end */
/** @exercise-end */
/** Eintrag der Wishlist. */
export const wishlistSchema = destinationSchema.extend({
  /** Besitzer des Eintrags. */
  userId: z.int().positive(),
  /** Verweis auf das Reiseziel im Katalog, fehlt bei eigenen Einträgen. */
  destinationId: z.int().positive().optional(),
  /** Bei Kopien aus dem Katalog und Zielen der KI; selbst angelegte haben keine Detailseite. */
  slug: destinationSchema.shape.slug.optional(),
  /** Bei Kopien aus dem Katalog und Zielen der KI; selbst angelegte haben keine. */
  /** @exercise-begin next/23 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen */
  /** @solution-start */
  details: wishlistDetailsSchema.optional(),
  /** @solution-end */
  /** @exercise-starter
  details: destinationDetailsSchema.optional(),
  */
  /** @exercise-end */
  /** @exercise-begin next/23 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen */
  /** @solution-start */
  /** Leer, wenn ein eigener Eintrag kein Bild hat. */
  imageUrl: optionalImageUrlSchema,
  /** @solution-end */
  /** @exercise-end */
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

/** @exercise-begin next/11.1 Formular für eigene Ziele mit Validierung erstellen\Eigenes Ziel anlegen */
/** @solution-start */
/** Höchstanzahl an Tags je Eintrag. */
export const WISHLIST_MAX_TAGS = 8;

/**
 * Formular zum Anlegen und Bearbeiten eines Wishlist-Eintrags.
 *
 * @remarks
 * Enthält nur die Felder der Karte. Tags werden als kommagetrennter Text
 * eingegeben und zu einer Liste umgewandelt. Zahlenfelder kommen aus
 * react-hook-form als Zahl (`valueAsNumber`); leere Eingaben sind `NaN` bzw.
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
      .transform((value) => [
        ...new Set(
          value
            .split(',')
            .map((tag) => tag.trim())
            .filter(Boolean),
        ),
      ])
      .pipe(z.array(z.string()).max(WISHLIST_MAX_TAGS, `Höchstens ${WISHLIST_MAX_TAGS} Tags.`)),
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
    /** @exercise-begin next/23 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen */
    /** @solution-start */
    imageUrl: z.string().trim().pipe(optionalImageUrlSchema),
    /** @solution-end */
    /** @exercise-starter
    imageUrl: z.url('Bitte gib eine gültige Bild-URL ein (https://…).'),
    */
    /** @exercise-end */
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
/** @exercise-begin next/11.1 Formular für eigene Ziele mit Validierung erstellen\Eigenes Ziel anlegen */
/** @solution-start */
/** Geprüfte Formularwerte (Tags als Liste). */
export type WishlistFormValues = z.infer<typeof wishlistFormSchema>;
/** Rohwerte des Formulars für react-hook-form (Tags als Text). */
export type WishlistFormInput = z.input<typeof wishlistFormSchema>;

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
