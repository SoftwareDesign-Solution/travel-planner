/**
 * Router – Routen der Anwendung im Data Mode von React Router.
 *
 * @remarks
 * `createBrowserRouter` definiert die Routen außerhalb der Komponenten,
 * `RouterProvider` in `main.tsx` rendert sie. Das Layout rendert die Seiten über
 * `<Outlet />`. Die Variante mit `<BrowserRouter>` (Declarative Mode) steht in `App.tsx`.
 */

/* Imports */
import { createBrowserRouter, Navigate } from 'react-router';

import { DestinationDetailPage, DestinationsPage } from '@/features/destinations';

import { MainLayout } from './layouts/MainLayout';
import { NotFoundPage } from './pages/NotFoundPage';

/* Router */
export const router = createBrowserRouter([
  {
    path: '/',
    Component: MainLayout,
    children: [
      // Startseite ist der Katalog
      { index: true, element: <Navigate to="/destinations" replace /> },
      { path: 'destinations', Component: DestinationsPage },
      { path: 'destinations/:slug', Component: DestinationDetailPage },
      // Alle übrigen URLs (z. B. /wishlist bis Phase 8)
      { path: '*', Component: NotFoundPage },
    ],
  },
]);
