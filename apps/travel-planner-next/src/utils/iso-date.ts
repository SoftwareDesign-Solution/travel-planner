/**
 * Hilfsfunktion für Datumswerte im Format `JJJJ-MM-TT`.
 *
 * @remarks
 * `toISOString()` rechnet in UTC um und liefert kurz nach Mitternacht noch den
 * Vortag. Für „heute“ zählt aber der Kalendertag in der Zeitzone des Benutzers.
 *
 * @workshop next
 * @exercise next/17.1 Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen\Reisen speichern
 */

/* Functions */

/**
 * Wandelt ein Datum in den Kalendertag der lokalen Zeitzone um.
 *
 * @param date - Zeitpunkt, z. B. `new Date()`
 * @returns Datum als `JJJJ-MM-TT`, z. B. `2027-04-12`
 */
export function toIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
