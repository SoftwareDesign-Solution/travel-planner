/**
 * GET /api/wishlist/search – die eigene Wishlist durchsuchen.
 *
 * @remarks
 * Dieselben Suchparameter wie in der Adresse der Seite. Ungültige Werte für Saison oder
 * Sortierung ergeben `400`.
 *
 * @workshop nuxt
 * @exercise nuxt/22.1 Filterung der Wishlist mit einem KI-Agenten auf den Server verlagern\Suche und Filter in die Datenbank verlagern
 */

/* Imports */
import { defineHandler, getValidatedQuery } from 'nuxt/server';

import { wishlistSearchSchema } from '#shared/schemas/wishlist-search.schema';
/** @exercise-begin nuxt/22.2 Filterung der Wishlist mit einem KI-Agenten auf den Server verlagern\Paginierung ergänzen */
/** @solution-start */
import { paginationSchema } from '#shared/utils/pagination-params';
/** @solution-end */
/** @exercise-end */

import { searchWishlist } from '../../services/wishlist.service';

/* Handler */
export default defineHandler(async (event) => {
  const { user } = await requireUserSession(event);
  const filter = await getValidatedQuery(event, wishlistSearchSchema);
  /** @exercise-begin nuxt/22.2 Filterung der Wishlist mit einem KI-Agenten auf den Server verlagern\Paginierung ergänzen */
  /** @solution-start */
  const pagination = await getValidatedQuery(event, paginationSchema);
  const result = await searchWishlist(user.id, filter, pagination);
  return { ...result, ...pagination };
  /** @solution-end */
  /** @exercise-starter
  return searchWishlist(user.id, filter);
  */
  /** @exercise-end */
});
