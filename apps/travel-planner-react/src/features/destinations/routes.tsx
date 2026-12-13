/**
 * Destinations-Routen – Routen des Features für den Data Mode von React Router.
 *
 * @remarks
 * Die Seiten werden per `lazy` erst beim Aufruf geladen (eigener Chunk je Seite).
 * Weil die Barrel-Datei damit keine Seiten mehr statisch importiert, entsteht
 * kein Import-Kreis Barrel → Seite → Store.
 *
 * @workshop react-advanced
 */

/* Imports */
import type { RouteObject } from 'react-router';

/* Routes */
export const destinationRoutes: RouteObject[] = [
  {
    path: 'destinations',
    lazy: {
      Component: async () => (await import('./pages/DestinationsPage')).DestinationsPage,
    },
  },
  {
    path: 'destinations/:slug',
    lazy: {
      Component: async () =>
        (await import('./pages/DestinationDetailPage')).DestinationDetailPage,
    },
  },
];
