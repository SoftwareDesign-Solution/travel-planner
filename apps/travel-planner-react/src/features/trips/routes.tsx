/**
 * Trips-Routen – geplante Reisen, nur mit Anmeldung.
 *
 * @remarks
 * Wie bei der Wishlist: Die Seite wird per `lazy` geladen, den Schutz übernimmt
 * `ProtectedRoutes` im Router.
 *
 * @workshop react-advanced
 */

/* Imports */
import type { RouteObject } from 'react-router';

/* Routes */
export const tripsRoutes: RouteObject[] = [
  {
    path: 'trips',
    lazy: {
      Component: async () => (await import('./pages/TripsPage')).TripsPage,
    },
  },
];
