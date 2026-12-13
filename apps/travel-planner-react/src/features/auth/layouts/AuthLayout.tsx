/**
 * AuthLayout – zweispaltige Layout-Route ohne Header für Login und Registrierung.
 *
 * @remarks
 * Links ein Foto aus dem Katalog mit Logo und Claim (ab `md` sichtbar), rechts
 * die aktuelle Seite über `<Outlet />`. Foto, Farbe und Claim kommen je Pfad aus
 * {@link AUTH_SCREENS}. Bis zur Layout-Route bekam das Layout diese Werte als
 * Props von den Seiten (auskommentiert).
 */

/* Imports */
// import type { ReactNode } from 'react';
import { Suspense } from 'react';
import { Link, Outlet, useLocation } from 'react-router';

import { LoadingState } from '@/components/LoadingState';

import { AUTH_SCREENS, LOGIN_SCREEN } from './auth-screens';

/* Interfaces / Types */

// /** Foto für die linke Spalte, z. B. ein Reiseziel aus dem Katalog. */
// export interface AuthHero {
//   imageUrl: string;
//   title: string;
//   country: string;
// }

/* Props */
// interface AuthLayoutProps {
//   /** Foto links mit Bildnachweis „Titel, Land“. */
//   hero: AuthHero;
//   /** Hintergrundfarbe, solange das Foto lädt oder fehlt. */
//   tone: 'teal' | 'coral';
//   /** Großer Satz über dem Bildnachweis. */
//   claim: string;
//   /** Optionaler Zusatz unter dem Claim. */
//   subline?: string;
//   /** Überschrift und Formular der Seite. */
//   children: ReactNode;
// }

/* Component */
// export function AuthLayout({ hero, tone, claim, subline, children }: AuthLayoutProps) {
export function AuthLayout() {
  /* Hooks (Store, Router, Formulare, Custom Hooks) */
  const { pathname } = useLocation();

  /* Derived Values */
  const { hero, tone, claim, subline } = AUTH_SCREENS[pathname] ?? LOGIN_SCREEN;
  const isTeal = tone === 'teal';

  /* Render */
  return (
    <main className="grid min-h-screen bg-paper md:grid-cols-[0.9fr_1fr]">
      <div
        className={`relative hidden flex-col justify-between overflow-hidden p-12 md:flex ${
          isTeal ? 'bg-teal-dark' : 'bg-coral-dark'
        }`}
      >
        {/* Dekoratives Foto: Inhalt steht im Bildnachweis darunter */}
        <img src={hero.imageUrl} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-linear-to-b from-ink/50 via-ink/10 to-ink/70" />

        <Link
          to="/destinations"
          aria-label="Travel Planner – Startseite"
          className="focus-ring relative w-fit rounded font-display text-[28px] text-paper"
        >
          Travel
          <span className={`italic ${isTeal ? 'text-coral-soft' : 'text-teal-soft'}`}>Planner</span>
        </Link>

        <div className="relative max-w-[380px]">
          <p className="font-display text-[42px] leading-[1.1] text-paper">{claim}</p>
          {subline && <p className="mt-3 text-[14px] leading-relaxed text-white/85">{subline}</p>}
          <p className="mt-6 font-mono text-[11.5px] text-white/75">
            {hero.title}, {hero.country}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-center p-8 md:p-12">
        {/* <div className="flex w-full max-w-[460px] flex-col gap-6">{children}</div> */}
        <div className="flex w-full max-w-[460px] flex-col gap-6">
          {/* Für per React.lazy geladene Seiten (Declarative Mode) */}
          <Suspense fallback={<LoadingState message="Seite wird geladen …" />}>
            <Outlet />
          </Suspense>
        </div>
      </div>
    </main>
  );
}
