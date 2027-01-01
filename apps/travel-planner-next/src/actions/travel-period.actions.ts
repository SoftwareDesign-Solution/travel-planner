/**
 * Reisezeitraum-Actions – Server Action für den Reisezeitraum auf der Wishlist-Seite.
 *
 * @remarks
 * Wie bei Wishlist und Reisen liest die Action den Benutzer selbst aus der
 * Sitzung und prüft die Eingabe erneut mit demselben Schema. Den heutigen Tag
 * für die Regel „Startdatum in der Vergangenheit“ bestimmt der Server.
 *
 * @workshop next
 * @exercise next/23 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen
 */

'use server';

/* Imports */
import { revalidatePath } from 'next/cache';

import { verifySession } from '@/lib/session';
import { createTravelPeriodFormSchema, type TravelPeriod } from '@/schemas/travel-period.schema';
import { saveTravelPeriod } from '@/services/travel-period.service';
import { toIsoDate } from '@/utils/iso-date';

/* Interfaces / Types */

/** Ergebnis der Action; ohne `error` hat alles geklappt. */
export interface TravelPeriodActionResult {
  error?: string;
}

/* Actions */

/**
 * Speichert den Reisezeitraum des angemeldeten Benutzers oder entfernt ihn.
 *
 * @param period - Gewählter Zeitraum; `null` entfernt ihn
 * @returns Fehlermeldung, falls das Speichern nicht geklappt hat
 */
export async function updateTravelPeriod(
  period: TravelPeriod | null,
): Promise<TravelPeriodActionResult> {
  const { userId } = await verifySession('/wishlist');

  const schema = createTravelPeriodFormSchema(toIsoDate(new Date())).nullable();
  const parsed = schema.safeParse(period);
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  try {
    await saveTravelPeriod(userId, parsed.data);
  } catch (error) {
    console.error(error);
    return {
      error: 'Der Reisezeitraum konnte nicht gespeichert werden. Bitte versuche es erneut.',
    };
  }

  revalidatePath('/wishlist');
  return {};
}
