/**
 * AuthLayout – zweispaltiger Rahmen ohne Header für Login und Registrierung.
 *
 * @remarks
 * Layout der Route Group `(auth)`: Login und Registrierung bekommen keinen
 * `AppHeader`, die übrigen Seiten liegen in `(main)` mit Header (React:
 * pfadlose Layout-Routen `AuthLayout` und `MainLayout`). Links (ab `md`) das
 * Bildpanel mit Foto, Logo und Claim je Seite ({@link AuthHeroPanel}), rechts
 * die Seite. Den Ladezustand braucht es hier nicht – die Formulare sind sofort
 * da (React: `<Suspense>` um das `<Outlet />` für per `lazy` geladene Seiten).
 *
 * @workshop next
 * @exercise next/14.1 Login und Registrierung implementieren\Registrierung
 */

/* Imports */
import type { ReactNode } from 'react';

import { AuthHeroPanel } from './_components/AuthHeroPanel';

/* Component */
export default function AuthLayout({ children }: { children: ReactNode }) {
  /* Render */
  return (
    <main className="grid min-h-screen bg-paper md:grid-cols-[0.9fr_1fr]">
      {/* Vor den Seiten-Fotos: schlichtes Panel mit Logo
      <div className="relative hidden flex-col justify-between overflow-hidden bg-teal-dark p-12 md:flex">
        <Link
          href="/destinations"
          aria-label="TravelPlanner – Startseite"
          className="focus-ring relative w-fit rounded font-display text-[28px] text-paper"
        >
          Travel<span className="italic text-coral-soft">Planner</span>
        </Link>
      </div>
      */}
      <AuthHeroPanel />

      <div className="flex items-center justify-center p-8 md:p-12">
        <div className="flex w-full max-w-[460px] flex-col gap-6">{children}</div>
      </div>
    </main>
  );
}
