/**
 * Auth-Routen – Login und Registrierung, ohne Header.
 *
 * @remarks
 * Die Seiten werden per `lazy` geladen und bringen ihr `AuthLayout` selbst mit.
 *
 * @workshop react-advanced
 */

/* Imports */
import type { RouteObject } from 'react-router';

/* Routes */
export const authRoutes: RouteObject[] = [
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
];
