/**
 * DestinationsPage – Katalogseite „Reiseziele entdecken“ mit allen Reisezielen.
 *
 * @remarks
 * Lädt die Reiseziele und zeigt Lade-, Fehler- und Leerzustand. Basics: Laden
 * per `useEffect`/`useState` direkt in der Seite (auskommentiert). Advanced:
 * Redux Toolkit (`destinations.slice.ts`) und `DestinationList`. Angemeldete Benutzer
 * merken Reiseziele über „Zur Wishlist“ (Advanced: `wishlist.slice.ts`).
 */

/* Imports */
// import { useEffect, useState } from 'react';
// import { useEffect, useMemo, useState } from 'react';
import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router';

import type { Destination } from '@/schemas/destination.schema';

// import type { Destination } from '@/schemas/destination.schema';
import { useAppDispatch, useAppSelector } from '@/app/store';
// import { DestinationCard } from '@/components/DestinationCard';
// import { EmptyState } from '@/components/EmptyState';
// import { ErrorState } from '@/components/ErrorState';
// import { LoadingState } from '@/components/LoadingState';
import { DestinationFilters } from '@/components/DestinationFilters';
import { DestinationList } from '@/components/DestinationList';
import { FormError } from '@/components/FormError';
import { type RedirectState, selectCurrentUser, selectIsAuthenticated } from '@/features/auth';
import {
  addDestinationToWishlist,
  AddToWishlistAction,
  fetchWishlist,
  selectPendingDestinationIds,
  selectWishlistAddError,
  selectWishlistItems,
  selectWishlistStatus,
} from '@/features/wishlist';
// import type { Wishlist } from '@/schemas/wishlist.schema';
// import { addToWishlist, getWishlist } from '@/features/wishlist/services/wishlist.service';
// import { type Season, SEASONS } from '@/schemas/destination.schema';
// import {
  // DEFAULT_DESTINATION_FILTER,
  // type DestinationFilter,
  // SORT_DIRECTION_LABELS,
  // SORT_FIELD_LABELS,
  // SORT_FIELDS,
  // type SortField,
// } from '@/schemas/destination-filter.schema';
// Vor dem Custom Hook useDestinationFilter:
// import {
//   DEFAULT_DESTINATION_FILTER,
//   type DestinationFilter,
// } from '@/schemas/destination-filter.schema';
// import { collectTags, filterDestinations } from '@/utils/filter-destinations';
import { useDestinationFilter } from '@/hooks/useDestinationFilter';

// import { DestinationList } from '../components/DestinationList';
// import { getDestinations } from '../services/destination.service';
import {
  fetchDestinations,
  selectDestinations,
  selectDestinationsError,
  selectDestinationsStatus,
} from '../store/destinations.slice';

