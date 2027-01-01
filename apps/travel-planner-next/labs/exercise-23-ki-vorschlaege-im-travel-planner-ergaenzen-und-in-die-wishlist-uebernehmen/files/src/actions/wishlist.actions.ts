/** Wishlist-Actions – Server Actions für die persönliche Wishlist. */

'use server';

/* Imports */
import { updateTag } from 'next/cache';
import { z } from 'zod';

import type {
  SuggestionDetails,
  SuggestionExtras,
  WishlistDetails,
} from '@/schemas/destination-details.schema';

import { verifySession } from '@/lib/session';
import { suggestionExtrasSchema } from '@/schemas/destination-details.schema';
import { type WishlistFormInput, wishlistFormSchema } from '@/schemas/wishlist.schema';
import { hasTripsForWishlistEntry } from '@/services/trip.service';
import { findPlaceImages, searchImage } from '@/services/wikimedia.service';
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

/** Meldung, wenn für einen Eintrag noch Reisen geplant sind. */
const WISHLIST_ENTRY_HAS_TRIPS = 'Für dieses Ziel sind noch Reisen geplant.';

/** So lange darf die Bildsuche das Speichern höchstens aufhalten. */
const HIGHLIGHT_IMAGES_TIMEOUT_MS = 10_000;

/** Breite der Bilder für die Höhepunkte; die Karten sind klein. */
const HIGHLIGHT_IMAGE_WIDTH = 500;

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

/** Ergänzt die Höhepunkte um Fotos; ohne Treffer bleibt der Platz leer. */
async function addHighlightImages(
  details: SuggestionDetails,
  destinationTitle: string,
): Promise<WishlistDetails> {
  const signal = AbortSignal.timeout(HIGHLIGHT_IMAGES_TIMEOUT_MS);
  const images = await findPlaceImages(
    details.highlights.map(({ title }) => title),
    details.coordinates,
    signal,
    // Die Karten schneiden zu, dort passt auch ein Hochformat
    { town: destinationTitle, imageWidth: HIGHLIGHT_IMAGE_WIDTH, allowPortrait: true },
  );
  const highlights: WishlistDetails['highlights'] = [];
  // Was fehlt, nacheinander suchen: Gleichzeitige Suchen lehnt Wikimedia eher ab
  for (const [index, highlight] of details.highlights.entries()) {
    const imageUrl =
      images[index] ??
      (await searchImage(
        [`${highlight.title} ${destinationTitle}`, highlight.title],
        signal,
        HIGHLIGHT_IMAGE_WIDTH,
      ));
    highlights.push({ ...highlight, imageUrl });
  }
  // Ähnliche Ziele kennt die KI nicht, sie müssten aus dem Katalog stammen
  return { ...details, highlights, similarDestinationIds: [] };
}

/* Actions */

/**
 * Merkt ein Reiseziel aus dem Katalog in der Wishlist des angemeldeten Benutzers.
 *
 * @param destinationId - ID des Reiseziels
 * @returns Fehlermeldung, falls das Speichern nicht geklappt hat
 */
export async function addDestinationToWishlist(
  destinationId: number,
): Promise<WishlistActionResult> {
  const { userId } = await verifySession('/destinations');

  try {
    const entry = await addToWishlist(destinationId, userId);
    if (!entry) return { error: 'Dieses Reiseziel gibt es nicht mehr.' };
  } catch (error) {
    console.error(error);
    return { error: 'Das Reiseziel konnte nicht gemerkt werden. Bitte versuche es erneut.' };
  }

  updateTag(`wishlist:${userId}`);
  return {};
}

/**
 * Entfernt einen Eintrag aus der Wishlist des angemeldeten Benutzers.
 *
 * @param id - ID des Wishlist-Eintrags
 * @returns Fehlermeldung, falls das Entfernen nicht geklappt hat
 */
export async function removeWishlistEntry(id: number): Promise<WishlistActionResult> {
  const { userId } = await verifySession('/wishlist');

  try {
    // Einträge mit geplanten Reisen bleiben (verständliche Meldung statt Datenbankfehler)
    if (await hasTripsForWishlistEntry(id, userId)) return { error: WISHLIST_ENTRY_HAS_TRIPS };
    const removed = await removeFromWishlist(id, userId);
    if (!removed) return { error: 'Dieser Eintrag ist nicht mehr in deiner Wishlist.' };
  } catch (error) {
    // Reise zwischen Prüfung und Löschen angelegt: Der Fremdschlüssel verhindert das Löschen
    if (isForeignKeyViolation(error)) return { error: WISHLIST_ENTRY_HAS_TRIPS };
    console.error(error);
    return { error: 'Der Eintrag konnte nicht entfernt werden. Bitte versuche es erneut.' };
  }

  updateTag(`wishlist:${userId}`);
  return {};
}

/**
 * Legt einen eigenen Wishlist-Eintrag ohne Katalog-Bezug an („Ziel hinzufügen“).
 *
 * @param _previous - Vorheriger Zustand (von `useActionState`, hier nicht gebraucht)
 * @param input - Rohwerte des Formulars (Tags noch als Text)
 * @returns Erfolg oder Fehler für das Formular
 */
export async function createWishlistEntry(
  _previous: WishlistFormState,
  input: WishlistFormInput,
): Promise<WishlistFormState> {
  const { userId } = await verifySession('/wishlist');

  const parsed = wishlistFormSchema.safeParse(input);
  if (!parsed.success) {
    return { fieldErrors: toFieldErrors(z.flattenError(parsed.error).fieldErrors) };
  }

  try {
    await createOwnWishlistEntry(parsed.data, userId);
  } catch (error) {
    console.error(error);
    return { error: 'Der Eintrag konnte nicht gespeichert werden. Bitte versuche es erneut.' };
  }

  updateTag(`wishlist:${userId}`);
  return { success: true };
}

/**
 * Speichert ein Ziel aus den KI-Vorschlägen samt Zusatzinformationen.
 *
 * @param extras - Slug und Zusatzinformationen des Vorschlags (per `bind` gebunden)
 * @param _previous - Vorheriger Zustand (von `useActionState`, hier nicht gebraucht)
 * @param input - Rohwerte des Formulars (Tags noch als Text)
 * @returns Erfolg oder Fehler für das Formular
 */
export async function createSuggestedWishlistEntry(
  extras: SuggestionExtras,
  _previous: WishlistFormState,
  input: WishlistFormInput,
): Promise<WishlistFormState> {
  // Folgt in Aufgabe 23.4
  console.log(extras.slug, input.title);
  return { error: 'Dieses Ziel lässt sich noch nicht speichern.' };
}

/**
 * Speichert die geänderten Felder eines Wishlist-Eintrags („Bearbeiten“).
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
  const { userId } = await verifySession('/wishlist');

  const parsed = wishlistFormSchema.safeParse(input);
  if (!parsed.success) {
    return { fieldErrors: toFieldErrors(z.flattenError(parsed.error).fieldErrors) };
  }

  try {
    const entry = await replaceWishlistEntry(id, userId, parsed.data);
    if (!entry) return { error: 'Dieser Eintrag ist nicht mehr in deiner Wishlist.' };
  } catch (error) {
    console.error(error);
    return { error: 'Die Änderungen konnten nicht gespeichert werden. Bitte versuche es erneut.' };
  }

  updateTag(`wishlist:${userId}`);
  return { success: true };
}
