/**
 * Hilfsfunktionen für Datumswerte im Format `JJJJ-MM-TT`.
 *
 * @remarks
 * `toISOString()` rechnet in UTC um und liefert kurz nach Mitternacht noch den
 * Vortag. Für „heute“ zählt aber der Kalendertag in der Zeitzone des Benutzers.
 *
 * @workshop nuxt
 * @exercise nuxt/17.2 Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen\Reisen speichern
 */

/* Constants */
const MS_PER_DAY = 24 * 60 * 60 * 1000;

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

/**
 * Wandelt `JJJJ-MM-TT` in einen Zeitpunkt um Mitternacht UTC um.
 *
 * @param isoDate - Datum als `JJJJ-MM-TT`
 * @returns Zeitpunkt zum Rechnen und Formatieren in UTC
 */
export function toUtc(isoDate: string): Date {
  const [year, month, day] = isoDate.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

/**
 * Tage zwischen zwei Daten (positiv, wenn `to` später liegt).
 *
 * @remarks
 * Rechnet in UTC, damit eine Zeitumstellung (23 oder 25 Stunden) nichts verfälscht.
 *
 * @param from - Erstes Datum als `JJJJ-MM-TT`
 * @param to - Zweites Datum als `JJJJ-MM-TT`
 * @returns Anzahl der Tage, z. B. `5` von `2027-04-12` bis `2027-04-17`
 */
export function daysBetween(from: string, to: string): number {
  return Math.round((toUtc(to).getTime() - toUtc(from).getTime()) / MS_PER_DAY);
}
