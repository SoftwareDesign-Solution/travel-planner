/**
 * ProtectedLayout – verlangt eine Anmeldung für alle Seiten in `(protected)`.
 *
 * @remarks
 * Route Group innerhalb von `(main)`: Header und Seitenrahmen kommen weiter
 * aus `(main)/layout.tsx`, die Klammern ändern die URL nicht (`/wishlist`).
 * Ohne Sitzung leitet `requireUser` zum Login um und hängt die angefragte
 * Seite als `?redirect=` an; Login und Registrierung führen dorthin zurück
 * (React: `ProtectedRoutes` als pfadlose Layout-Route mit `state.from`).
 *
 * Den Pfad liefert der Proxy als Header (`src/proxy.ts`), weil Layouts ihn
 * nicht kennen.
 *
 * Wichtig: Ein Layout wird beim Wechsel zwischen Seiten derselben Gruppe nicht
 * neu gerendert. Es schützt den Einstieg, ersetzt aber nicht die Prüfung beim
 * Datenzugriff – Seiten und Server Actions lesen den Benutzer selbst
 * (`requireUser`) und laden nur dessen Daten.
 */

/* Imports */
import type { ReactNode } from 'react';

import { headers } from 'next/headers';

import { requireUser } from '@/lib/session';
import { PATHNAME_HEADER } from '@/proxy';

/* Component */
export default async function ProtectedLayout({ children }: { children: ReactNode }) {
  /* Daten */
  const requestHeaders = await headers();
  await requireUser(requestHeaders.get(PATHNAME_HEADER) ?? undefined);

  /* Render */
  return children;
}
