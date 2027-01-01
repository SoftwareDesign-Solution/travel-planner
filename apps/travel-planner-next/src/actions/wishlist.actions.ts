/**
 * Wishlist-Actions – Server Actions für die persönliche Wishlist.
 *
 * @remarks
 * Jede Action liest den Benutzer selbst aus der Sitzung (`verifySession`) und
 * nimmt keine Benutzer-ID vom Client an – sonst könnte jeder für fremde Konten
 * speichern. Nach einer Änderung markiert `revalidatePath` Katalog und
 * Wishlist als veraltet; Next.js rendert die aktuelle Seite neu, die Karte zeigt
 * danach „In deiner Wishlist“.
 *
 * React-App zum Vergleich: Thunk `addDestinationToWishlist` im Wishlist-Slice,
 * der neue Eintrag landet im Store (Reset beim Abmelden). Hier gibt es keinen
 * Zustand im Browser, den man zurücksetzen müsste.
 *
 * @workshop next
 * @exercise next/10.2 CRUD-Funktionen für die Wishlist implementieren\Server Actions erstellen
 */

'use server';

/* Imports */
/** @exercise-begin next/12.3 Wishlist nach Änderungen aktualisieren\Wishlist gezielt aktualisieren */
/** @solution-start */
import { updateTag } from 'next/cache';
/** @solution-end */
/** @exercise-starter
import { revalidatePath } from 'next/cache';
*/
/** @exercise-end */
/** @exercise-begin next/11.1 Formular für eigene Ziele mit Validierung erstellen\Eigenes Ziel anlegen */
/** @solution-start */
import { z } from 'zod';
/** @solution-end */
/** @exercise-end */

/** @exercise-begin next/23 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen */
/** @solution-start */
import type {
  SuggestionDetails,
  SuggestionExtras,
  WishlistDetails,
} from '@/schemas/destination-details.schema';

/** @solution-end */
/** @exercise-end */
import { verifySession } from '@/lib/session';
/** @exercise-begin next/23 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen */
/** @solution-start */
import { suggestionExtrasSchema } from '@/schemas/destination-details.schema';
/** @solution-end */
/** @exercise-end */
/** @exercise-begin next/11.1 Formular für eigene Ziele mit Validierung erstellen\Eigenes Ziel anlegen */
/** @solution-start */
import { type WishlistFormInput, wishlistFormSchema } from '@/schemas/wishlist.schema';
/** @solution-end */
/** @exercise-end */
/** @exercise-begin next/17.3 Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen\Löschen absichern */
/** @solution-start */
import { hasTripsForWishlistEntry } from '@/services/trip.service';
/** @solution-end */
/** @exercise-end */
/** @exercise-begin next/23 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen */
/** @solution-start */
import { findPlaceImages, searchImage } from '@/services/wikimedia.service';
/** @solution-end */
/** @exercise-end */
/** @exercise-begin next/11.1 Formular für eigene Ziele mit Validierung erstellen\Eigenes Ziel anlegen */
/** @solution-start */
import {
  addToWishlist,
  createOwnWishlistEntry,
  removeFromWishlist,
  replaceWishlistEntry,
} from '@/services/wishlist.service';
/** @solution-end */
/** @exercise-starter
import { addToWishlist, removeFromWishlist } from '@/services/wishlist.service';
*/
/** @exercise-end */

/* Interfaces / Types */

/** Ergebnis einer Wishlist-Action; ohne `error` hat alles geklappt. */
export interface WishlistActionResult {
  error?: string;
}

/** @exercise-begin next/11.1 Formular für eigene Ziele mit Validierung erstellen\Eigenes Ziel anlegen */
/** @solution-start */
/** Zustand des Wishlist-Formulars zwischen zwei Absendevorgängen (`useActionState`). */
export interface WishlistFormState {
  /** Gespeichert; das Formular ruft `onSuccess` auf. */
  success?: boolean;
  /** Formularweiter Fehler, z. B. Datenbank nicht erreichbar. */
  error?: string;
  /** Fehler je Feld aus der Prüfung auf dem Server. */
  fieldErrors?: Partial<Record<keyof WishlistFormInput, string>>;
}

/** @solution-end */
/** @exercise-end */
/** @exercise-begin next/17.3 Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen\Löschen absichern */
/** @solution-start */
/* Constants */

