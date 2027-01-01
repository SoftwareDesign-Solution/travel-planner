/**
 * GET /api/wishlist – die ganze Wishlist des Benutzers.
 *
 * @workshop nuxt
 * @exercise nuxt/11.2 CRUD-Funktionen für die Wishlist implementieren\Wishlist-API erstellen
 */

/* Imports */
import { defineHandler } from 'nuxt/server';

/** @exercise-begin nuxt/17.1 Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen\Wishlist absichern */
/** @solution-start */
/** @solution-end */
/** @exercise-starter
import { getTestUser } from '../../services/auth.service';
*/
/** @exercise-end */
import { getWishlist } from '../../services/wishlist.service';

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
  return getWishlist(user.id);
});
