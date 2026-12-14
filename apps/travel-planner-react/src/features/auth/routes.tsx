/**
 * Auth-Routen – Login und Registrierung, ohne Header.
 *
 * @remarks
 * Das `AuthLayout` ist eine Layout-Route; die Seiten werden per `lazy` geladen.
 *
 * @workshop react-advanced
 */

/* Imports */
import type { RouteObject } from 'react-router';

import { AuthLayout } from './layouts/AuthLayout';

/* Routes */
// Vor der Layout-Route: Seiten brachten ihr AuthLayout selbst mit
// export const authRoutes: RouteObject[] = [
//   {
//     path: 'login',
//     lazy: {
//       Component: async () => (await import('./pages/LoginPage')).LoginPage,
//     },
//   },
//   {
//     path: 'register',
//     lazy: {
//       Component: async () => (await import('./pages/RegisterPage')).RegisterPage,
//     },
//   },
// ];

// AuthLayout als Layout-Route ohne eigenen Pfad (wie MainLayout): Login und
// Registrierung werden in dessen <Outlet /> gerendert. `/logout` steht daneben:
// ohne Layout, meldet ab und leitet zum Katalog weiter.
export const authRoutes: RouteObject[] = [
  {
    path: 'logout',
    lazy: {
      Component: async () => (await import('./pages/LogoutPage')).LogoutPage,
    },
  },
  {
    Component: AuthLayout,
    children: [
      {
        path: 'login',
        lazy: {
          Component: async () => (await import('./pages/LoginPage')).LoginPage,
        },
      },
      {
        path: 'register',
        lazy: {
          Component: async () => (await import('./pages/RegisterPage')).RegisterPage,
        },
      },
    ],
  },
];
