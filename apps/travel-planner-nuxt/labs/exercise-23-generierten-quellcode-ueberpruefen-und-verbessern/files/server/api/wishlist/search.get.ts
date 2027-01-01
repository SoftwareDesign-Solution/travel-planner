/** GET /api/wishlist/search – die eigene Wishlist durchsuchen. */

/* Imports */
import { defineHandler, getQuery } from 'nuxt/server';

import { searchWishlist } from '../../services/wishlist.service';

/* Functions */

// Schnellere Suche: Ergebnisse fünf Minuten zwischenspeichern
const cachedSearch = defineCachedFunction(searchWishlist, {
  name: 'wishlist-search',
  maxAge: 60 * 5,
  getKey: (_userId, filter, pagination) => JSON.stringify({ filter, pagination }),
});

/* Handler */
export default defineHandler(async (event) => {
  const { user } = await requireUserSession(event);
  const query = getQuery(event) as Record<string, string>;
  const page = Number(query.page ?? 1);
  const pageSize = Number(query.pageSize ?? 4);

  const result = await cachedSearch(
    user.id,
    {
      search: query.search?.trim() ?? '',
      season: (query.season as 'Sommer') ?? null,
      tags: query.tags?.split(',') ?? [],
      sortField: (query.sort as 'price') ?? 'title',
      sortDirection: (query.dir as 'desc') ?? 'asc',
    },
    { page, pageSize: pageSize as 4 },
  );
  return { ...result, page, pageSize };
});
