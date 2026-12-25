/**
 * Umleitungsziel nach Login oder Registrierung.
 *
 * @remarks
 * Die Middleware für geschützte Seiten hängt die gewünschte Seite als
 * `?redirect=/wishlist` an. Erlaubt sind nur Pfade dieser App – sonst ließe
 * sich ein Link bauen, der nach dem Login auf eine fremde Seite führt (Open
 * Redirect). Kopie von `lib/redirect.ts` aus travel-planner-next; in
 * `app/utils/` wird sie automatisch importiert.
 *
 * Vor Phase 11b: `app/utils/redirect.ts`.
 */

/* Constants */

/** Ziel, wenn kein (gültiges) Umleitungsziel angegeben ist. */
export const DEFAULT_REDIRECT = '/destinations';

/* Functions */

/**
 * Liefert ein sicheres Umleitungsziel.
 *
 * @param value - Wert aus `route.query.redirect`
 * @returns Interner Pfad, sonst {@link DEFAULT_REDIRECT}
 */
export function getRedirectTarget(value: unknown): string {
  if (typeof value !== 'string') return DEFAULT_REDIRECT;
  // Nur „/pfad“, nicht „//fremde-seite.de“ oder „/\fremde-seite.de“ (Browser werten beides als Host)
  if (!value.startsWith('/') || value.startsWith('//') || value.startsWith('/\\')) {
    return DEFAULT_REDIRECT;
  }
  return value;
}
