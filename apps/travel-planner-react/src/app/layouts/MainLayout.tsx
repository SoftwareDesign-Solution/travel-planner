/**
 * MainLayout – Seitenrahmen mit Header für Katalog, Detailseite und Wishlist.
 *
 * @remarks
 * Layout-Route des Routers: Die aktuelle Seite wird über `<Outlet />` gerendert.
 * Vor dem Routing (Phase 7) kam der Seiteninhalt über `children` (auskommentiert).
 * `<Suspense>` um das Outlet zeigt den Ladehinweis für per `React.lazy` geladene
 * Seiten (Declarative Mode), ohne dass der Header verschwindet.
 */

/* Imports */
// import type { ReactNode } from 'react';
import { Suspense } from 'react';
import { Outlet } from 'react-router';

import { AppHeader } from '../../components/AppHeader';
import { LoadingState } from '../../components/LoadingState';

/* Constants */

/* Interfaces / Types */

/* Props */
// interface MainLayoutProps {
//   /** Seiteninhalt unterhalb des Headers. */
//   children: ReactNode;
// }

/* Component */
// export function MainLayout({ children }: MainLayoutProps) {
export function MainLayout() {
  /* Hooks (Store, Router, Formulare, Custom Hooks) */

  /* State */

  /* Derived Values */

  /* Functions / Event Handlers */

  /* Effects */

  /* Render */
  return (
    <div className="flex min-h-screen flex-col">
      {/* Sprunglink für Tastaturnutzer: erst bei Fokus sichtbar */}
      <a
        href="#main-content"
        className="btn-primary sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50"
      >
        Zum Inhalt springen
      </a>

      <AppHeader />

      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        {/* {children} */}
        <Suspense
          fallback={
            <div className="page-container py-10">
              <LoadingState message="Seite wird geladen …" />
            </div>
          }
        >
          <Outlet />
        </Suspense>
      </main>
    </div>
  );
}
