/**
 * Destinations-Routen – Katalog und Detailseite.
 *
 * @remarks
 * Die Seiten werden per `() => import()` erst beim Aufruf geladen (eigener Chunk
 * je Seite). Weil die Barrel-Datei damit keine Seiten statisch importiert, landen
 * sie nicht im Haupt-Bundle. Eingebunden werden die Routen im `MainLayout`.
 */

/* Imports */
import type { RouteRecordRaw } from 'vue-router';

/* Routes */
export const destinationRoutes: RouteRecordRaw[] = [
  {
    path: 'destinations',
    name: 'destinations',
    component: () => import('./pages/DestinationsPage.vue'),
  },
  {
    path: 'destinations/:slug',
    name: 'destination-detail',
    component: () => import('./pages/DestinationDetailPage.vue'),
  },
];
