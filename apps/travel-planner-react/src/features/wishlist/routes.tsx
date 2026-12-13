/**
 * Wishlist-Routen – persönliche Wishlist, nur mit Anmeldung.
 *
 * @remarks
 * Die Seiten werden per `lazy` geladen. Den Schutz übernimmt `ProtectedRoutes` im
 * Router; diese Datei kennt nur die Pfade.
 *
 * @workshop react-advanced
 */

/* Imports */
import type { RouteObject } from 'react-router';

/* Routes */
export const wishlistRoutes: RouteObject[] = [
  {
    path: 'wishlist',
    lazy: {
      Component: async () => (await import('./pages/WishlistPage')).WishlistPage,
    },
  },
];
