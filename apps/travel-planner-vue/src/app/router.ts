/**
 * Router – Routen der Anwendung mit Vue Router.
 *
 * @remarks
 * `createWebHistory` nutzt echte URLs (Browser-History), damit Detailseiten direkt
 * aufrufbar sind; `createMemoryHistory` wäre nur für Tests/SSR. Das `MainLayout`
 * ist Layout-Route und rendert die Seiten über `<RouterView />`. Die Seiten werden
 * per `() => import()` erst bei Bedarf geladen (Code-Splitting).
 */

/* Imports */
import { createRouter, createWebHistory } from 'vue-router';

import MainLayout from '@/app/layouts/MainLayout.vue';

/* Router */
export const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      component: MainLayout,
      children: [
        // Startseite führt in den Katalog
        { path: '', redirect: '/destinations' },
        {
          path: 'destinations',
          name: 'destinations',
          component: () => import('@/features/destinations/pages/DestinationsPage.vue'),
        },
        {
          path: 'destinations/:slug',
          name: 'destination-detail',
          component: () => import('@/features/destinations/pages/DestinationDetailPage.vue'),
        },
        // Catch-all: alle übrigen Adressen (React: `path: '*'`); muss als letzte Route stehen
        {
          path: ':pathMatch(.*)*',
          name: 'not-found',
          component: () => import('@/app/pages/NotFoundPage.vue'),
        },
      ],
    },
  ],
});
