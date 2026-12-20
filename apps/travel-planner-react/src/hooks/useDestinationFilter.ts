/**
 * useDestinationFilter – Filterzustand und gefilterte Liste für Katalog und Wishlist.
 *
 * @remarks
 * Custom Hook: bündelt, was beide Seiten gleich brauchen – den Filter mit
 * `useState`, die gefilterte und sortierte Liste, die Tags für die Chips (beides
 * mit `useMemo`) und die Unterscheidung „keine Daten“ vs. „keine Treffer“.
 * Vorher stand dieser Code doppelt in `DestinationsPage` und `WishlistPage`
 * (dort auskommentiert). Die Seite gibt nur noch die Liste hinein und reicht
 * `filter`/`setFilter` an `DestinationFilters` weiter.
 *
 * Generisch (`T`), damit derselbe Hook für Reiseziele und Wishlist-Einträge
 * funktioniert und `visibleItems` den genauen Typ behält.
 *
 * @example
 * ```tsx
 * const { filter, setFilter, visibleItems, availableTags, hasNoMatches, resetFilter } =
 *   useDestinationFilter(destinations);
 * ```
 */

/* Imports */
import { useCallback, useMemo, useState } from 'react';

import {
  DEFAULT_DESTINATION_FILTER,
  type DestinationFilter,
} from '@/schemas/destination-filter.schema';
import {
  collectTags,
  type FilterableDestination,
  filterDestinations,
} from '@/utils/filter-destinations';

/* Interfaces / Types */

/** Rückgabe von {@link useDestinationFilter}. */
export interface UseDestinationFilterResult<T> {
  /** Aktueller Filterzustand. */
  filter: DestinationFilter;
  /** Setzt den Filter, z. B. als `onFilterChange` von `DestinationFilters`. */
  setFilter: (filter: DestinationFilter) => void;
  /** Gefilterte und sortierte Liste. */
  visibleItems: T[];
  /** Alle Tags der ungefilterten Liste, damit gewählte Tags nicht verschwinden. */
  availableTags: string[];
  /** Es gibt Einträge, aber keiner passt zum Filter (für den Leerzustand). */
  hasNoMatches: boolean;
  /** Setzt den Filter auf den Ausgangszustand zurück. */
  resetFilter: () => void;
}

/* Hook */

/**
 * Hält den Filter einer Liste und liefert die gefilterte Ansicht.
 *
 * @param items - Ungefilterte Liste, z. B. aus dem Store
 * @param initialFilter - Startzustand, standardmäßig ohne Filter
 * @returns Filter, Setter, gefilterte Liste, Tags und Hilfswerte
 */
export function useDestinationFilter<T extends FilterableDestination>(
  items: readonly T[],
  initialFilter: DestinationFilter = DEFAULT_DESTINATION_FILTER,
): UseDestinationFilterResult<T> {
  /* State */
  const [filter, setFilter] = useState<DestinationFilter>(initialFilter);

  /* Derived Values */
  const visibleItems = useMemo(() => filterDestinations(items, filter), [items, filter]);
  const availableTags = useMemo(() => collectTags(items), [items]);
  const hasNoMatches = items.length > 0 && visibleItems.length === 0;

  /* Functions */
  // useCallback: stabile Funktion, falls sie an memoisierte Kinder geht
  const resetFilter = useCallback(() => setFilter(DEFAULT_DESTINATION_FILTER), []);

  return { filter, setFilter, visibleItems, availableTags, hasNoMatches, resetFilter };
}
