/**
 * Proxy – läuft vor dem Rendern jeder passenden Anfrage (früher `middleware.ts`).
 *
 * @remarks
 * Optimistische Prüfung: Ohne gültiges Sitzungs-Cookie geht es gleich zum Login,
 * mit der angefragten Seite samt Suchparametern als `?redirect=` (React:
 * `state.from`). Geprüft wird nur das Cookie (entschlüsseln, Ablaufzeitpunkt) –
 * ohne Datenbank, damit der Proxy schnell bleibt.
 *
 * Die verbindliche Prüfung bleibt auf dem Server: Seiten und Server Actions
 * lesen den Benutzer selbst mit `verifySession` (Cookie entschlüsseln und
 * Benutzer in der Datenbank suchen). Ein Layout eignet sich dafür nicht, weil
 * es bei der Navigation innerhalb der Gruppe nicht neu rendert.
 *
 * @workshop next
 * @exercise next/16.1 Persönlichen Bereich des Travel Planners schützen\Proxy einrichten
 */

/* Imports */
import { type NextRequest, NextResponse } from 'next/server';

import { SESSION_COOKIE } from '@/lib/session';
import { decryptSession } from '@/lib/session-crypto';

/* Proxy */
export function proxy(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  // Ohne SESSION_SECRET liefert decryptSession null – dann gilt niemand als angemeldet
  const session = decryptSession(token, process.env.SESSION_SECRET ?? '');

  if (!session) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('redirect', request.nextUrl.pathname + request.nextUrl.search);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

/* Config */
export const config = {
  // Nur geschützte Seiten; neue Bereiche unter (protected) hier ergänzen
  /** @exercise-begin next/17.2 Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen\Reisen planen und anzeigen */
  /** @solution-start */
  matcher: ['/wishlist/:path*', '/trips/:path*'],
  /** @solution-end */
  /** @exercise-starter
  matcher: ['/wishlist/:path*'],
  */
  /** @exercise-end */
};
