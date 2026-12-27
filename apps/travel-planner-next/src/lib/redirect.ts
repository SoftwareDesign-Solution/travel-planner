/**
 * Umleitungsziel nach Login oder Registrierung.
 *
 * @remarks
 * Proxy und `verifySession` hängen die ursprünglich gewünschte Seite als `?redirect=…` an
 * (React: `state.from`, Vue: Query `redirect`). Erlaubt sind nur Pfade dieser
 * App – sonst ließe sich ein Link bauen, der nach dem Login auf eine fremde
 * Seite führt (Open Redirect).
 */

/* Constants */

/** Ziel, wenn kein (gültiges) Umleitungsziel angegeben ist. */
export const DEFAULT_REDIRECT = '/destinations';

/* Functions */

/**
 * Liefert ein sicheres Umleitungsziel.
 *
 * @param value - Wert aus `?redirect=` bzw. dem Formular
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
