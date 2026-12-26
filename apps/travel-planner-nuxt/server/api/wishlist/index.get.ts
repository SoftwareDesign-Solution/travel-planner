/**
 * GET /api/wishlist – die Wishlist des angemeldeten Benutzers.
 *
 * @remarks
 * `requireUserSession` antwortet ohne Sitzung mit `401`. Die Benutzer-ID kommt
 * aus der Sitzung, nie aus der Anfrage – fremde Wishlists sind so nicht
 * erreichbar (React/Vue: Regel `600` von json-server-auth, Next.js:
 * `requireUser` in der Seite).
 *
 * Ab Kapitel 24 filtert die Route auf dem Server: Suchtext, Saison, Tags und
 * Sortierung kommen als Suchparameter (`?search=see&season=Sommer`), dieselben
 * wie in der Adresse der Seite. `getValidatedQuery` prüft sie mit dem Zod-Schema
 * und lehnt ungültige Werte mit `400` ab. Ohne Parameter liefert die Route
 * alle Einträge, sortiert nach Name.
 */

/* Imports */
// Vor der Filterung auf dem Server:
// import { defineHandler } from 'nuxt/server';
import { defineHandler, getValidatedQuery } from 'nuxt/server';

import { wishlistSearchSchema } from '#shared/schemas/wishlist-search.schema';

// Vor der Filterung auf dem Server:
// import { getWishlist } from '../../services/wishlist.service';
import { searchWishlist } from '../../services/wishlist.service';

/* Handler */
export default defineHandler(async (event) => {
  const { user } = await requireUserSession(event);
  // Vor der Filterung auf dem Server:
  // return getWishlist(user.id);
  const filter = await getValidatedQuery(event, wishlistSearchSchema);
  return searchWishlist(user.id, filter);
});
