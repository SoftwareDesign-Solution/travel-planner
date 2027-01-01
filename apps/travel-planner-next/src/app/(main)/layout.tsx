/**
 * MainLayout – Seitenrahmen mit Header für Katalog, Detailseite und Wishlist.
 *
 * @remarks
 * Layout der Route Group `(main)`; die Klammern ändern die URL nicht. Den
 * Ladezustand zeigen die `loading.tsx` der Seiten – der Header bleibt dabei
 * stehen (React: `<Suspense>` um das `<Outlet />`).
 *
 * @workshop next
 * @exercise next/01.1 Grundstruktur des Travel Planners erstellen\Layout der Route Group anlegen
 */

/* Imports */
import type { ReactNode } from 'react';

/** @exercise-begin next/12.1 Wishlist nach Änderungen aktualisieren\Cache Components aktivieren */
/** @solution-start */
import { Suspense } from 'react';

/** @solution-end */
/** @exercise-end */
import { AppHeader } from '@/components/AppHeader';

/* Component */
export default function MainLayout({ children }: { children: ReactNode }) {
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

      {/* @exercise-begin next/12.1 Wishlist nach Änderungen aktualisieren\Cache Components aktivieren */}
      {/* @solution-start */}
      {/* Der Header braucht Daten der Anfrage; bis dahin hält ein leerer Balken den Platz frei */}
      <Suspense fallback={<div className="h-[77px] border-b border-line bg-white" />}>
        <AppHeader />
      </Suspense>
      {/* @solution-end */}
      {/* @exercise-starter
      <AppHeader />
      */}
      {/* @exercise-end */}

      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        {children}
      </main>
    </div>
  );
}