/** Meldung, wenn für einen Eintrag noch Reisen geplant sind. */
const WISHLIST_ENTRY_HAS_TRIPS = 'Für dieses Ziel sind noch Reisen geplant.';

/** @exercise-begin next/23 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen */
/** @solution-start */
/** So lange darf die Bildsuche das Speichern höchstens aufhalten. */
const HIGHLIGHT_IMAGES_TIMEOUT_MS = 10_000;

/** Breite der Bilder für die Höhepunkte; die Karten sind klein. */
const HIGHLIGHT_IMAGE_WIDTH = 500;

/** @solution-end */
/** @exercise-end */
/** @solution-end */
/** @exercise-end */
/* Functions */

/** @exercise-begin next/17.3 Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen\Löschen absichern */
/** @solution-start */
/** Verletzt ein Löschen einen Fremdschlüssel (Postgres-Code 23503)? */
function isForeignKeyViolation(error: unknown): boolean {
  // Drizzle verpackt den Fehler des Treibers in `cause`
  const candidate = error as { code?: string; cause?: { code?: string } } | null;
  return candidate?.code === '23503' || candidate?.cause?.code === '23503';
}

/** @solution-end */
/** @exercise-end */
/** @exercise-begin next/11.1 Formular für eigene Ziele mit Validierung erstellen\Eigenes Ziel anlegen */
/** @solution-start */
/** Erste Meldung je Feld aus einer fehlgeschlagenen Prüfung mit `wishlistFormSchema`. */
function toFieldErrors(
  fieldErrors: Partial<Record<string, string[]>>,
): WishlistFormState['fieldErrors'] {
  return Object.fromEntries(
    Object.entries(fieldErrors).map(([field, messages]) => [field, messages?.[0]]),
  );
}

/** @solution-end */
/** @exercise-end */
/** @exercise-begin next/23 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen */
/** @solution-start */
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

/** @solution-end */
/** @exercise-end */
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
  /** @exercise-begin next/16.2 Persönlichen Bereich des Travel Planners schützen\Nach der Anmeldung zurückkehren */
  /** @solution-start */
  const { userId } = await verifySession('/destinations');
  /** @solution-end */
  /** @exercise-starter
  const { userId } = await verifySession();
  */
  /** @exercise-end */

  try {
    const entry = await addToWishlist(destinationId, userId);
    if (!entry) return { error: 'Dieses Reiseziel gibt es nicht mehr.' };
  } catch (error) {
    console.error(error);
    return { error: 'Das Reiseziel konnte nicht gemerkt werden. Bitte versuche es erneut.' };
  }

  /** @exercise-begin next/12.3 Wishlist nach Änderungen aktualisieren\Wishlist gezielt aktualisieren */
  /** @solution-start */
  updateTag(`wishlist:${userId}`);
  /** @solution-end */
  /** @exercise-starter
  // 'layout': Katalog und alle Detailseiten unter /destinations
  revalidatePath('/destinations', 'layout');
  revalidatePath('/wishlist');
  */
  /** @exercise-end */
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
  /** @exercise-begin next/16.2 Persönlichen Bereich des Travel Planners schützen\Nach der Anmeldung zurückkehren */
  /** @solution-start */
  const { userId } = await verifySession('/wishlist');
  /** @solution-end */
  /** @exercise-starter
  const { userId } = await verifySession();
  */
  /** @exercise-end */

  try {
    /** @exercise-begin next/17.3 Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen\Löschen absichern */
    /** @solution-start */
    // Einträge mit geplanten Reisen bleiben (verständliche Meldung statt Datenbankfehler)
    if (await hasTripsForWishlistEntry(id, userId)) return { error: WISHLIST_ENTRY_HAS_TRIPS };
    /** @solution-end */
    /** @exercise-end */
    const removed = await removeFromWishlist(id, userId);
    if (!removed) return { error: 'Dieser Eintrag ist nicht mehr in deiner Wishlist.' };
  } catch (error) {
    /** @exercise-begin next/17.3 Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen\Löschen absichern */
    /** @solution-start */
    // Reise zwischen Prüfung und Löschen angelegt: Der Fremdschlüssel verhindert das Löschen
    if (isForeignKeyViolation(error)) return { error: WISHLIST_ENTRY_HAS_TRIPS };
    /** @solution-end */
    /** @exercise-end */
    console.error(error);
    return { error: 'Der Eintrag konnte nicht entfernt werden. Bitte versuche es erneut.' };
  }

  /** @exercise-begin next/12.3 Wishlist nach Änderungen aktualisieren\Wishlist gezielt aktualisieren */
  /** @solution-start */
  updateTag(`wishlist:${userId}`);
  /** @solution-end */
  /** @exercise-starter
  revalidatePath('/destinations', 'layout');
  revalidatePath('/wishlist');
  */
  /** @exercise-end */
  return {};
}

