/**
 * Trip-Schema – konkret geplante Reise zu einem Ziel aus der Wishlist.
 *
 * @remarks
 * Ein Wishlist-Eintrag ist ein Ziel, eine Reise ein Zeitraum für dieses Ziel.
 * Dasselbe Ziel kann mehrmals geplant werden.
 *
 * Next.js (PostgreSQL): normalisiert. Die Tabelle `trips` speichert nur
 * Besitzer, Wishlist-Eintrag, Zeitraum und Notizen; der Service holt die
 * Kartendaten per Join und liefert den flachen Typ {@link Trip} – derselbe wie in
 * React und Vue, die eine Kopie der Kartendaten speichern. Änderungen am
 * Wishlist-Eintrag sind deshalb in der Reise sichtbar.
 *
 * Datumswerte sind Text im Format `JJJJ-MM-TT` (wie `<input type="date">`) und
 * lassen sich deshalb direkt als Text vergleichen. Nächte und Status werden
 * nicht gespeichert, sondern berechnet.
 *
 * Für Formulare gibt es {@link createTripFormSchema}: Die Regel „Startdatum
 * liegt in der Vergangenheit“ hängt vom heutigen Tag ab und gilt beim
 * Bearbeiten nur, wenn das Startdatum geändert wird – sonst ließen sich
 * laufende und vergangene Reisen nicht mehr bearbeiten.
 *
 * @workshop next
 * @exercise next/17.1 Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen\Reisen speichern
 */

/* Imports */
import { z } from 'zod';

import { wishlistSchema } from './wishlist.schema';

/* Constants */

/** Höchstlänge der Notizen. */
export const TRIP_NOTES_MAX_LENGTH = 1000;

/* Schemas */

/** Datum im Format `JJJJ-MM-TT`, z. B. `2027-04-12`. */
export const isoDateSchema = z.iso.date();

/** Reise mit Kartendaten, wie der Service sie liefert (Zeile aus `trips` plus Join auf `wishlist`). */
export const tripSchema = wishlistSchema
  .pick({
    userId: true,
    title: true,
    country: true,
    tags: true,
    imageUrl: true,
    price: true,
    duration: true,
    durationMax: true,
  })
  .extend({
    id: z.int().positive(),
    /** Ziel aus der Wishlist, für das die Reise geplant ist. */
    wishlistId: z.int().positive(),
    /** Erster Reisetag. */
    startDate: isoDateSchema,
    /** Letzter Reisetag (Abreise), liegt nach dem Startdatum. */
    endDate: isoDateSchema,
    /** Unterkunft, Anreise, Ideen vor Ort … */
    notes: z.string().max(TRIP_NOTES_MAX_LENGTH).optional(),
  });

/** Reise ohne `id` (in React/Vue der Body von `POST /trips`; hier nur für Tests und Typen). */
export const createTripSchema = tripSchema.omit({ id: true });

/**
 * Eingaben beim Bearbeiten einer Reise (nur geänderte Felder).
 *
 * @remarks
 * Änderbar sind nur Zeitraum und Notizen; Ziel und Besitzer bleiben.
 */
export const updateTripSchema = tripSchema
  .pick({ startDate: true, endDate: true, notes: true })
  .partial();

/** Optionen für {@link createTripFormSchema}. */
export interface TripFormSchemaOptions {
  /** Heutiger Tag als `JJJJ-MM-TT`, z. B. über `toIsoDate(new Date())`. */
  today: string;
  /**
   * Bisheriges Startdatum beim Bearbeiten. Bleibt das Startdatum unverändert,
   * entfällt die Prüfung „liegt in der Vergangenheit“.
   */
  originalStartDate?: string;
}

/**
 * Formular „Reise planen“ bzw. „Reise bearbeiten“.
 *
 * @remarks
 * Eine Funktion statt eines festen Schemas, weil die Prüfung des Startdatums
 * vom heutigen Tag und beim Bearbeiten vom bisherigen Startdatum abhängt. Die
 * Server Actions prüfen mit demselben Schema erneut, den Tag gibt dort der Server
 * vor; das bisherige Startdatum lesen sie aus der Datenbank, nicht vom Client.
 * Leere Notizen werden zu `undefined`.
 *
 * @param options - Heutiger Tag und ggf. bisheriges Startdatum
 * @returns Zod-Schema für die Formularwerte
 */
export function createTripFormSchema({ today, originalStartDate }: TripFormSchemaOptions) {
  return z
    .object({
      wishlistId: z.int({ error: 'Bitte wähle ein Ziel aus.' }).positive(),
      startDate: z.iso.date({ error: 'Bitte wähle ein Startdatum.' }),
      endDate: z.iso.date({ error: 'Bitte wähle ein Enddatum.' }),
      notes: z
        .string()
        .trim()
        .max(
          TRIP_NOTES_MAX_LENGTH,
          `Die Notizen dürfen höchstens ${TRIP_NOTES_MAX_LENGTH} Zeichen lang sein.`,
        )
        .transform((value) => value || undefined),
    })
    .refine((trip) => trip.startDate === originalStartDate || trip.startDate >= today, {
      path: ['startDate'],
      message: 'Das Startdatum liegt in der Vergangenheit.',
      // Wie im Wishlist-Formular: schon prüfen, sobald das Startdatum gültig ist
      when: (payload) => payload.issues.every((issue) => issue.path?.[0] !== 'startDate'),
    })
    .refine((trip) => trip.endDate > trip.startDate, {
      path: ['endDate'],
      message: 'Das Enddatum muss nach dem Startdatum liegen.',
      // Beide Daten müssen gültig formatiert sein; „Startdatum in der Vergangenheit“
      // (eigene Regel, Code `custom`) verhindert die Prüfung des Zeitraums nicht
      when: (payload) =>
        payload.issues.every(
          (issue) =>
            issue.path?.[0] !== 'endDate' &&
            (issue.path?.[0] !== 'startDate' || issue.code === 'custom'),
        ),
    });
}

/* Types */

export type Trip = z.infer<typeof tripSchema>;
export type CreateTrip = z.infer<typeof createTripSchema>;
export type UpdateTrip = z.infer<typeof updateTripSchema>;
/** Geprüfte Formularwerte (leere Notizen als `undefined`). */
export type TripFormValues = z.infer<ReturnType<typeof createTripFormSchema>>;
/** Rohwerte des Formulars für React Hook Form und die Server Actions (Notizen als Text). */
export type TripFormInput = z.input<ReturnType<typeof createTripFormSchema>>;

/* Functions */

/**
 * Bereitet eine Reise als Startwerte für das Bearbeiten-Formular auf.
 *
 * @param trip - Vorhandene Reise
 * @returns Formularwerte mit leerem Text statt fehlender Notizen
 */
export function toTripFormInput(trip: Trip): TripFormInput {
  return {
    wishlistId: trip.wishlistId,
    startDate: trip.startDate,
    endDate: trip.endDate,
    notes: trip.notes ?? '',
  };
}
