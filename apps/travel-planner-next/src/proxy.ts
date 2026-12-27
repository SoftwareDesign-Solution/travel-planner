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
 */

/* Imports */
import { type NextRequest, NextResponse } from 'next/server';

import { SESSION_COOKIE } from '@/lib/session';
import { decryptSession } from '@/lib/session-crypto';

// Vor der optimistischen Prüfung: Pfad als Header für das Layout von (protected)
// /** Header mit dem angefragten Pfad, gelesen im Layout von `(protected)`. */
// export const PATHNAME_HEADER = 'x-pathname';

/* Proxy */
export function proxy(request: NextRequest) {
  // Vorher: nur den Pfad weitergeben, die Anmeldung prüfte das Layout
  // const headers = new Headers(request.headers);
  // headers.set(PATHNAME_HEADER, request.nextUrl.pathname + request.nextUrl.search);
  // return NextResponse.next({ request: { headers } });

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
  // Vor Phase 11: nur die Wishlist
  // matcher: ['/wishlist/:path*'],
  matcher: ['/wishlist/:path*', '/trips/:path*'],
};
