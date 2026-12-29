/**
 * filterDestinations – pure Filter- und Sortierfunktionen für Katalog und Wishlist.
 *
 * @remarks
 * Ohne Seiteneffekte und ohne Framework-Abhängigkeit, daher direkt testbar und
 * für Reiseziele wie Wishlist-Einträge nutzbar. Die Eingabeliste wird nie verändert.
 */

/* Imports */
import type {
  DestinationFilter,
  SortDirection,
  SortField,
} from '@/schemas/destination-filter.schema';
import type { Destination } from '@/schemas/destination.schema';

/* Interfaces / Types */

/** Felder, die zum Filtern und Sortieren gebraucht werden. */
export type FilterableDestination = Pick<
  Destination,
  'country' | 'description' | 'price' | 'season' | 'tags' | 'title'
>;

/* Constants */
const collator = new Intl.Collator('de-DE', { sensitivity: 'base' });

/* Functions */

/**
 * Prüft, ob der Suchtext in Titel, Land oder Beschreibung vorkommt.
 *
 * @param destination - Reiseziel
 * @param search - Suchtext; leer passt immer
 * @returns `true`, wenn das Reiseziel passt (Groß-/Kleinschreibung egal)
 */
export function matchesSearch(destination: FilterableDestination, search: string): boolean {
  const query = search.trim().toLocaleLowerCase('de-DE');
  if (!query) return true;

  return [destination.title, destination.country, destination.description].some((text) =>
    text.toLocaleLowerCase('de-DE').includes(query),
  );
}

/**
 * Prüft die Reisezeit.
 *
 * @param destination - Reiseziel
 * @param season - Gewählte Saison; `null` passt immer
 * @returns `true`, wenn das Reiseziel passt
 */
export function matchesSeason(
  destination: FilterableDestination,
  season: DestinationFilter['season'],
): boolean {
  return season === null || destination.season === season;
}

/**
 * Prüft, ob das Reiseziel alle gewählten Tags enthält (UND-Verknüpfung).
 *
 * @param destination - Reiseziel
 * @param tags - Gewählte Tags; leer passt immer
 * @returns `true`, wenn alle Tags enthalten sind
 */
export function matchesTags(destination: FilterableDestination, tags: string[]): boolean {
  return tags.every((tag) => destination.tags.includes(tag));
}

/**
 * Sortiert eine Liste nach Name oder Preis, ohne die Eingabe zu verändern.
 *
 * @param destinations - Zu sortierende Liste
 * @param field - Sortierfeld
 * @param direction - Sortierrichtung
 * @returns Neue, sortierte Liste
 */
export function sortDestinations<T extends FilterableDestination>(
  destinations: readonly T[],
  field: SortField,
  direction: SortDirection,
): T[] {
  const factor = direction === 'asc' ? 1 : -1;

  return [...destinations].sort((a, b) => {
    const result = field === 'price' ? a.price - b.price : collator.compare(a.title, b.title);
    return result * factor;
  });
}

/**
 * Wendet Suche, Saison, Tags und Sortierung in einem Schritt an.
 *
 * @param destinations - Ausgangsliste
 * @param filter - Filterzustand
 * @returns Neue, gefilterte und sortierte Liste
 */
export function filterDestinations<T extends FilterableDestination>(
  destinations: readonly T[],
  filter: DestinationFilter,
): T[] {
  const filtered = destinations.filter(
    (destination) =>
      matchesSearch(destination, filter.search) &&
      matchesSeason(destination, filter.season) &&
      matchesTags(destination, filter.tags),
  );

  return sortDestinations(filtered, filter.sortField, filter.sortDirection);
}

/**
 * Sammelt alle vorkommenden Tags, alphabetisch und ohne Doppelte (z. B. für die Tag-Chips).
 *
 * @param destinations - Liste der Reiseziele
 * @returns Sortierte Liste der Tags
 */
// Vor der Pagination: vollständige Reiseziele
// export function collectTags(destinations: readonly FilterableDestination[]): string[] {
export function collectTags(
  destinations: readonly Pick<FilterableDestination, 'tags'>[],
): string[] {
  return [...new Set(destinations.flatMap((destination) => destination.tags))].sort(
    collator.compare,
  );
}
