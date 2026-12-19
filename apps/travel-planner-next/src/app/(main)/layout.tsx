/**
 * MainLayout – Seitenrahmen mit Header für Katalog, Detailseite und Wishlist.
 *
 * @remarks
 * Layout der Route Group `(main)`; die Klammern ändern die URL nicht. Den
 * Ladezustand zeigen die `loading.tsx` der Seiten – der Header bleibt dabei
 * stehen (React: `<Suspense>` um das `<Outlet />`).
 */

/* Imports */
import type { ReactNode } from 'react';

import { AppHeader } from '@/components/AppHeader';

// import { AppHeader } from '@/components/AppHeader';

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

      <AppHeader />

      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        {children}
      </main>
    </div>
  );
}
