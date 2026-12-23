/**
 * Trip-Service – liest und ändert die geplanten Reisen des angemeldeten Benutzers.
 *
 * @remarks
 * Vertrag mit json-server-auth (`/trips*: 600`, nur eigene Einträge), wie beim
 * Wishlist-Service:
 * - `GET /trips?userId=<id>` → `Trip[]`; ohne eigenen Eintrag antwortet
 *   json-server-auth mit 403 statt mit einer leeren Liste.
 * - `GET /trips/:id` → `Trip`; eine fremde Reise liefert 403 und wird wie eine
 *   nicht vorhandene behandelt (`null`).
 * - `POST /trips` → 201 mit der angelegten Reise; der Body muss die `userId`
 *   des angemeldeten Benutzers enthalten.
 * - `PUT /trips/:id` → die ersetzte Reise (Bearbeiten-Formular).
 * - `DELETE /trips/:id` → leeres Objekt.
 *
 * Eigentümerprüfung beim Anlegen: Der Service lädt den Wishlist-Eintrag selbst
 * (`GET /wishlist/:id`, ebenfalls `600`), statt den Kartendaten des Aufrufers zu
 * vertrauen. Gehört er nicht dem Benutzer oder gibt es ihn nicht mehr, wird
 * keine Reise angelegt. Die Kartendaten werden kopiert (flaches Modell, siehe
 * `trip.schema.ts`).
 */

/* Imports */
import { z } from 'zod';

import { type CreateTrip, type Trip, type TripFormValues, tripSchema } from '@/schemas/trip.schema';
import { type Wishlist, wishlistSchema } from '@/schemas/wishlist.schema';
import { apiClient, ApiError } from '@/services/api-client';
import { API_ENDPOINTS } from '@/services/endpoints';

/* Constants */
const tripListSchema = z.array(tripSchema);

/** Meldung, wenn das Ziel nicht (mehr) zur eigenen Wishlist gehört. */
export const WISHLIST_ENTRY_NOT_FOUND = 'Dieses Ziel gibt es in deiner Wishlist nicht mehr.';

/** Meldung, wenn eine Reise nicht (mehr) vorhanden ist. */
export const TRIP_NOT_FOUND = 'Diese Reise gibt es nicht mehr.';

/* Functions */

/** 403 (fremd) und 404 (gelöscht) gelten als „nicht vorhanden“. */
function isNotFound(error: unknown): boolean {
  return error instanceof ApiError && (error.status === 403 || error.status === 404);
}

/**
 * Erzeugt aus einem Wishlist-Eintrag und den Formularwerten eine neue Reise.
 *
 * @param entry - Wishlist-Eintrag des Benutzers
 * @param values - Geprüfte Formularwerte
 * @returns Reise ohne `id`, mit Kopie der Kartendaten
 */
export function toTrip(entry: Wishlist, values: TripFormValues): CreateTrip {
  return {
    userId: entry.userId,
    wishlistId: entry.id,
    title: entry.title,
    country: entry.country,
    tags: entry.tags,
    imageUrl: entry.imageUrl,
    price: entry.price,
    duration: entry.duration,
    durationMax: entry.durationMax,
    startDate: values.startDate,
    endDate: values.endDate,
    notes: values.notes,
  };
}

/**
 * Lädt alle Reisen eines Benutzers.
 *
 * @param userId - ID des angemeldeten Benutzers
 * @returns Reisen des Benutzers; leere Liste, wenn noch keine geplant ist
 */
export async function getTrips(userId: number): Promise<Trip[]> {
  try {
    const { data } = await apiClient.get<unknown>(API_ENDPOINTS.trips.list, {
      params: { userId },
    });
    return tripListSchema.parse(data);
  } catch (error) {
    // json-server-auth: 403, solange der Benutzer keine eigene Reise hat
    if (error instanceof ApiError && error.status === 403) return [];
    throw error;
  }
}

/**
 * Lädt eine einzelne Reise.
 *
 * @param id - ID der Reise
 * @returns Reise oder `null`, wenn es sie nicht gibt oder sie einem anderen Benutzer gehört
 */
export async function getTrip(id: number): Promise<Trip | null> {
  try {
    const { data } = await apiClient.get<unknown>(API_ENDPOINTS.trips.detail(id));
    return tripSchema.parse(data);
  } catch (error) {
    if (isNotFound(error)) return null;
    throw error;
  }
}

/**
 * Prüft, ob für einen Wishlist-Eintrag Reisen geplant sind.
 *
 * @param wishlistId - ID des Wishlist-Eintrags
 * @param userId - ID des angemeldeten Benutzers
 * @returns `true`, wenn mindestens eine Reise auf den Eintrag verweist
 */
export async function hasTripsForWishlistEntry(
  wishlistId: number,
  userId: number,
): Promise<boolean> {
  try {
    const { data } = await apiClient.get<unknown>(API_ENDPOINTS.trips.list, {
      params: { userId, wishlistId },
    });
    return tripListSchema.parse(data).length > 0;
  } catch (error) {
    if (error instanceof ApiError && error.status === 403) return false;
    throw error;
  }
}

/**
 * Plant eine Reise zu einem Ziel aus der eigenen Wishlist.
 *
 * @param values - Geprüfte Formularwerte (mit `wishlistId`)
 * @returns Die angelegte Reise mit eigener `id`
 * @throws {ApiError} Status 404, wenn der Wishlist-Eintrag nicht dem Benutzer gehört
 */
export async function createTrip(values: TripFormValues): Promise<Trip> {
  let entry: Wishlist;
  try {
    // Eigentümerprüfung: json-server-auth liefert nur eigene Einträge (sonst 403)
    const { data } = await apiClient.get<unknown>(API_ENDPOINTS.wishlist.detail(values.wishlistId));
    entry = wishlistSchema.parse(data);
  } catch (error) {
    if (isNotFound(error)) throw new ApiError(WISHLIST_ENTRY_NOT_FOUND, 404);
    throw error;
  }

  const { data } = await apiClient.post<unknown>(API_ENDPOINTS.trips.list, toTrip(entry, values));
  return tripSchema.parse(data);
}

/**
 * Speichert Zeitraum und Notizen einer Reise.
 *
 * @remarks
 * `PUT` mit der vollständigen Reise: So verschwinden geleerte Notizen wirklich
 * (wie beim Bearbeiten der Wishlist). Ziel und Besitzer bleiben unverändert.
 *
 * @param trip - Vorhandene Reise
 * @param values - Geprüfte Formularwerte
 * @returns Die gespeicherte Reise
 * @throws {ApiError} Status 404, wenn die Reise nicht (mehr) dem Benutzer gehört
 */
export async function updateTrip(trip: Trip, values: TripFormValues): Promise<Trip> {
  const changed: Trip = {
    ...trip,
    startDate: values.startDate,
    endDate: values.endDate,
    notes: values.notes,
  };
  try {
    const { data } = await apiClient.put<unknown>(API_ENDPOINTS.trips.detail(trip.id), changed);
    return tripSchema.parse(data);
  } catch (error) {
    if (isNotFound(error)) throw new ApiError(TRIP_NOT_FOUND, 404);
    throw error;
  }
}

/**
 * Löscht eine Reise; das Ziel bleibt in der Wishlist.
 *
 * @param id - ID der Reise
 */
export async function deleteTrip(id: number): Promise<void> {
  await apiClient.delete(API_ENDPOINTS.trips.detail(id));
}
