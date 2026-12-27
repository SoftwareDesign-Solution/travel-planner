/**
 * DELETE /api/wishlist/:id – einen Eintrag aus der eigenen Wishlist entfernen.
 *
 * @remarks
 * Gelöscht wird nur, wenn der Eintrag dem angemeldeten Benutzer gehört
 * (`removeFromWishlist` filtert nach `userId`); eine fremde oder unbekannte ID
 * ergibt `404`. Bei Erfolg antwortet die Route mit `204` ohne Inhalt.
 *
 * Ab Phase 11: Hat der Eintrag geplante Reisen, antwortet die Route mit `409`
 * („Für dieses Ziel sind noch Reisen geplant.“). Der Fremdschlüssel würde das
 * Löschen ohnehin verhindern; die Prüfung vorher liefert die verständliche
 * Meldung, das Abfangen von `23503` deckt eine gleichzeitig angelegte Reise ab.
 */

/* Imports */
import { createError, defineHandler, getRouterParam, setResponseStatus } from 'nuxt/server';

import { hasTripsForWishlistEntry } from '../../services/trip.service';
import { removeFromWishlist } from '../../services/wishlist.service';

/* Constants */
const HAS_TRIPS = 'Für dieses Ziel sind noch Reisen geplant.';

/* Functions */

/** Verletzt ein Löschen einen Fremdschlüssel (Postgres-Code 23503)? */
function isForeignKeyViolation(error: unknown): boolean {
  // Drizzle verpackt den Fehler des Treibers in `cause`
  const candidate = error as { code?: string; cause?: { code?: string } } | null;
  return candidate?.code === '23503' || candidate?.cause?.code === '23503';
}

/* Handler */
export default defineHandler(async (event) => {
  const { user } = await requireUserSession(event);
  const id = Number(getRouterParam(event, 'id'));

  // Vor Phase 11: direkt löschen
  // if (!Number.isInteger(id) || !(await removeFromWishlist(id, user.id))) {
  //   throw createError({
  //     statusCode: 404,
  //     message: 'Dieser Eintrag ist nicht mehr in deiner Wishlist.',
  //   });
  // }
  if (Number.isInteger(id) && (await hasTripsForWishlistEntry(id, user.id))) {
    throw createError({ status: 409, message: HAS_TRIPS });
  }

  let removed: boolean;
  try {
    removed = Number.isInteger(id) && (await removeFromWishlist(id, user.id));
  } catch (error) {
    if (isForeignKeyViolation(error)) throw createError({ status: 409, message: HAS_TRIPS });
    throw error;
  }
  if (!removed) {
    throw createError({
      status: 404,
      message: 'Dieser Eintrag ist nicht mehr in deiner Wishlist.',
    });
  }

  setResponseStatus(event, 204);
  return null;
});
