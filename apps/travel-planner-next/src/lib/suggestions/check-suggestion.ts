/**
 * Prüfung der Treffer – lässt nur Vorschläge durch, die es geben darf.
 *
 * @remarks
 * Was ein Sprachmodell liefert, ist nicht verlässlich: Es kann IDs erfinden, schon
 * gemerkte Ziele vorschlagen oder ein Katalogziel als „neu“ ausgeben. Deshalb
 * läuft jeder Treffer einzeln durch diese Prüfung, bevor er an den Browser geht –
 * auch beim Streaming. Verworfen wird stillschweigend, ein ungültiger Vorschlag
 * ist kein Fehler der Anfrage.
 *
 * Titel und Land werden vereinfacht verglichen (Groß- und Kleinschreibung,
 * Akzente, Leer- und Satzzeichen zählen nicht). Andere Namen für dasselbe Ziel
 * („Lisbon“, „Reykjavík“ statt „Reykjavík und Südisland“) erkennt das nicht.
 */

/* Imports */
import type { Destination } from '@/schemas/destination.schema';
import type { Wishlist } from '@/schemas/wishlist.schema';

import {
  type Assessment,
  type ExistingHit,
  MAX_HITS,
  type NewSuggestion,
  type SuggestMode,
  type SuggestRequest,
} from '@/schemas/suggestion.schema';

/* Interfaces / Types */

/** Alles, wogegen geprüft wird. */
export interface CheckContext {
  mode: SuggestMode;
  catalog: Destination[];
  wishlist: Pick<Wishlist, 'title' | 'country' | 'destinationId'>[];
  /** Bereits gezeigte Ziele. */
  exclude?: SuggestRequest['exclude'];
}

/** Ergebnis für ein neues Ziel; `existing`, wenn es das Ziel im Katalog schon gibt. */
export type CheckedSuggestion =
  | { type: 'existing'; hit: ExistingHit }
  | { type: 'suggestion'; suggestion: NewSuggestion };

/** Prüfung für eine Anfrage; merkt sich, was schon durchgelassen wurde. */
export interface SuggestionChecker {
  /**
   * Prüft einen Katalogtreffer.
   *
   * @returns Treffer mit dem Datensatz aus dem Katalog oder `null`, wenn er verworfen wird
   */
  checkExisting: (destinationId: number, assessment: Assessment) => ExistingHit | null;
  /**
   * Prüft ein neues Ziel und macht es ggf. zum Katalogtreffer.
   *
   * @returns Geprüftes Ziel oder `null`, wenn es verworfen wird
   */
  checkSuggestion: (suggestion: NewSuggestion) => CheckedSuggestion | null;
}

/* Functions */

/**
 * Vereinfacht einen Namen für den Vergleich.
 *
 * @param value - Titel oder Land
 * @returns Kleinbuchstaben und Ziffern ohne Akzente, z. B. „reykjavik“
 */
export function normalizeName(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, '');
}

/** Schlüssel aus Titel und Land; gleich benannte Orte in anderen Ländern bleiben verschieden. */
function toKey({ title, country }: { title: string; country: string }): string {
  return `${normalizeName(title)}:${normalizeName(country)}`;
}

/**
 * Erstellt die Prüfung für eine Anfrage.
 *
 * @remarks
 * Eine Funktion mit Gedächtnis statt eines Filters über die fertige Liste: Beim
 * Streaming kommen die Treffer nacheinander, Dubletten und die Höchstanzahl
 * müssen trotzdem auffallen.
 *
 * @param context - Datenquelle, Katalog, Wishlist und bereits gezeigte Ziele
 * @returns Prüfungen für Katalogtreffer und neue Ziele
 */
export function createSuggestionChecker({
  mode,
  catalog,
  wishlist,
  exclude,
}: CheckContext): SuggestionChecker {
  const catalogById = new Map(catalog.map((destination) => [destination.id, destination]));
  const catalogByKey = new Map(catalog.map((destination) => [toKey(destination), destination]));

  // Gesperrt sind gemerkte und gezeigte Ziele; durchgelassene kommen laufend dazu
  const blockedIds = new Set(exclude?.destinationIds);
  const blockedKeys = new Set<string>();
  for (const entry of wishlist) {
    if (entry.destinationId) blockedIds.add(entry.destinationId);
    // Auch eigene Einträge ohne Katalog-Bezug zählen, z. B. ein selbst angelegtes „Porto“
    blockedKeys.add(toKey(entry));
  }
  const excludedTitles = new Set(exclude?.titles?.map(normalizeName));

  let existingCount = 0;
  let suggestionCount = 0;

  const checkExisting: SuggestionChecker['checkExisting'] = (destinationId, assessment) => {
    if (mode === 'external' || existingCount >= MAX_HITS) return null;

    const destination = catalogById.get(destinationId);
    if (!destination || blockedIds.has(destinationId) || blockedKeys.has(toKey(destination))) {
      return null;
    }

    blockedIds.add(destinationId);
    existingCount += 1;
    return { ...assessment, destination };
  };

  const checkSuggestion: SuggestionChecker['checkSuggestion'] = (suggestion) => {
    const key = toKey(suggestion);

    // Gibt es das Ziel im Katalog, gelten dessen geprüfte Daten statt der Schätzung
    const destination = catalogByKey.get(key);
    if (destination) {
      const { fit, matches, warnings, reason } = suggestion;
      const hit = checkExisting(destination.id, { fit, matches, warnings, reason });
      return hit && { type: 'existing', hit };
    }

    if (mode === 'database' || suggestionCount >= MAX_HITS) return null;
    if (blockedKeys.has(key) || excludedTitles.has(normalizeName(suggestion.title))) return null;

    blockedKeys.add(key);
    suggestionCount += 1;
    return { type: 'suggestion', suggestion };
  };

  return { checkExisting, checkSuggestion };
}
