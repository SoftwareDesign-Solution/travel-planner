/** GET /api/wishlist/export – Wishlist als JSON exportieren. */

/* Imports */
import { defineHandler, getQuery } from 'nuxt/server';

import { getWishlist } from '../../services/wishlist.service';

/* Handler */
export default defineHandler(async (event) => {
  const { userId } = getQuery(event);
  return getWishlist(Number(userId));
});
