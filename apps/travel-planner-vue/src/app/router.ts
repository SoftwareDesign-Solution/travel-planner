/**
 * Router – Routen der Anwendung mit Vue Router.
 *
 * @remarks
 * `createWebHistory` nutzt echte URLs (Browser-History), damit Detailseiten direkt
 * aufrufbar sind; `createMemoryHistory` wäre nur für Tests/SSR. Das `MainLayout`
 * ist Layout-Route und rendert die Seiten über `<RouterView />`. Die Seiten werden
 * per `() => import()` erst bei Bedarf geladen (Code-Splitting). Login und
 * Registrierung liegen außerhalb des `MainLayout` (ohne Header) im `AuthLayout`
 * des Auth-Features (`authRoutes`). Routen mit `meta.requiresAuth` (z. B.
 * `/wishlist`) schützt der globale `authGuard`.
 */

/* Imports */
import { createRouter, createWebHistory } from 'vue-router';

import MainLayout from '@/app/layouts/MainLayout.vue';
// import { authGuard } from '@/features/auth/guards/auth.guard';
// import { authRoutes } from '@/features/auth/routes';
import { authGuard, authRoutes } from '@/features/auth';
import { destinationRoutes } from '@/features/destinations';
import { tripsRoutes } from '@/features/trips';
// import { wishlistRoutes } from '@/features/wishlist/routes';
import { wishlistRoutes } from '@/features/wishlist';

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
        // Jetzt in features/destinations/routes.ts
        // {
        //   path: 'destinations',
        //   name: 'destinations',
        //   component: () => import('@/features/destinations/pages/DestinationsPage.vue'),
        // },
        // {
        //   path: 'destinations/:slug',
        //   name: 'destination-detail',
        //   component: () => import('@/features/destinations/pages/DestinationDetailPage.vue'),
        // },
        // Katalog und Detailseite (Destinations-Feature)
        ...destinationRoutes,
        // Geschützt (`meta.requiresAuth`): ohne Anmeldung Umleitung zum Login
        ...wishlistRoutes,
        // Ab Phase 11: geplante Reisen, ebenfalls geschützt
        ...tripsRoutes,
        // Catch-all: alle übrigen Adressen (React: `path: '*'`). Vue Router sortiert nach
        // Genauigkeit, feste Pfade (auch /login im AuthLayout) gewinnen immer
        {
          path: ':pathMatch(.*)*',
          name: 'not-found',
          component: () => import('@/app/pages/NotFoundPage.vue'),
        },
      ],
    },
    // Ohne Header: Login und Registrierung im AuthLayout (Auth-Feature)
    ...authRoutes,
  ],
});

/* Guards */
// Vor jeder Navigation: geschützte Routen nur mit Anmeldung
router.beforeEach(authGuard);
