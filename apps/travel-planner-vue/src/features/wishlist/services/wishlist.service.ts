/**
 * Wishlist-Service – liest und ändert die Wishlist des angemeldeten Benutzers.
 *
 * @remarks
 * Vertrag mit json-server-auth (`/wishlist*: 600`, nur eigene Einträge):
 * - `GET /wishlist?userId=<id>` → `Wishlist[]`. Achtung: Ohne eigenen Eintrag
 *   antwortet json-server-auth mit 403 statt mit einer leeren Liste; das wird
 *   hier als leere Wishlist behandelt. Der Filter `userId` ist nötig, sonst
 *   liefert der Server auch fremde Einträge.
 * - `POST /wishlist` → 201 mit dem angelegten `Wishlist`-Eintrag; der Body muss
 *   die `userId` des angemeldeten Benutzers enthalten. json-server kennt keine
 *   eindeutigen Felder, daher prüft `addToWishlist` vorher selbst auf Duplikate.
 * - `PATCH /wishlist/:id` → der geänderte `Wishlist`-Eintrag.
 * - `PUT /wishlist/:id` → der ersetzte Eintrag (Bearbeiten-Formular).
 * - `DELETE /wishlist/:id` → leeres Objekt, die Funktion liefert nichts zurück.
 *
 * Antworten werden mit dem Wishlist-Schema geprüft. Das Token sendet der
 * `apiClient` automatisch mit.
 */

/* Imports */
import { z } from 'zod';

import type { Destination } from '@/schemas/destination.schema';

import {
  type CreateWishlist,
  type UpdateWishlist,
  type Wishlist,
  type WishlistFormValues,
  wishlistSchema,
} from '@/schemas/wishlist.schema';
import { apiClient, ApiError } from '@/services/api-client';
import { API_ENDPOINTS } from '@/services/endpoints';

/* Constants */
const wishlistListSchema = z.array(wishlistSchema);

/* Functions */

/**
 * Erzeugt aus einem Reiseziel einen neuen Wishlist-Eintrag (vollständige Kopie).
 *
 * @param destination - Reiseziel aus dem Katalog
 * @param userId - ID des angemeldeten Benutzers
 * @returns Eintrag ohne `id`, mit `destinationId` als Verweis auf den Katalog
 */
export function toWishlistEntry(destination: Destination, userId: number): CreateWishlist {
  const { id, ...copy } = destination;
  return { ...copy, destinationId: id, userId };
}

/**
 * Lädt die Wishlist eines Benutzers.
 *
 * @param userId - ID des angemeldeten Benutzers
 * @returns Einträge des Benutzers; leere Liste, wenn noch nichts gemerkt ist
 */
export async function getWishlist(userId: number): Promise<Wishlist[]> {
  try {
    const { data } = await apiClient.get<unknown>(API_ENDPOINTS.wishlist.list, {
      params: { userId },
    });
    return wishlistListSchema.parse(data);
  } catch (error) {
    // json-server-auth: 403, solange der Benutzer keinen eigenen Eintrag hat
    if (error instanceof ApiError && error.status === 403) {
      return [];
    }
    throw error;
  }
}

/**
 * Merkt ein Reiseziel in der Wishlist.
 *
 * @param destination - Reiseziel aus dem Katalog
 * @param userId - ID des angemeldeten Benutzers
 * @returns Der angelegte Eintrag mit eigener `id` oder der schon vorhandene Eintrag
 */
/**
 * Sucht einen vorhandenen Eintrag des Benutzers für ein Reiseziel aus dem Katalog.
 *
 * @param destinationId - ID des Reiseziels im Katalog
 * @param userId - ID des angemeldeten Benutzers
 * @returns Vorhandener Eintrag oder `null`
 */
export async function findWishlistEntry(
  destinationId: number,
  userId: number,
): Promise<Wishlist | null> {
  try {
    const { data } = await apiClient.get<unknown>(API_ENDPOINTS.wishlist.list, {
      params: { userId, destinationId },
    });
    return wishlistListSchema.parse(data)[0] ?? null;
  } catch (error) {
    // json-server-auth: 403, solange der Benutzer keinen eigenen Eintrag hat
    if (error instanceof ApiError && error.status === 403) return null;
    throw error;
  }
}

export async function addToWishlist(destination: Destination, userId: number): Promise<Wishlist> {
  // Doppelte Einträge verhindern: Ist das Reiseziel schon gemerkt (z. B. aus einem
  // zweiten Tab), den vorhandenen Eintrag zurückgeben statt einen neuen anzulegen
  const existing = await findWishlistEntry(destination.id, userId);
  if (existing) return existing;

  const { data } = await apiClient.post<unknown>(
    API_ENDPOINTS.wishlist.list,
    toWishlistEntry(destination, userId),
  );
  return wishlistSchema.parse(data);
}

/**
 * Legt einen eigenen Eintrag ohne Katalog-Bezug an (über „Ziel hinzufügen“).
 *
 * @param values - Geprüfte Formularwerte
 * @param userId - ID des angemeldeten Benutzers
 * @returns Der angelegte Eintrag mit eigener `id`
 */
export async function createOwnWishlistEntry(
  values: WishlistFormValues,
  userId: number,
): Promise<Wishlist> {
  // Ohne destinationId, slug und details: eigene Einträge haben keine Detailseite
  const { data } = await apiClient.post<unknown>(API_ENDPOINTS.wishlist.list, {
    ...values,
    userId,
  });
  return wishlistSchema.parse(data);
}

/**
 * Ändert einen Wishlist-Eintrag (nur die übergebenen Felder).
 *
 * @param id - ID des Eintrags
 * @param changes - Geänderte Felder
 * @returns Der geänderte Eintrag
 */
export async function updateWishlistEntry(id: number, changes: UpdateWishlist): Promise<Wishlist> {
  const { data } = await apiClient.patch<unknown>(API_ENDPOINTS.wishlist.detail(id), changes);
  return wishlistSchema.parse(data);
}

/**
 * Ersetzt einen Wishlist-Eintrag vollständig (Bearbeiten-Formular).
 *
 * @remarks
 * `PUT` statt `PATCH`: Nur so verschwindet ein geleertes optionales Feld wie
 * `durationMax` wirklich (bei `PATCH` bleibt der alte Wert stehen, weil
 * `undefined` nicht mitgeschickt wird). json-server-auth verlangt die `userId`
 * im Body – sie ist im vollständigen Eintrag enthalten.
 *
 * @param entry - Vollständiger, geänderter Eintrag
 * @returns Der gespeicherte Eintrag
 */
export async function replaceWishlistEntry(entry: Wishlist): Promise<Wishlist> {
  const { data } = await apiClient.put<unknown>(API_ENDPOINTS.wishlist.detail(entry.id), entry);
  return wishlistSchema.parse(data);
}

/**
 * Entfernt einen Eintrag aus der Wishlist.
 *
 * @param id - ID des Eintrags
 */
export async function removeFromWishlist(id: number): Promise<void> {
  await apiClient.delete(API_ENDPOINTS.wishlist.detail(id));
}
