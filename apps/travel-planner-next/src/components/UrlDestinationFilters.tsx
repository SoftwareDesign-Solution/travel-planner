/**
 * UrlDestinationFilters – `DestinationFilters` mit dem Filterzustand in der Adresse.
 *
 * @remarks
 * Die Seite (Server Component) liest den Filter aus `searchParams`, filtert auf
 * dem Server und übergibt ihn hier als `filter`. Änderungen schreibt die
 * Komponente mit `router.replace` zurück in die Adresse; Next.js rendert die
 * Seite dann mit den neuen Parametern neu. `replace` statt `push`, damit nicht
 * jeder Tastendruck einen Eintrag im Verlauf erzeugt; `scroll: false`, damit die
 * Seite nicht nach oben springt.
 *
 * Das Suchfeld schreibt verzögert (`SEARCH_DELAY_MS`): Es zeigt die Eingabe
 * sofort über einen eigenen Entwurf, die Adresse ändert sich erst, wenn eine
 * kurze Pause beim Tippen entsteht – sonst gäbe es eine Server-Anfrage je Taste.
 * Alle anderen Filter wirken sofort.
 *
 * Eine Filteränderung baut die Adresse neu auf: `page` entfällt, die Liste beginnt
 * wieder bei Seite 1. Nur `pageSize` bleibt erhalten (Pagination der Wishlist).
 *
 * React-App zum Vergleich: dort hält die Seite den Filter mit `useState` und
 * filtert im Browser.
 */

'use client';

/* Imports */
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState, useTransition } from 'react';

import type { DestinationFilter } from '@/schemas/destination-filter.schema';

import { toFilterParams } from '@/utils/destination-filter-params';

import { DestinationFilters } from './DestinationFilters';

/* Constants */

/** Pause beim Tippen, nach der die Suche in die Adresse geschrieben wird. */
const SEARCH_DELAY_MS = 300;

/* Props */
export interface UrlDestinationFiltersProps {
  /** Aktueller Filter, von der Seite aus den Suchparametern gelesen. */
  filter: DestinationFilter;
  /** Auswählbare Tags, z. B. über `collectTags`. */
  availableTags: string[];
}

/* Component */
export function UrlDestinationFilters({ filter, availableTags }: UrlDestinationFiltersProps) {
  /* Hooks (Router) */
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  /* State */
  /** Sichtbarer Suchtext, schon vor dem verzögerten Schreiben in die Adresse. */
  const [searchDraft, setSearchDraft] = useState(filter.search);
  /** Suche aus der Adresse beim letzten Rendern, um Änderungen von außen zu erkennen. */
  const [previousSearch, setPreviousSearch] = useState(filter.search);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  /* Derived State */
  // Ändert sich die Suche von außen (Zurück-Button, „Filter zurücksetzen“), den Entwurf angleichen.
  // Direkt beim Rendern statt im Effekt: React rendert dann nur einmal neu
  // (https://react.dev/learn/you-might-not-need-an-effect#adjusting-some-state-when-a-prop-changes)
  if (filter.search !== previousSearch) {
    setPreviousSearch(filter.search);
    setSearchDraft(filter.search);
  }

  /* Effects */
  // Vorher: im Effekt (ESLint react-hooks/set-state-in-effect – ein zusätzlicher Render-Durchlauf)
  // useEffect(() => {
  //   setSearchDraft(filter.search);
  // }, [filter.search]);

  // Beim Verlassen der Seite keine verzögerte Navigation mehr auslösen
  useEffect(() => () => clearTimeout(timeoutRef.current), []);

  /* Functions / Event Handlers */
  function navigate(next: DestinationFilter) {
    // Vor der Pagination: nur die Filter
    // const query = toFilterParams(next).toString();
    const params = toFilterParams(next);
    const pageSize = searchParams.get('pageSize');
    if (pageSize) params.set('pageSize', pageSize);
    const query = params.toString();
    startTransition(() => {
      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    });
  }

  function handleFilterChange(next: DestinationFilter) {
    clearTimeout(timeoutRef.current);
    setSearchDraft(next.search);

    const onlySearchChanged =
      next.season === filter.season &&
      next.sortField === filter.sortField &&
      next.sortDirection === filter.sortDirection &&
      next.tags.join() === filter.tags.join();

    if (onlySearchChanged) {
      // Tippen im Suchfeld: sofort anzeigen, verzögert in die Adresse schreiben
      timeoutRef.current = setTimeout(() => navigate(next), SEARCH_DELAY_MS);
      return;
    }
    // Saison, Sortierung, Tags oder „Filter zurücksetzen“: sofort
    navigate(next);
  }

  /* Render */
  return (
    // aria-busy und leichte Abblendung, solange die Seite mit dem neuen Filter lädt
    <div aria-busy={isPending} className={isPending ? 'opacity-70 transition-opacity' : undefined}>
      <DestinationFilters
        filter={{ ...filter, search: searchDraft }}
        onFilterChange={handleFilterChange}
        availableTags={availableTags}
      />
    </div>
  );
}
