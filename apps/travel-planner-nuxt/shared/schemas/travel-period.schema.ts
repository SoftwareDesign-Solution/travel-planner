/**
 * Reisezeitraum-Schema – gewünschter Zeitraum für die nächste Reise.
 *
 * @remarks
 * Gehört zum Benutzer, nicht zu einem Ziel (Unterschied zu `trip.schema.ts`),
 * und fließt in die KI-Vorschläge ein. Datumswerte sind Text im
 * Format `JJJJ-MM-TT` und lassen sich deshalb direkt vergleichen.
 *
 * Zum Speichern gibt es {@link createTravelPeriodFormSchema}: Ob das Startdatum
 * in der Vergangenheit liegt, hängt vom heutigen Tag ab. Beim Lesen gilt nur
 * {@link travelPeriodSchema}, sonst wäre ein gespeicherter Zeitraum ungültig,
 * sobald er begonnen hat.
 *
 * @workshop nuxt
 * @exercise nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen
 */

/* Imports */
import { z } from 'zod';

import { isoDateSchema } from './trip.schema';

/* Schemas */

/** Reisezeitraum, wie er in der Datenbank steht. */
export const travelPeriodSchema = z
  .object({
    /** Erster Tag. */
    startDate: isoDateSchema,
    /** Letzter Tag, liegt nach dem ersten. */
    endDate: isoDateSchema,
  })
  .refine((period) => period.endDate > period.startDate, {
    path: ['endDate'],
    message: 'Das Enddatum muss nach dem Startdatum liegen.',
  });

/**
 * Reisezeitraum beim Festlegen oder Ändern.
 *
 * @param today - Heutiger Tag als `JJJJ-MM-TT`; in der Server-Route vom Server vorgegeben
 * @returns Zod-Schema, das zusätzlich ein vergangenes Startdatum ablehnt
 */
export function createTravelPeriodFormSchema(today: string) {
  return travelPeriodSchema.refine((period) => period.startDate >= today, {
    path: ['startDate'],
    message: 'Das Startdatum liegt in der Vergangenheit.',
  });
}

/* Types */

export type TravelPeriod = z.infer<typeof travelPeriodSchema>;

/** Auswahl im Kalender; nach dem ersten Klick steht nur der Start fest. */
export type TravelPeriodSelection = Partial<TravelPeriod>;
