/**
 * Proxy – läuft vor dem Rendern jeder passenden Anfrage (früher `middleware.ts`).
 *
 * @remarks
 * Gibt den angefragten Pfad samt Suchparametern als Request-Header
 * `x-pathname` weiter. Layouts bekommen weder Pfad noch `searchParams`; das
 * Layout von `(protected)` braucht den Pfad aber für die Rückkehr nach dem
 * Login (`/login?redirect=/wishlist`, React: `state.from`).
 *
 * Hier wird bewusst nichts geprüft: Die Anmeldung prüft das Layout mit
 * `requireUser` (Cookie entschlüsseln und Benutzer in der Datenbank suchen).
 * Ein Proxy wäre der Ort für eine schnelle „optimistische“ Prüfung, ob das
 * Cookie überhaupt da ist – ersetzt die Prüfung auf dem Server aber nicht.
 */

/* Imports */
import { type NextRequest, NextResponse } from 'next/server';

/* Constants */

/** Header mit dem angefragten Pfad, gelesen im Layout von `(protected)`. */
export const PATHNAME_HEADER = 'x-pathname';

/* Proxy */
export function proxy(request: NextRequest) {
  const headers = new Headers(request.headers);
  headers.set(PATHNAME_HEADER, request.nextUrl.pathname + request.nextUrl.search);
  return NextResponse.next({ request: { headers } });
}

/* Config */
export const config = {
  // Nur geschützte Seiten; neue Bereiche unter (protected) hier ergänzen
  // Vor Phase 11: nur die Wishlist
  // matcher: ['/wishlist/:path*'],
  matcher: ['/wishlist/:path*', '/trips/:path*'],
};