/* Component */
export function DestinationsPage() {
  /* Hooks (Store, Router, Formulare, Custom Hooks) */
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const destinations = useAppSelector(selectDestinations);
  const status = useAppSelector(selectDestinationsStatus);
  const error = useAppSelector(selectDestinationsError);
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const user = useAppSelector(selectCurrentUser);
  const wishlistItems = useAppSelector(selectWishlistItems);
  const wishlistStatus = useAppSelector(selectWishlistStatus);
  const wishlistError = useAppSelector(selectWishlistAddError);
  const pendingIds = useAppSelector(selectPendingDestinationIds);

  /** Filter, gefilterte Liste und Tags über den Custom Hook (vorher direkt in der Seite, siehe unten). */
  const {
    filter,
    setFilter,
    visibleItems: visibleDestinations,
    availableTags,
    hasNoMatches,
    resetFilter: handleFilterReset,
  } = useDestinationFilter(destinations);

  /* State */
  // Vor dem Custom Hook useDestinationFilter:
  // const [filter, setFilter] = useState<DestinationFilter>(DEFAULT_DESTINATION_FILTER);
  // Basics: Wishlist-Einträge und Fehler lokal statt im Store
  // const [wishlistItems, setWishlistItems] = useState<Wishlist[]>([]);
  // const [wishlistError, setWishlistError] = useState<string | null>(null);
  // const [pendingIds, setPendingIds] = useState<number[]>([]);

  /* Derived Values */
  // „idle“ zählt mit, damit vor dem ersten Abruf kein Leerzustand aufblitzt
  const isLoading = status === 'idle' || status === 'loading';
  // Vor dem Custom Hook useDestinationFilter:
  // const visibleDestinations = useMemo(
  //   () => filterDestinations(destinations, filter),
  //   [destinations, filter],
  // );
  // const availableTags = useMemo(() => collectTags(destinations), [destinations]);
  // // Weicht der Filter vom Ausgangszustand ab, wird „Filter zurücksetzen“ angeboten
  // const hasActiveFilter =
  //   filter.search.trim() !== '' ||
  //   filter.season !== DEFAULT_DESTINATION_FILTER.season ||
  //   filter.tags.length > 0 ||
  //   filter.sortField !== DEFAULT_DESTINATION_FILTER.sortField ||
  //   filter.sortDirection !== DEFAULT_DESTINATION_FILTER.sortDirection;
  // Leerzustand unterscheiden: keine Daten vs. keine Treffer für die Filter
  // (jetzt im Custom Hook useDestinationFilter)
  // const hasNoMatches = destinations.length > 0 && visibleDestinations.length === 0;

  /* Functions / Event Handlers */
  function handleRetry() {
    void dispatch(fetchDestinations());
  }

  // function handleSearchChange(search: string) {
  //   setFilter((current) => ({ ...current, search }));
  // }

  // function handleSeasonChange(value: string) {
  //   // Leerer Wert der Auswahl steht für „Alle Saisons“
  //   const season = value === '' ? null : (value as Season);
  //   setFilter((current) => ({ ...current, season }));
  // }

  // function handleSortFieldChange(sortField: SortField) {
  //   setFilter((current) => ({ ...current, sortField }));
  // }

  // function handleSortDirectionToggle() {
  //   setFilter((current) => ({
  //     ...current,
  //     sortDirection: current.sortDirection === 'asc' ? 'desc' : 'asc',
  //   }));
  // }

  // Vor dem Custom Hook useDestinationFilter (jetzt resetFilter):
  // function handleFilterReset() {
  //   setFilter(DEFAULT_DESTINATION_FILTER);
  // }

  function isInWishlist(destinationId: number) {
    return wishlistItems.some((entry) => entry.destinationId === destinationId);
  }

  // Basics: Service direkt aufrufen und den lokalen Zustand ergänzen
  // async function handleAddToWishlist(destination: Destination) {
  //   if (!user) return;
  //   setWishlistError(null);
  //   setPendingIds((ids) => [...ids, destination.id]);
  //   try {
  //     const entry = await addToWishlist(destination, user.id);
  //     setWishlistItems((items) => [...items, entry]);
  //   } catch (err) {
  //     setWishlistError(err instanceof Error ? err.message : String(err));
  //   } finally {
  //     setPendingIds((ids) => ids.filter((id) => id !== destination.id));
  //   }
  // }

  /** Gäste zum Login schicken; danach geht es hierher zurück. */
  function redirectToLogin() {
    const state: RedirectState = { from: `${location.pathname}${location.search}` };
    void navigate('/login', { state });
  }

  function handleAddToWishlist(destination: Destination) {
    if (!user) return;
    void dispatch(addDestinationToWishlist({ destination, userId: user.id }));
  }

  // function handleTagToggle(tag: string) {
  //   setFilter((current) => ({
  //     ...current,
  //     tags: current.tags.includes(tag)
  //       ? current.tags.filter((selected) => selected !== tag)
  //       : [...current.tags, tag],
  //   }));
  // }

  /* Effects */
  useEffect(() => {
  //   Nur einmal laden; beim erneuten Öffnen der Seite bleiben die Daten im Store
    if (status === 'idle') {
      void dispatch(fetchDestinations());
    }
  }, [dispatch, status]);

  // Basics: eigene Wishlist beim Öffnen laden
  // useEffect(() => {
  //   if (!user) return;
  //   getWishlist(user.id)
  //     .then(setWishlistItems)
  //     .catch((err: unknown) => setWishlistError(err instanceof Error ? err.message : String(err)));
  // }, [user]);

  // Eigene Wishlist laden, damit die Karten „In deiner Wishlist“ zeigen können
  useEffect(() => {
    if (user && wishlistStatus === 'idle') {
      void dispatch(fetchWishlist(user.id));
    }
  }, [dispatch, user, wishlistStatus]);

  // /* State */
  // const [destinations, setDestinations] = useState<Destination[]>([]);
  // const [isLoading, setIsLoading] = useState(true);
  // const [error, setError] = useState<string | null>(null);
  // // Erhöhen löst ein erneutes Laden aus („Erneut versuchen“)
  // const [reloadCount, setReloadCount] = useState(0);

  // /* Functions / Event Handlers */
  // function handleRetry() {
  //   setReloadCount((count) => count + 1);
  // }

  // /* Effects */
  // useEffect(() => {
  //   // Verhindert veraltete Updates, wenn der Effekt vorher beendet wird (z. B. StrictMode)
  //   let ignore = false;

  //   setIsLoading(true);
  //   setError(null);

  //   getDestinations()
  //     .then((data) => {
  //       if (!ignore) setDestinations(data);
  //     })
  //     .catch((err: unknown) => {
  //       if (!ignore) setError(err instanceof Error ? err.message : String(err));
  //     })
  //     .finally(() => {
  //       if (!ignore) setIsLoading(false);
  //     });

  //   return () => {
  //     ignore = true;
  //   };
  // }, [reloadCount]);

  /* Render */
  return (
    <section className="page-container py-10">
      <header className="mb-8">
        <h1 className="font-display text-4xl">Reiseziele entdecken</h1>
        <p className="mt-2 text-[15px] text-ink-soft">
          Stöbern geht ohne Konto. Zum Speichern in der eigenen Wishlist meldest du dich an.
        </p>
      </header>

      <DestinationFilters
        filter={filter}
        onFilterChange={setFilter}
        availableTags={availableTags}
        // Vor der Angleichung ans Mockup: Überschrift über `heading` neben den Filtern
        // heading={
        //   <>
        //     <h1 className="font-display text-4xl">Reiseziele entdecken</h1>
        //     <p className="mt-2 text-[15px] text-ink-soft">
        //       Stöbern geht ohne Konto. Zum Speichern in der eigenen Wishlist meldest du dich an.
        //     </p>
        //   </>
        // }
      />

      {/*
      <header className="mb-8 flex flex-wrap items-end justify-between gap-6">
        <div>
          <h1 className="font-display text-4xl">Reiseziele entdecken</h1>
          <p className="mt-2 text-[15px] text-ink-soft">
            Stöbern geht ohne Konto. Zum Speichern in der eigenen Wishlist meldest du dich an.
          </p>
        </div>

        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <label htmlFor="destination-season" className="sr-only">
            Saison
          </label>
          <select
            id="destination-season"
            value={filter.season ?? ''}
            onChange={(event) => handleSeasonChange(event.target.value)}
            className="field cursor-pointer sm:w-48"
          >
            <option value="">Alle Saisons</option>
            {SEASONS.map((season) => (
              <option key={season} value={season}>
                {season}
              </option>
            ))}
          </select>

          <label htmlFor="destination-sort" className="sr-only">
            Sortieren nach
          </label>
          <select
            id="destination-sort"
            value={filter.sortField}
            onChange={(event) => handleSortFieldChange(event.target.value as SortField)}
            className="field cursor-pointer sm:w-44"
          >
            {SORT_FIELDS.map((field) => (
              <option key={field} value={field}>
                Sortieren: {SORT_FIELD_LABELS[field]}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleSortDirectionToggle}
            aria-label={`Sortierrichtung: ${SORT_DIRECTION_LABELS[filter.sortDirection]}, umschalten`}
            title={SORT_DIRECTION_LABELS[filter.sortDirection]}
            className="btn-ghost cursor-pointer px-3.5"
          >
            <span aria-hidden="true">{filter.sortDirection === 'asc' ? '↑' : '↓'}</span>
          </button>

          <label htmlFor="destination-search" className="sr-only">
            Ziel suchen
          </label>
          <input
            id="destination-search"
            type="search"
            value={filter.search}
            onChange={(event) => handleSearchChange(event.target.value)}
            placeholder="Ziel suchen"
            className="field sm:w-64"
          />
        </div>
      </header>

      {availableTags.length > 0 && (
        <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
          <ul className="flex flex-wrap gap-2" aria-label="Nach Tags filtern">
            {availableTags.map((tag) => {
              const isSelected = filter.tags.includes(tag);
              return (
                <li key={tag}>
                  <button
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleTagToggle(tag)}
                    className={
                      isSelected ? 'chip border-teal bg-teal-soft text-teal-ink' : 'chip'
                    }
                  >
                    {tag}
                  </button>
                </li>
              );
            })}
          </ul>

          {hasActiveFilter && (
            <button
              type="button"
              onClick={handleFilterReset}
              className="focus-ring shrink-0 cursor-pointer rounded py-1.5 text-[13px] font-medium text-teal-ink underline underline-offset-4 hover:text-teal-dark"
            >
              Filter zurücksetzen
            </button>
          )}
        </div>
      )}
      */}

      <div className="mb-6 empty:hidden">
        <FormError message={wishlistError} />
      </div>

      <DestinationList
        destinations={visibleDestinations}
        isLoading={isLoading}
        error={error}
        onRetry={handleRetry}
        // onOpen={(destination) => navigate(`/destinations/${destination.slug}`)}
        getLink={(destination) => `/destinations/${destination.slug}`}
        // Vor der Gäste-Weiterleitung: „Zur Wishlist“ nur mit Anmeldung
        // renderActions={
        //   isAuthenticated
        //     ? (destination) => (
        //         <AddToWishlistAction
        //           title={destination.title}
        //           added={isInWishlist(destination.id)}
        //           pending={pendingIds.includes(destination.id)}
        //           // Erst klickbar, wenn feststeht, ob das Ziel schon gemerkt ist
        //           disabled={wishlistStatus === 'idle' || wishlistStatus === 'loading'}
        //           onAdd={() => handleAddToWishlist(destination)}
        //         />
        //       )
        //     : undefined
        // }
        // „Zur Wishlist“ für alle; Gäste landen beim Klick auf dem Login
        renderActions={(destination) =>
          isAuthenticated ? (
            <AddToWishlistAction
              title={destination.title}
              added={isInWishlist(destination.id)}
              pending={pendingIds.includes(destination.id)}
              // Erst klickbar, wenn feststeht, ob das Ziel schon gemerkt ist
              disabled={wishlistStatus === 'idle' || wishlistStatus === 'loading'}
              onAdd={() => handleAddToWishlist(destination)}
            />
          ) : (
            <AddToWishlistAction title={destination.title} added={false} onAdd={redirectToLogin} />
          )
        }
        emptyTitle={hasNoMatches ? 'Keine passenden Reiseziele' : undefined}
        emptyDescription={
          hasNoMatches ? 'Passe die Suche oder die Filter an, um mehr Ziele zu sehen.' : undefined
        }
        emptyAction={
          hasNoMatches ? (
            <button type="button" onClick={handleFilterReset} className="btn-ghost cursor-pointer">
              Filter zurücksetzen
            </button>
          ) : undefined
        }
      />

      {/*
      {isLoading ? (
        <LoadingState message="Reiseziele werden geladen …" />
      ) : error ? (
        <ErrorState
          title="Reiseziele konnten nicht geladen werden"
          message={error}
          onRetry={handleRetry}
        />
      ) : destinations.length === 0 ? (
        <EmptyState title="Noch keine Reiseziele vorhanden" />
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {destinations.map((destination) => (
            <li key={destination.id} className="grid">
              <DestinationCard destination={destination} />
            </li>
          ))}
        </ul>
      )}
      */}
    </section>
  );
}
