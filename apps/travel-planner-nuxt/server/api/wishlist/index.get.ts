/**
 * GET /api/wishlist – die Wishlist des angemeldeten Benutzers.
 *
 * @remarks
 * `requireUserSession` antwortet ohne Sitzung mit `401`. Die Benutzer-ID kommt
 * aus der Sitzung, nie aus der Anfrage – fremde Wishlists sind so nicht
 * erreichbar (React/Vue: Regel `600` von json-server-auth, Next.js:
 * `requireUser` in der Seite).
 *
 * Liefert immer die ganze Liste, z. B. für Zähler, Tag-Auswahl und die
 * Merken-Buttons im Katalog. Gefiltert und seitenweise antwortet
 * `GET /api/wishlist/search` (vor der Pagination filterte diese Route selbst).
 */

/* Imports */
// Vor der Pagination: Filterung in dieser Route, jetzt in search.get.ts
// import { defineHandler, getValidatedQuery } from 'nuxt/server';
// import { wishlistSearchSchema } from '#shared/schemas/wishlist-search.schema';
// import { searchWishlist } from '../../services/wishlist.service';
import { defineHandler } from 'nuxt/server';

import { getWishlist } from '../../services/wishlist.service';

/* Handler */
export default defineHandler(async (event) => {
  const { user } = await requireUserSession(event);
  // Vor der Pagination:
  // const filter = await getValidatedQuery(event, wishlistSearchSchema);
  // return searchWishlist(user.id, filter);
  return getWishlist(user.id);
});
