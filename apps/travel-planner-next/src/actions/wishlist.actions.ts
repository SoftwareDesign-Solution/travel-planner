/**
 * Wishlist-Actions – Server Actions für die persönliche Wishlist.
 *
 * @remarks
 * Jede Action liest den Benutzer selbst aus der Sitzung (`requireUser`) und
 * nimmt keine Benutzer-ID vom Client an – sonst könnte jeder für fremde Konten
 * speichern. Nach einer Änderung markiert `revalidatePath` Katalog und
 * Wishlist als veraltet; Next.js rendert die aktuelle Seite neu, die Karte zeigt
 * danach „In deiner Wishlist“.
 *
 * React-App zum Vergleich: Thunk `addDestinationToWishlist` im Wishlist-Slice,
 * der neue Eintrag landet im Store (Reset beim Abmelden). Hier gibt es keinen
 * Zustand im Browser, den man zurücksetzen müsste.
 */

'use server';

/* Imports */
import { revalidatePath } from 'next/cache';

import { requireUser } from '@/lib/session';
import { type WishlistFormInput, wishlistFormSchema } from '@/schemas/wishlist.schema';
import { hasTripsForWishlistEntry } from '@/services/trip.service';
import {
  addToWishlist,
  createOwnWishlistEntry,
  removeFromWishlist,
  replaceWishlistEntry,
} from '@/services/wishlist.service';

/* Interfaces / Types */

/** Ergebnis einer Wishlist-Action; ohne `error` hat alles geklappt. */
export interface WishlistActionResult {
  error?: string;
}

/** Zustand des Wishlist-Formulars zwischen zwei Absendevorgängen (`useActionState`). */
export interface WishlistFormState {
  /** Gespeichert; das Formular ruft `onSuccess` auf. */
  success?: boolean;
  /** Formularweiter Fehler, z. B. Datenbank nicht erreichbar. */
  error?: string;
  /** Fehler je Feld aus der Prüfung auf dem Server. */
  fieldErrors?: Partial<Record<keyof WishlistFormInput, string>>;
}

/* Constants */

/** Meldung, wenn für einen Eintrag noch Reisen geplant sind (Phase 11). */
const WISHLIST_ENTRY_HAS_TRIPS = 'Für dieses Ziel sind noch Reisen geplant.';

/* Functions */

/** Verletzt ein Löschen einen Fremdschlüssel (Postgres-Code 23503)? */
function isForeignKeyViolation(error: unknown): boolean {
  // Drizzle verpackt den Fehler des Treibers in `cause`
  const candidate = error as { code?: string; cause?: { code?: string } } | null;
  return candidate?.code === '23503' || candidate?.cause?.code === '23503';
}

/** Erste Meldung je Feld aus einer fehlgeschlagenen Prüfung mit `wishlistFormSchema`. */
function toFieldErrors(
  fieldErrors: Partial<Record<string, string[]>>,
): WishlistFormState['fieldErrors'] {
  return Object.fromEntries(
    Object.entries(fieldErrors).map(([field, messages]) => [field, messages?.[0]]),
  );
}

/* Actions */

/**
 * Merkt ein Reiseziel aus dem Katalog in der Wishlist des angemeldeten Benutzers.
 *
 * @remarks
 * Ist das Ziel schon gemerkt, bleibt es bei einem Eintrag (siehe `addToWishlist`).
 *
 * @param destinationId - ID des Reiseziels
 * @returns Fehlermeldung, falls das Speichern nicht geklappt hat
 */
export async function addDestinationToWishlist(
  destinationId: number,
): Promise<WishlistActionResult> {
  const user = await requireUser('/destinations');

  try {
    const entry = await addToWishlist(destinationId, user.id);
    if (!entry) return { error: 'Dieses Reiseziel gibt es nicht mehr.' };
  } catch (error) {
    console.error(error);
    return { error: 'Das Reiseziel konnte nicht gemerkt werden. Bitte versuche es erneut.' };
  }

  // Vor „Zur Wishlist“ auf der Detailseite:
  // revalidatePath('/destinations');
  // 'layout': Katalog und alle Detailseiten unter /destinations
  revalidatePath('/destinations', 'layout');
  revalidatePath('/wishlist');
  return {};
}

/**
 * Entfernt einen Eintrag aus der Wishlist des angemeldeten Benutzers.
 *
 * @remarks
 * Gelöscht wird nur, wenn der Eintrag diesem Benutzer gehört
 * (`removeFromWishlist` filtert nach `userId`) – eine fremde ID bewirkt nichts.
 * Im Katalog wird das Ziel danach wieder als „Zur Wishlist“ angezeigt.
 *
 * @param id - ID des Wishlist-Eintrags
 * @returns Fehlermeldung, falls das Entfernen nicht geklappt hat
 */
