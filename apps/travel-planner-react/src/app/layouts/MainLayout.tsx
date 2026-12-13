/**
 * MainLayout – Seitenrahmen mit Header für Katalog, Detailseite und Wishlist.
 *
 * @remarks
 * Bis zur Einführung des Routings (Phase 7) wird der Seiteninhalt über
 * `children` übergeben; danach rendert das Layout die Seiten über `<Outlet />`.
 */

/* Imports */
import type { ReactNode } from 'react';

import { AppHeader } from '../../components/AppHeader';

/* Constants */

/* Interfaces / Types */

/* Props */
interface MainLayoutProps {
  /** Seiteninhalt unterhalb des Headers. */
  children: ReactNode;
}

/* Component */
export function MainLayout({ children }: MainLayoutProps) {
  /* Hooks (Store, Router, Formulare, Custom Hooks) */

  /* State */

  /* Derived Values */

  /* Functions / Event Handlers */

  /* Effects */

  /* Render */
  return (
    <div className="flex min-h-screen flex-col">
      <AppHeader />
      <main className="flex-1">{children}</main>
    </div>
  );
}
