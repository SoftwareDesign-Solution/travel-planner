/**
 * GET /api/wishlist – die Wishlist des angemeldeten Benutzers.
 *
 * @remarks
 * `requireUserSession` antwortet ohne Sitzung mit `401`. Die Benutzer-ID kommt
 * aus der Sitzung, nie aus der Anfrage – fremde Wishlists sind so nicht
 * erreichbar (React/Vue: Regel `600` von json-server-auth, Next.js:
 * `requireUser` in der Seite).
 */

/* Imports */
import { defineHandler } from 'nuxt/server';

import { getWishlist } from '../../services/wishlist.service';

/* Handler */
export default defineHandler(async (event) => {
  const { user } = await requireUserSession(event);
  return getWishlist(user.id);
});
