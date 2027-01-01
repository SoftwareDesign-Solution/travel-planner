/**
 * DELETE /api/wishlist/:id – einen Eintrag aus der eigenen Wishlist entfernen.
 *
 * @workshop nuxt
 * @exercise nuxt/11.2 CRUD-Funktionen für die Wishlist implementieren\Wishlist-API erstellen
 */

/* Imports */
import { createError, defineHandler, getRouterParam, setResponseStatus } from 'nuxt/server';

/** @exercise-begin nuxt/17.1 Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen\Wishlist absichern */
/** @solution-start */
/** @solution-end */
/** @exercise-starter
import { getTestUser } from '../../services/auth.service';
*/
/** @exercise-end */
/** @exercise-begin nuxt/17.4 Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen\Löschen absichern */
/** @solution-start */
import { hasTripsForWishlistEntry } from '../../services/trip.service';
/** @solution-end */
/** @exercise-end */
import { removeFromWishlist } from '../../services/wishlist.service';
/** @exercise-begin nuxt/17.4 Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen\Löschen absichern */
/** @solution-start */

/* Constants */
const HAS_TRIPS = 'Für dieses Ziel sind noch Reisen geplant.';

/* Functions */

/** Verletzt ein Löschen einen Fremdschlüssel (Postgres-Code 23503)? */
function isForeignKeyViolation(error: unknown): boolean {
  // Drizzle verpackt den Fehler des Treibers in `cause`
  const candidate = error as { code?: string; cause?: { code?: string } } | null;
  return candidate?.code === '23503' || candidate?.cause?.code === '23503';
}
/** @solution-end */
/** @exercise-end */

/* Handler */
export default defineHandler(async (event) => {
  /** @exercise-begin nuxt/17.1 Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen\Wishlist absichern */
  /** @solution-start */
  const { user } = await requireUserSession(event);
  /** @solution-end */
  /** @exercise-starter
  const user = await getTestUser();
  */
  /** @exercise-end */
  const id = Number(getRouterParam(event, 'id'));

  /** @exercise-begin nuxt/17.4 Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen\Löschen absichern */
  /** @solution-start */
  if (Number.isInteger(id) && (await hasTripsForWishlistEntry(id, user.id))) {
    throw createError({ status: 409, message: HAS_TRIPS });
  }

  let removed: boolean;
  try {
    removed = Number.isInteger(id) && (await removeFromWishlist(id, user.id));
  } catch (error) {
    // Die Reise kam erst nach der Prüfung dazu
    if (isForeignKeyViolation(error)) throw createError({ status: 409, message: HAS_TRIPS });
    throw error;
  }
  /** @solution-end */
  /** @exercise-starter
  const removed = Number.isInteger(id) && (await removeFromWishlist(id, user.id));
  */
  /** @exercise-end */
  if (!removed) {
    throw createError({
      status: 404,
      message: 'Dieser Eintrag ist nicht mehr in deiner Wishlist.',
    });
  }

  setResponseStatus(event, 204);
  return null;
});
