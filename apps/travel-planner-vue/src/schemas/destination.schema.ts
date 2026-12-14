/**
 * Destination-Schema – Reiseziel aus dem öffentlichen Katalog.
 *
 * @remarks
 * Bildet die Struktur aus `mock-api/data.json` (`destinations`) ab.
 * Die TypeScript-Typen werden per `z.infer` aus den Schemas abgeleitet.
 */

/* Imports */
import { z } from 'zod';

/* Constants */

/**
 * Format eines Slugs (URL-Kennung) – in allen vier Apps identisch.
 *
 * @remarks
 * Regeln: `<titel>-<ländercode>` mit ISO-3166-Ländercode in Kleinbuchstaben
 * (z. B. `lissabon-pt`, `edinburgh-gb`); nur `a–z`, `0–9` und einzelne Bindestriche;
 * Umlaute und ß werden umschrieben (`ü` → `ue`, `ß` → `ss`), Akzente entfallen
 * (`í` → `i`); Leerzeichen werden zu Bindestrichen. Slugs werden in den
 * Demodaten gepflegt und sind eindeutig.
 */
export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*-[a-z]{2}$/;

/** Reisezeiten, nach denen gefiltert werden kann. */
export const SEASONS = ['Frühling', 'Sommer', 'Herbst', 'Winter'] as const;

/* Schemas */

/** Reisezeit eines Reiseziels. */
export const seasonSchema = z.enum(SEASONS);

/** Einzelner Kostenpunkt, z. B. „Flug (retour)“ mit „220 €“. */
export const costSchema = z.object({
  /** Bezeichnung des Kostenpunkts. */
  label: z.string().trim().min(1),
  /** Betrag als formatierter Text. */
  value: z.string().trim().min(1),
});

/** Geokoordinaten des Reiseziels. */
export const coordinatesSchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
});

/** Sehenswürdigkeit bzw. Highlight eines Reiseziels. */
export const highlightSchema = z.object({
  title: z.string().trim().min(1),
  description: z.string().trim().min(1),
  imageUrl: z.url(),
});

/** Zusatzinformationen für die Detailseite. */
export const destinationDetailsSchema = z.object({
  /** Flugzeit als formatierter Text, z. B. „ca. 3,5 h“. */
  flightTime: z.string().trim().min(1),
  /** Landessprache. */
  language: z.string().trim().min(1),
  /** Bewertung der Reisezeit je Monat (Januar bis Dezember), 1 bis 5. */
  monthlyRatings: z.array(z.int().min(1).max(5)).length(12),
  /** Beschreibung, was im Preis enthalten ist. */
  priceDescription: z.string().trim().min(1),
  /** Aufschlüsselung der Kosten. */
  costs: z.array(costSchema),
  /** Lage des Reiseziels. */
  coordinates: coordinatesSchema,
  /** Highlights vor Ort. */
  highlights: z.array(highlightSchema),
  /** IDs ähnlicher Reiseziele. */
  similarDestinationIds: z.array(z.int().positive()),
});

/** Reiseziel aus dem Katalog. */
export const destinationSchema = z.object({
  id: z.int().positive(),
  /** URL-Kennung, z. B. „lissabon-pt“ (Regeln siehe {@link SLUG_PATTERN}). */
  slug: z
    .string()
    .trim()
    // .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    .regex(SLUG_PATTERN),
  title: z.string().trim().min(1),
  description: z.string().trim().min(1),
  country: z.string().trim().min(1),
  season: seasonSchema,
  tags: z.array(z.string().trim().min(1)),
  /** Startpreis in Euro (Anzeige z. B. „ab 749 €“ über `formatPrice`). */
  price: z.number().nonnegative(),
  /** Reisedauer in Tagen; bei einer Spanne die Mindestdauer. */
  duration: z.int().positive(),
  /** Maximale Reisedauer in Tagen, nur bei einer Spanne (z. B. „7–10 Tage“). */
  durationMax: z.int().positive().optional(),
  imageUrl: z.url(),
  details: destinationDetailsSchema,
});

/** Eingaben beim Anlegen eines Reiseziels (die `id` vergibt die API). */
export const createDestinationSchema = destinationSchema.omit({ id: true });

/** Eingaben beim Bearbeiten eines Reiseziels (nur geänderte Felder). */
export const updateDestinationSchema = createDestinationSchema.partial();

/**
 * Felder, die eine `DestinationCard` anzeigt – gemeinsamer Nenner von Reiseziel und
 * Wishlist-Eintrag (dort sind z. B. `slug` und `details` optional).
 */
export const cardDestinationSchema = destinationSchema.pick({
  country: true,
  description: true,
  duration: true,
  durationMax: true,
  imageUrl: true,
  price: true,
  season: true,
  tags: true,
  title: true,
});

/* Types */

export type Season = z.infer<typeof seasonSchema>;
export type Cost = z.infer<typeof costSchema>;
export type Coordinates = z.infer<typeof coordinatesSchema>;
export type Highlight = z.infer<typeof highlightSchema>;
export type DestinationDetails = z.infer<typeof destinationDetailsSchema>;
export type Destination = z.infer<typeof destinationSchema>;
export type CreateDestination = z.infer<typeof createDestinationSchema>;
export type UpdateDestination = z.infer<typeof updateDestinationSchema>;
export type CardDestination = z.infer<typeof cardDestinationSchema>;
