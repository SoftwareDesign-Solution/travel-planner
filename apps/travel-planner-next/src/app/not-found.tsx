/**
 * Unbekannte Adresse – die 404-Seite der ganzen App.
 *
 * @remarks
 * Next.js zeigt diese Datei für jede Adresse, zu der es keine Route gibt
 * (React: Catch-all-Route `*` mit `NotFoundPage`). Sie liegt im Root und gehört
 * damit zu keiner Route Group – der Header aus `(main)/layout.tsx` fehlt hier,
 * deshalb bindet die Seite `AppHeader` und Sprunglink selbst ein.
 *
 * Unbekannte Reiseziele (`/destinations/gibts-nicht`) zeigen dagegen die
 * eigene `not-found.tsx` der Detailseite.
 */

/* Imports */
import type { Metadata } from 'next';

import { AppHeader } from '@/components/AppHeader';
import { NotFoundState } from '@/components/ui/NotFoundState';

/* Metadata */
export const metadata: Metadata = {
  title: 'Seite nicht gefunden',
};

/* Component */
export default function NotFound() {
  /* Render */
  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main-content"
        className="btn-primary sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50"
      >
        Zum Inhalt springen
      </a>

      <AppHeader />

      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        <section className="page-container py-10">
          {/* Der Pfad steht hier nicht zur Verfügung (not-found.tsx bekommt keine Props) */}
          <NotFoundState
            title="Seite nicht gefunden"
            description="Unter dieser Adresse gibt es keine Seite. Vielleicht hat sich die Adresse geändert."
          />
        </section>
      </main>
    </div>
  );
}
