/**
 * JWT-Hilfen – liest das Ablaufdatum aus einem Access-Token.
 *
 * @remarks
 * Nur Lesen des Payloads, keine Signaturprüfung: Die prüft der Server bei
 * jeder Anfrage. Die App nutzt das Ablaufdatum, um abgelaufene Sitzungen
 * nach einem Reload gar nicht erst wiederherzustellen.
 */

/* Functions */

/**
 * Liest den Ablaufzeitpunkt (`exp`) aus einem JWT.
 *
 * @param token - Access-Token im Format `header.payload.signature`
 * @returns Ablaufzeitpunkt in Millisekunden seit 1970 oder `null`, wenn unlesbar
 */
export function getTokenExpiry(token: string): number | null {
  const payload = token.split('.')[1];
  if (!payload) return null;

  try {
    // Base64URL → Base64, dann dekodieren
    const json = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
    const { exp } = JSON.parse(json) as { exp?: unknown };
    return typeof exp === 'number' ? exp * 1000 : null;
  } catch {
    return null;
  }
}

/**
 * Prüft, ob ein Ablaufzeitpunkt erreicht ist.
 *
 * @param expiresAt - Ablaufzeitpunkt in Millisekunden
 * @param now - Aktueller Zeitpunkt (für Tests überschreibbar)
 * @returns `true`, wenn die Sitzung abgelaufen ist
 */
export function isExpired(expiresAt: number, now: number = Date.now()): boolean {
  return now >= expiresAt;
}