export async function removeWishlistEntry(id: number): Promise<WishlistActionResult> {
  const user = await requireUser('/wishlist');

  try {
    // Ab Phase 11: Einträge mit geplanten Reisen bleiben (verständliche Meldung statt Datenbankfehler)
    if (await hasTripsForWishlistEntry(id, user.id)) return { error: WISHLIST_ENTRY_HAS_TRIPS };
    const removed = await removeFromWishlist(id, user.id);
    if (!removed) return { error: 'Dieser Eintrag ist nicht mehr in deiner Wishlist.' };
  } catch (error) {
    // Reise zwischen Prüfung und Löschen angelegt: Der Fremdschlüssel verhindert das Löschen
    if (isForeignKeyViolation(error)) return { error: WISHLIST_ENTRY_HAS_TRIPS };
    console.error(error);
    return { error: 'Der Eintrag konnte nicht entfernt werden. Bitte versuche es erneut.' };
  }

  revalidatePath('/wishlist');
  revalidatePath('/destinations');
  return {};
}

/**
 * Legt einen eigenen Wishlist-Eintrag ohne Katalog-Bezug an („Ziel hinzufügen“).
 *
 * @remarks
 * Prüft die Rohwerte aus dem Formular mit demselben `wishlistFormSchema` wie
 * React Hook Form im Browser – dort lässt sich die Prüfung umgehen, hier nicht.
 * Fehler gehen als `fieldErrors` zurück und erscheinen an den Feldern.
 *
 * Kein `redirect`: Der Dialog im Header (Layout) bliebe sonst offen. Das
 * Formular schließt ihn bei `success` und führt dann zur Wishlist.
 *
 * @param _previous - Vorheriger Zustand (von `useActionState`, hier nicht gebraucht)
 * @param input - Rohwerte des Formulars (Tags noch als Text)
 * @returns Erfolg oder Fehler für das Formular
 */
export async function createWishlistEntry(
  _previous: WishlistFormState,
  input: WishlistFormInput,
): Promise<WishlistFormState> {
  const user = await requireUser('/wishlist');

  const parsed = wishlistFormSchema.safeParse(input);
  if (!parsed.success) {
    return { fieldErrors: toFieldErrors(parsed.error.flatten().fieldErrors) };
  }

  try {
    await createOwnWishlistEntry(parsed.data, user.id);
  } catch (error) {
    console.error(error);
    return { error: 'Der Eintrag konnte nicht gespeichert werden. Bitte versuche es erneut.' };
  }

  revalidatePath('/wishlist');
  return { success: true };
}

/**
 * Speichert die geänderten Felder eines Wishlist-Eintrags („Bearbeiten“).
 *
 * @remarks
 * Die ID kommt nicht aus dem Formular, sondern wird im Client mit `bind`
 * vorab gebunden (`editWishlistEntry.bind(null, id)`); `useActionState` ruft die
 * gebundene Funktion dann wie gewohnt mit Zustand und Werten auf.
 *
 * Wie beim Anlegen prüft der Server die Rohwerte erneut mit
 * `wishlistFormSchema`. Gespeichert wird mit `replaceWishlistEntry`
 * (`PUT`-Semantik), damit eine geleerte Höchstdauer wirklich entfällt – und nur,
 * wenn der Eintrag dem angemeldeten Benutzer gehört.
 *
 * @param id - ID des Eintrags (per `bind` gebunden)
 * @param _previous - Vorheriger Zustand (von `useActionState`, hier nicht gebraucht)
 * @param input - Rohwerte des Formulars (Tags noch als Text)
 * @returns Erfolg oder Fehler für das Formular
 */
export async function editWishlistEntry(
  id: number,
  _previous: WishlistFormState,
  input: WishlistFormInput,
): Promise<WishlistFormState> {
  const user = await requireUser('/wishlist');

  const parsed = wishlistFormSchema.safeParse(input);
  if (!parsed.success) {
    return { fieldErrors: toFieldErrors(parsed.error.flatten().fieldErrors) };
  }

  try {
    const entry = await replaceWishlistEntry(id, user.id, parsed.data);
    if (!entry) return { error: 'Dieser Eintrag ist nicht mehr in deiner Wishlist.' };
  } catch (error) {
    console.error(error);
    return { error: 'Die Änderungen konnten nicht gespeichert werden. Bitte versuche es erneut.' };
  }

  revalidatePath('/wishlist');
  return { success: true };
}
