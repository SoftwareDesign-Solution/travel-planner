/**
 * NavLink – Link der Hauptnavigation, der die aktuelle Seite hervorhebt.
 *
 * @remarks
 * Gegenstück zu `NavLink` aus React Router. Next.js hat keinen solchen Link;
 * den aktiven Zustand liefert `usePathname`, das nur im Browser läuft – deshalb
 * ist nur dieser kleine Link eine Client-Komponente, der Header bleibt eine
 * Server Component.
 *
 * Aktiv ist der Link auf seiner Seite und auf allen Unterseiten
 * (`/destinations` auch auf `/destinations/lissabon-pt`), wie bei React Router.
 */

'use client';

/* Imports */
import type { ReactNode } from 'react';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

/* Props */
export interface NavLinkProps {
  /** Ziel des Links, z. B. `/destinations`. */
  href: string;
  /** Beschriftung, ggf. mit Zusatz wie „Login nötig“. */
  children: ReactNode;
}

/* Functions */

/** Klassen für Navigationslinks; der aktive Link bekommt den Unterstrich aus dem Entwurf. */
function navLinkClassName(isActive: boolean) {
  return isActive
    ? 'focus-ring rounded-t border-b-2 border-coral pb-1 text-ink'
    : 'focus-ring rounded border-b-2 border-transparent pb-1 hover:text-ink';
}

/* Component */
export function NavLink({ href, children }: NavLinkProps) {
  /* Hooks (Router) */
  const pathname = usePathname();

  /* Derived Values */
  const isActive = pathname === href || pathname.startsWith(`${href}/`);

  /* Render */
  return (
    <Link
      href={href}
      aria-current={isActive ? 'page' : undefined}
      className={navLinkClassName(isActive)}
    >
      {children}
    </Link>
  );
}