/** @exercise-begin next/11.1 Formular für eigene Ziele mit Validierung erstellen\Eigenes Ziel anlegen */
/** @solution-start */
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
  /** @exercise-begin next/16.2 Persönlichen Bereich des Travel Planners schützen\Nach der Anmeldung zurückkehren */
  /** @solution-start */
  const { userId } = await verifySession('/wishlist');
  /** @solution-end */
  /** @exercise-starter
  const { userId } = await verifySession();
  */
  /** @exercise-end */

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

  /** @exercise-begin next/12.3 Wishlist nach Änderungen aktualisieren\Wishlist gezielt aktualisieren */
  /** @solution-start */
  updateTag(`wishlist:${userId}`);
  /** @solution-end */
  /** @exercise-starter
  revalidatePath('/wishlist');
  */
  /** @exercise-end */
  return { success: true };
}

/** @solution-end */
/** @exercise-end */
/** @exercise-begin next/23 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen */
/** @solution-start */
/**
 * Speichert ein Ziel aus den KI-Vorschlägen samt Zusatzinformationen (Phase 11a).
 *
 * @remarks
 * Wie {@link createWishlistEntry}, dazu Slug und `details` für `/destinations/[slug]`.
 * Beides steht nicht im Formular, sondern wird im Client mit `bind` gebunden. Es kommt
 * damit auch aus dem Browser und wird hier geprüft; ist es unbrauchbar, wird das Ziel
 * ohne Detailseite gespeichert.
 *
 * Bilder für die Höhepunkte sucht der Server erst jetzt: Im Panel sind sie nicht zu
 * sehen, und für verworfene Vorschläge wäre die Suche umsonst.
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
  /** @exercise-begin next/16.2 Persönlichen Bereich des Travel Planners schützen\Nach der Anmeldung zurückkehren */
  /** @solution-start */
  const { userId } = await verifySession('/wishlist');
  /** @solution-end */
  /** @exercise-starter
  const { userId } = await verifySession();
  */
  /** @exercise-end */

  const parsed = wishlistFormSchema.safeParse(input);
  if (!parsed.success) {
    return { fieldErrors: toFieldErrors(z.flattenError(parsed.error).fieldErrors) };
  }

  try {
    const { slug, details } = suggestionExtrasSchema.safeParse(extras).data ?? {};
    await createOwnWishlistEntry(
      parsed.data,
      userId,
      slug && details
        ? { slug, details: await addHighlightImages(details, parsed.data.title) }
        : undefined,
    );
  } catch (error) {
    console.error(error);
    return { error: 'Der Eintrag konnte nicht gespeichert werden. Bitte versuche es erneut.' };
  }

  /** @exercise-begin next/12.3 Wishlist nach Änderungen aktualisieren\Wishlist gezielt aktualisieren */
  /** @solution-start */
  updateTag(`wishlist:${userId}`);
  /** @solution-end */
  /** @exercise-starter
  revalidatePath('/wishlist');
  */
  /** @exercise-end */
  return { success: true };
}

/** @solution-end */
/** @exercise-end */
/** @exercise-begin next/11.2 Formular für eigene Ziele mit Validierung erstellen\Einträge bearbeiten */
/** @solution-start */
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
  /** @exercise-begin next/16.2 Persönlichen Bereich des Travel Planners schützen\Nach der Anmeldung zurückkehren */
  /** @solution-start */
  const { userId } = await verifySession('/wishlist');
  /** @solution-end */
  /** @exercise-starter
  const { userId } = await verifySession();
  */
  /** @exercise-end */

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

  /** @exercise-begin next/12.3 Wishlist nach Änderungen aktualisieren\Wishlist gezielt aktualisieren */
  /** @solution-start */
  updateTag(`wishlist:${userId}`);
  /** @solution-end */
  /** @exercise-starter
  revalidatePath('/wishlist');
  */
  /** @exercise-end */
  return { success: true };
}
/** @solution-end */
/** @exercise-end */
