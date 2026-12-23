/**
 * Router – Routen der Anwendung im Data Mode von React Router.
 *
 * @remarks
 * `createBrowserRouter` definiert die Routen außerhalb der Komponenten,
 * `RouterProvider` in `main.tsx` rendert sie. Das Layout rendert die Seiten über
 * `<Outlet />`; Login und Registrierung liegen außerhalb des `MainLayout` (ohne
 * Header) und nutzen das `AuthLayout`. Jedes Feature liefert seine Routen; die
 * Seiten werden per `lazy` geladen. Die Variante mit `<BrowserRouter>`
 * (Declarative Mode) steht in `App.tsx`.
 */

/* Imports */
import { createBrowserRouter, Navigate } from 'react-router';

// import { DestinationDetailPage, DestinationsPage } from '@/features/destinations';
import { LoadingState } from '@/components/LoadingState';
import { authRoutes, ProtectedRoutes } from '@/features/auth';
import { destinationRoutes } from '@/features/destinations';
import { tripsRoutes } from '@/features/trips';
import { wishlistRoutes } from '@/features/wishlist';

import { MainLayout } from './layouts/MainLayout';
import { NotFoundPage } from './pages/NotFoundPage';

/* Router */
// Vor Phase 8: MainLayout direkt als Wurzel-Route
// export const router = createBrowserRouter([
//   {
//     path: '/',
//     Component: MainLayout,
//     // Wird gezeigt, solange beim ersten Aufruf eine lazy Seite geladen wird
//     HydrateFallback: () => <LoadingState message="Seite wird geladen …" />,
//     children: [
//       // Startseite ist der Katalog
//       { index: true, element: <Navigate to="/destinations" replace /> },
//       // { path: 'destinations', Component: DestinationsPage },
//       // { path: 'destinations/:slug', Component: DestinationDetailPage },
//       ...destinationRoutes,
//       // Alle übrigen URLs (z. B. /wishlist bis Phase 8)
//       { path: '*', Component: NotFoundPage },
//     ],
//   },
// ]);

// Ab Phase 8: zwei Zweige – Seiten mit Header (MainLayout) und Seiten ohne Header
// (Login, Registrierung). Die Auth-Seiten nutzen das AuthLayout selbst.
export const router = createBrowserRouter([
  {
    path: '/',
    // Wird gezeigt, solange beim ersten Aufruf eine lazy Seite geladen wird
    HydrateFallback: () => <LoadingState message="Seite wird geladen …" />,
    children: [
      {
        // Layout-Route ohne eigenen Pfad: Header + Inhalt
        Component: MainLayout,
        children: [
          // Startseite ist der Katalog
          { index: true, element: <Navigate to="/destinations" replace /> },
          ...destinationRoutes,
          // Geschützt: ohne Anmeldung Umleitung zum Login
          // Vor Phase 11: nur die Wishlist
          // { Component: ProtectedRoutes, children: [...wishlistRoutes] },
          { Component: ProtectedRoutes, children: [...wishlistRoutes, ...tripsRoutes] },
          // Alle übrigen URLs
          { path: '*', Component: NotFoundPage },
        ],
      },
      // Ohne Header: Login und Registrierung im AuthLayout (Layout-Route im Auth-Feature)
      ...authRoutes,
    ],
  },
]);
