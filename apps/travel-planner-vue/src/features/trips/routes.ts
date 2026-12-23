/**
 * Trips-Routen – geplante Reisen, nur mit Anmeldung.
 *
 * @remarks
 * Wie bei der Wishlist: Die Seite wird per `() => import()` erst bei Bedarf
 * geladen, den Schutz übernimmt der Auth-Guard über `meta.requiresAuth`.
 */

/* Imports */
import type { RouteRecordRaw } from 'vue-router';

/* Routes */
export const tripsRoutes: RouteRecordRaw[] = [
  {
    path: 'trips',
    name: 'trips',
    component: () => import('./pages/TripsPage.vue'),
    meta: { requiresAuth: true },
  },
];
