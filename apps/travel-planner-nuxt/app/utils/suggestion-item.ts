/**
 * Gemeinsame Helfer für Katalogtreffer und neue Ziele im Seitenpanel.
 *
 * @workshop nuxt
 * @exercise nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen
 */

/* Imports */
import type { Season } from '#shared/schemas/destination.schema';
import type { ExistingHit, NewSuggestion } from '#shared/schemas/suggestion.schema';
import type { WishlistFormInput } from '#shared/schemas/wishlist.schema';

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

/**
 * Bereitet ein neues Ziel als Startwerte für das Wishlist-Formular auf.
 *
 * @remarks
 * Unbekannte Werte bleiben leer und müssen ergänzt werden, statt dass das Formular
 * etwas vorgibt, das wie eine Angabe der KI aussieht. Leere Zahlenfelder sind für
 * Vue Hook Form `NaN`.
 *
 * @param suggestion - Neues Ziel der KI
 * @returns Startwerte für `WishlistEntryForm`
 */
export function toSuggestionFormInput(suggestion: NewSuggestion): WishlistFormInput {
  const { title, country, description, season, tags, price, duration, durationMax, imageUrl } =
    suggestion;
  return {
    title,
    country,
    description,
    // Leerer Text ist keine gültige Saison: Keine Auswahl, das Formular verlangt dann eine
    season: season ?? ('' as Season),
    tags: tags.join(', '),
    price: price ?? Number.NaN,
    duration: duration ?? Number.NaN,
    // Eine Höchstdauer ist nur als Spanne sinnvoll, sonst meldet das Formular einen Fehler
    durationMax:
      duration !== null && durationMax !== null && durationMax > duration ? durationMax : undefined,
    imageUrl: imageUrl ?? '',
  };
}

/**
 * Nennt die Angaben, die bei einem neuen Ziel fehlen.
 *
 * @remarks
 * Für die Entwickleransicht: zeigt, wo das Modell `null` oder eine leere Liste
 * geliefert hat, statt etwas zu erfinden.
 *
 * @param suggestion - Neues Ziel der KI
 * @returns Feldnamen wie im Schema, Felder aus `details` ohne Präfix
 */
export function getMissingFields(suggestion: NewSuggestion): string[] {
  const { season, tags, price, duration, durationMax, imageUrl, details } = suggestion;
  return Object.entries({ season, tags, price, duration, durationMax, imageUrl, ...details })
    .filter(([, value]) => value === null || (Array.isArray(value) && value.length === 0))
    .map(([field]) => field);
}
