/**
 * Wishlist-Routen – persönliche Wishlist, nur mit Anmeldung.
 *
 * @remarks
 * Die Seiten werden per `() => import()` erst bei Bedarf geladen. Den Schutz
 * übernimmt der Auth-Guard im Router über `meta.requiresAuth`.
 */

/* Imports */
import type { RouteRecordRaw } from 'vue-router';

/* Routes */
export const wishlistRoutes: RouteRecordRaw[] = [
  {
    path: 'wishlist',
    name: 'wishlist',
    component: () => import('./pages/WishlistPage.vue'),
    meta: { requiresAuth: true },
  },
];
