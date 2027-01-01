/**
 * Trip-Actions – Server Actions für die geplanten Reisen.
 *
 * @remarks
 * Wie bei der Wishlist liest jede Action den Benutzer selbst aus der Sitzung
 * (`verifySession`) und prüft die Rohwerte des Formulars erneut mit demselben
 * Schema wie der Browser (`createTripFormSchema`). Zwei Werte kommen dabei nie
 * vom Client:
 * - der heutige Tag (`toIsoDate(new Date())` auf dem Server),
 * - beim Bearbeiten das bisherige Startdatum (aus der Datenbank), damit die
 *   Regel „Startdatum in der Vergangenheit“ nicht umgangen werden kann.
 *
 * Nach einer Änderung markiert `revalidatePath` Reisen und Wishlist als veraltet
 * (die Wishlist-Karte zeigt „Geplant: …“).
 *
 * React-App zum Vergleich: Thunks im Trips-Slice, der Service prüft dort den
 * Wishlist-Eintrag per `GET /wishlist/:id`.
 *
 * @workshop next
 * @exercise next/17.1 Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen\Reisen speichern
 */

'use server';

/* Imports */
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

import { verifySession } from '@/lib/session';
import { createTripFormSchema, type TripFormInput } from '@/schemas/trip.schema';
import { createTrip, deleteTrip, getTrip, updateTrip } from '@/services/trip.service';
import { toIsoDate } from '@/utils/iso-date';

/* Interfaces / Types */

/** Ergebnis einer Trip-Action; ohne `error` hat alles geklappt. */
export interface TripActionResult {
  error?: string;
}

/** Zustand des Reise-Formulars zwischen zwei Absendevorgängen (`useActionState`). */
export interface TripFormState {
  /** Gespeichert; das Formular ruft `onSuccess` auf. */
  success?: boolean;
  /** Formularweiter Fehler, z. B. Datenbank nicht erreichbar. */
  error?: string;
  /** Fehler je Feld aus der Prüfung auf dem Server. */
  fieldErrors?: Partial<Record<keyof TripFormInput, string>>;
}

/* Functions */

/** Erste Meldung je Feld aus einer fehlgeschlagenen Prüfung. */
function toFieldErrors(
  fieldErrors: Partial<Record<string, string[]>>,
): TripFormState['fieldErrors'] {
  return Object.fromEntries(
    Object.entries(fieldErrors).map(([field, messages]) => [field, messages?.[0]]),
  );
}

/** Seiten, die Reisen anzeigen, als veraltet markieren. */
function revalidateTripPages() {
  revalidatePath('/trips');
  revalidatePath('/wishlist');
}

/* Actions */

/**
 * Plant eine Reise zu einem Ziel aus der Wishlist („Reise planen“).
 *
 * @param _previous - Vorheriger Zustand (von `useActionState`, hier nicht gebraucht)
 * @param input - Rohwerte des Formulars (mit `wishlistId`)
 * @returns Erfolg oder Fehler für das Formular
 */
export async function planTrip(
  _previous: TripFormState,
  input: TripFormInput,
): Promise<TripFormState> {
  const { userId } = await verifySession('/wishlist');

  const parsed = createTripFormSchema({ today: toIsoDate(new Date()) }).safeParse(input);
  if (!parsed.success) {
    return { fieldErrors: toFieldErrors(z.flattenError(parsed.error).fieldErrors) };
  }

  try {
    const trip = await createTrip(userId, parsed.data);
    if (!trip) return { error: 'Dieses Ziel gibt es in deiner Wishlist nicht mehr.' };
  } catch (error) {
    console.error(error);
    return { error: 'Die Reise konnte nicht gespeichert werden. Bitte versuche es erneut.' };
  }

  revalidateTripPages();
  return { success: true };
}

/**
 * Speichert Zeitraum und Notizen einer Reise („Reise bearbeiten“).
 *
 * @remarks
 * Die ID wird im Client mit `bind` vorab gebunden (`editTrip.bind(null, id)`),
 * wie beim Bearbeiten eines Wishlist-Eintrags.
 *
 * @param id - ID der Reise (per `bind` gebunden)
 * @param _previous - Vorheriger Zustand (von `useActionState`, hier nicht gebraucht)
 * @param input - Rohwerte des Formulars
 * @returns Erfolg oder Fehler für das Formular
 */
export async function editTrip(
  id: number,
  _previous: TripFormState,
  input: TripFormInput,
): Promise<TripFormState> {
  const { userId } = await verifySession('/trips');

  // Bisheriges Startdatum aus der Datenbank, nie vom Client
  const existing = await getTrip(id, userId);
  if (!existing) return { error: 'Diese Reise gibt es nicht mehr.' };

  const schema = createTripFormSchema({
    today: toIsoDate(new Date()),
    originalStartDate: existing.startDate,
  });
  const parsed = schema.safeParse(input);
  if (!parsed.success) {
    return { fieldErrors: toFieldErrors(z.flattenError(parsed.error).fieldErrors) };
  }

  try {
    const trip = await updateTrip(id, userId, parsed.data);
    if (!trip) return { error: 'Diese Reise gibt es nicht mehr.' };
  } catch (error) {
    console.error(error);
    return { error: 'Die Änderungen konnten nicht gespeichert werden. Bitte versuche es erneut.' };
  }

  revalidateTripPages();
  return { success: true };
}

/**
 * Löscht eine Reise; das Ziel bleibt in der Wishlist.
 *
 * @param id - ID der Reise
 * @returns Fehlermeldung, falls das Löschen nicht geklappt hat
 */
export async function removeTrip(id: number): Promise<TripActionResult> {
  const { userId } = await verifySession('/trips');

  try {
    const removed = await deleteTrip(id, userId);
    if (!removed) return { error: 'Diese Reise gibt es nicht mehr.' };
  } catch (error) {
    console.error(error);
    return { error: 'Die Reise konnte nicht gelöscht werden. Bitte versuche es erneut.' };
  }

  revalidateTripPages();
  return {};
}
