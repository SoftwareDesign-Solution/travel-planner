/**
 * Seitenzahlen und Trefferbereich für die Pagination.
 *
 * @remarks
 * Reine Funktionen ohne Framework-Abhängigkeit; die Nuxt-App nutzt eine Kopie
 * dieser Datei. `pageRange` liefert dieselbe Folge wie `UPagination` in Nuxt
 * (`show-edges`, `sibling-count`), damit beide Apps gleich aussehen.
 *
 * @workshop nuxt
 * @exercise nuxt/22.2 Filterung der Wishlist mit einem KI-Agenten auf den Server verlagern\Paginierung ergänzen
 */

/* Constants */

/** Platzhalter für ausgelassene Seiten. */
export const ELLIPSIS = '…';

/* Functions */

/** Ganze Zahlen von `start` bis `end` (beide enthalten). */
function range(start: number, end: number): number[] {
  return Array.from({ length: end - start + 1 }, (_, index) => start + index);
}

/**
 * Berechnet die Seitenzahlen der Pagination.
 *
 * @remarks
 * Erste und letzte Seite sind immer dabei, um die aktuelle Seite stehen
 * `siblings` Nachbarn. Am Anfang und am Ende füllt die Funktion mit weiteren
 * Seiten auf: Die Anzahl der Elemente bleibt gleich, die Buttons springen beim
 * Blättern nicht. „…“ ersetzt immer mindestens zwei Seiten.
 *
 * @param page - Aktuelle Seite, ab 1
 * @param pageCount - Anzahl der Seiten
 * @param siblings - Nachbarn links und rechts der aktuellen Seite
 * @returns Seitenzahlen und Auslassungen, z. B. `[1, '…', 5, 6, 7, '…', 12]`
 */
export function pageRange(
  page: number,
  pageCount: number,
  siblings = 1,
): (number | typeof ELLIPSIS)[] {
  // Erste, letzte und aktuelle Seite, zwei Auslassungen und die Nachbarn
  const maxItems = 2 * siblings + 5;
  if (pageCount <= maxItems) return range(1, pageCount);

  const hasLeftEllipsis = page - siblings > 3;
  const hasRightEllipsis = page + siblings < pageCount - 2;
  // Länge des Blocks am Rand: alle Elemente ohne die eine Auslassung und die Seite gegenüber
  const edgeItems = maxItems - 2;

  if (!hasLeftEllipsis) return [...range(1, edgeItems), ELLIPSIS, pageCount];
  if (!hasRightEllipsis) return [1, ELLIPSIS, ...range(pageCount - edgeItems + 1, pageCount)];
  return [1, ELLIPSIS, ...range(page - siblings, page + siblings), ELLIPSIS, pageCount];
}

/**
 * Bereich der angezeigten Treffer für die Ergebniszeile.
 *
 * @param page - Aktuelle Seite, ab 1
 * @param pageSize - Treffer pro Seite
 * @param total - Anzahl aller Treffer
 * @returns Bereich wie „5–8“, bei einem einzelnen Treffer nur „5“, ohne Treffer „0“
 */
export function resultRange(page: number, pageSize: number, total: number): string {
  if (total === 0) return '0';
  const start = (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, total);
  return start === end ? `${start}` : `${start}–${end}`;
}
