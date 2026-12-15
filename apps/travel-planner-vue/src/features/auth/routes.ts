/**
 * Auth-Routen – Login und Registrierung, ohne Header.
 *
 * @remarks
 * Das `AuthLayout` ist eine pfadlose Layout-Route (wie das `MainLayout`): Login
 * und Registrierung werden in dessen `<RouterView />` gerendert. Die Seiten
 * werden per `() => import()` erst bei Bedarf geladen.
 */

/* Imports */
import type { RouteRecordRaw } from 'vue-router';

import AuthLayout from './layouts/AuthLayout.vue';

/* Routes */
export const authRoutes: RouteRecordRaw[] = [
  {
    path: '/',
    component: AuthLayout,
    children: [
      {
        path: 'login',
        name: 'login',
        component: () => import('./pages/LoginPage.vue'),
      },
      {
        path: 'register',
        name: 'register',
        component: () => import('./pages/RegisterPage.vue'),
      },
    ],
  },
];
