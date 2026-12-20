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
import { addToWishlist, removeFromWishlist } from '@/services/wishlist.service';

/* Interfaces / Types */

/** Ergebnis einer Wishlist-Action; ohne `error` hat alles geklappt. */
export interface WishlistActionResult {
  error?: string;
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

  revalidatePath('/destinations');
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
    const removed = await removeFromWishlist(id, user.id);
    if (!removed) return { error: 'Dieser Eintrag ist nicht mehr in deiner Wishlist.' };
  } catch (error) {
    console.error(error);
    return { error: 'Der Eintrag konnte nicht entfernt werden. Bitte versuche es erneut.' };
  }

  revalidatePath('/wishlist');
  revalidatePath('/destinations');
  return {};
}
