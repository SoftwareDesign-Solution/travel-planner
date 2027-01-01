/**
 * AuthHeroPanel – linke Spalte von Login und Registrierung mit Foto, Logo und Claim.
 *
 * @remarks
 * Foto, Farbe und Claim hängen von der Seite ab ({@link AUTH_SCREENS}). Ein
 * Layout bekommt in Next.js den aktuellen Pfad aber nicht übergeben – und es
 * wird beim Wechsel zwischen `/login` und `/register` nicht neu gerendert.
 * Deshalb liest diese kleine Client-Komponente den Pfad mit `usePathname`; das
 * Layout selbst bleibt eine Server Component (React: `useLocation` im
 * `AuthLayout`).
 *
 * @workshop next
 * @exercise next/14.1 Login und Registrierung implementieren\Registrierung
 */

'use client';

/* Imports */
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { AUTH_SCREENS, LOGIN_SCREEN } from './auth-screens';

/* Component */
export function AuthHeroPanel() {
  /* Hooks (Router) */
  const pathname = usePathname();

  /* Derived Values */
  const { hero, tone, claim, subline } = AUTH_SCREENS[pathname] ?? LOGIN_SCREEN;
  const isTeal = tone === 'teal';

  /* Render */
  return (
    <div
      className={`relative hidden flex-col justify-between overflow-hidden p-12 md:flex ${
        isTeal ? 'bg-teal-dark' : 'bg-coral-dark'
      }`}
    >
      {/* Dekoratives Foto: Inhalt steht im Bildnachweis darunter */}
      <Image
        src={hero.imageUrl}
        alt=""
        fill
        sizes="(min-width: 768px) 45vw, 0px"
        loading="eager"
        className="object-cover"
      />
      <div className="absolute inset-0 bg-linear-to-b from-ink/50 via-ink/10 to-ink/70" />

      <Link
        href="/destinations"
        aria-label="TravelPlanner – Startseite"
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
  );
}
