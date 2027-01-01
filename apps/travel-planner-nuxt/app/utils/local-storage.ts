/**
 * Zugriff auf `localStorage`, der nie scheitert.
 *
 * @remarks
 * In strengen Datenschutz-Einstellungen wirft schon der Zugriff einen Fehler. Für
 * gemerkte Bedienelemente ist das kein Problem – dann gilt einfach der Standard.
 *
 * @workshop nuxt
 * @exercise nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen
 */

/* Functions */

/**
 * Liest einen gemerkten Wert.
 *
 * @param key - Schlüssel, z. B. `travel-planner:suggest-mode`
 * @returns Text oder `null`, wenn nichts gemerkt oder der Speicher gesperrt ist
 */
export function readStorage(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

/**
 * Merkt einen Wert, sofern möglich.
 *
 * @param key - Schlüssel
 * @param value - Text
 */
export function writeStorage(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Nicht merken zu können, ist kein Fehler
  }
}
