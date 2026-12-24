/**
 * Gemeinsame Helfer für Katalogtreffer und neue Ziele im Seitenpanel.
 */

/* Imports */
import type { ExistingHit, NewSuggestion } from '#shared/schemas/suggestion.schema';

/* Interfaces / Types */

/** Ein Vorschlag, egal aus welchem Topf. */
export type SuggestionItem = ExistingHit | NewSuggestion;

/* Functions */

/**
 * Kommt der Vorschlag aus dem Katalog?
 *
 * @param item - Vorschlag
 * @returns `true` bei Katalogtreffern; TypeScript kennt danach das Feld `destination`
 */
export function isExistingHit(item: SuggestionItem): item is ExistingHit {
  return 'destination' in item;
}

/**
 * Eindeutiger Schlüssel eines Vorschlags, z. B. für `:key` in `v-for`.
 *
 * @param item - Vorschlag; neue Ziele haben keine ID, dort zählen Titel und Land
 */
export function getSuggestionKey(item: SuggestionItem): string {
  return isExistingHit(item)
    ? `catalog:${item.destination.id}`
    : `new:${item.title}:${item.country}`;
}
