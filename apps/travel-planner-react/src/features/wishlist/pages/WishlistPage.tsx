/**
 * WishlistPage – persönliche Wishlist unter `/wishlist` (nur mit Anmeldung).
 *
 * @remarks
 * Zeigt die gemerkten Reiseziele des angemeldeten Benutzers mit Lade-, Fehler-
 * und Leerzustand. Basics: Laden per `useEffect`/`useState` mit dem
 * Wishlist-Service (auskommentiert). Advanced: Redux Toolkit
 * (`wishlist.slice.ts`) und `DestinationList`. Suche, Filter und Sortierung über
 * dieselbe `DestinationFilters`-Komponente wie im Katalog. Jede Karte hat
 * „Bearbeiten“ (Modal mit dem Formular) und „Löschen“ mit Rückfrage.
 *
 * Ab Phase 11: „Reise planen“ als primäre Aktion über Bearbeiten/Löschen (Modal
 * aus dem Trips-Feature); ist eine Reise geplant, zeigt die Karte „Geplant: …“
 * mit Link zu `/trips`. Dafür lädt die Seite die Reisen mit. Ein Eintrag mit
 * Reisen lässt sich nicht löschen; die Meldung erscheint in seiner Karte.
 */

/* Imports */
// import { useEffect, useState } from 'react';
// import { useEffect } from 'react';
// import { useEffect, useMemo, useState } from 'react';
import { useEffect, useState } from 'react';
// import { Link, useNavigate } from 'react-router';
import { Link } from 'react-router';

import type { Wishlist } from '@/schemas/wishlist.schema';

import { useAppDispatch, useAppSelector } from '@/app/store';
// import { EmptyState } from '@/components/EmptyState';
import { DestinationFilters } from '@/components/DestinationFilters';
import { FormError } from '@/components/FormError';
import { selectCurrentUser } from '@/features/auth';
// import { DestinationList } from '@/features/destinations';
import { DestinationList } from '@/components/DestinationList';
// Seit Phase 11 in src/components:
// import { EditDeleteActions } from '../components/EditDeleteActions';
import { EditDeleteActions } from '@/components/EditDeleteActions';
import {
  fetchTrips,
  findNextTrip,
  PlanTripDialog,
  selectTripsByWishlistId,
  selectTripsStatus,
  TripPlannedHint,
} from '@/features/trips';
// Vor dem Custom Hook useDestinationFilter:
// import {
//   DEFAULT_DESTINATION_FILTER,
//   type DestinationFilter,
// } from '@/schemas/destination-filter.schema';
// import { collectTags, filterDestinations } from '@/utils/filter-destinations';
import { useDestinationFilter } from '@/hooks/useDestinationFilter';
import { toIsoDate } from '@/utils/iso-date';

import { EditWishlistEntryDialog } from '../components/EditWishlistEntryDialog';
// import { getWishlist, removeFromWishlist } from '../services/wishlist.service';
// import { getWishlist } from '../services/wishlist.service';
import {
  fetchWishlist,
  removeWishlistEntry,
  selectPendingRemoveIds,
  selectWishlistError,
  selectWishlistItems,
  selectWishlistRemoveError,
  selectWishlistRemoveErrorId,
  selectWishlistStatus,
} from '../store/wishlist.slice';

/* Component */
export function WishlistPage() {
  /* Hooks (Store, Router, Formulare, Custom Hooks) */
  const dispatch = useAppDispatch();
  // const navigate = useNavigate();
  const user = useAppSelector(selectCurrentUser);
  const items = useAppSelector(selectWishlistItems);
  const status = useAppSelector(selectWishlistStatus);
  const error = useAppSelector(selectWishlistError);
  const removeError = useAppSelector(selectWishlistRemoveError);
  const pendingRemoveIds = useAppSelector(selectPendingRemoveIds);
  const removeErrorId = useAppSelector(selectWishlistRemoveErrorId);
  const tripsStatus = useAppSelector(selectTripsStatus);
  const tripsByWishlistId = useAppSelector(selectTripsByWishlistId);

  /** Filter, gefilterte Liste und Tags über den Custom Hook (vorher direkt in der Seite, siehe unten). */
  const { filter, setFilter, visibleItems, availableTags, hasNoMatches, resetFilter } =
    useDestinationFilter(items);

  /* State */
  // Vor dem Custom Hook useDestinationFilter:
  // const [filter, setFilter] = useState<DestinationFilter>(DEFAULT_DESTINATION_FILTER);
  // Eintrag im Bearbeiten-Dialog; null = Dialog geschlossen
  const [editingEntry, setEditingEntry] = useState<Wishlist | null>(null);
  // Eintrag im Dialog „Reise planen“; null = Dialog geschlossen
  const [planningEntry, setPlanningEntry] = useState<Wishlist | null>(null);

  // /* State */
  // const [items, setItems] = useState<Wishlist[]>([]);
  // const [isLoading, setIsLoading] = useState(true);
  // const [error, setError] = useState<string | null>(null);
  // const [reloadCount, setReloadCount] = useState(0);

  /* Derived Values */
  // „idle“ zählt mit, damit vor dem ersten Abruf kein Leerzustand aufblitzt
  const isLoading = status === 'idle' || status === 'loading';
  const today = toIsoDate(new Date());
  // Vor dem Custom Hook useDestinationFilter:
  // const visibleItems = useMemo(() => filterDestinations(items, filter), [items, filter]);
  // const availableTags = useMemo(() => collectTags(items), [items]);
  // // Leerzustand unterscheiden: leere Wishlist vs. keine Treffer für die Filter
  // const hasNoMatches = items.length > 0 && visibleItems.length === 0;

  /* Functions / Event Handlers */
  // function handleRetry() {
  //   setReloadCount((count) => count + 1);
  // }

  function handleRetry() {
    if (user) void dispatch(fetchWishlist(user.id));
  }

  // Basics: Service direkt aufrufen und den Eintrag lokal entfernen
  // const [removeError, setRemoveError] = useState<string | null>(null);
  // async function handleRemove(entry: Wishlist) {
  //   setRemoveError(null);
  //   try {
  //     await removeFromWishlist(entry.id);
  //     setItems((current) => current.filter((item) => item.id !== entry.id));
  //   } catch (err) {
  //     setRemoveError(err instanceof Error ? err.message : String(err));
  //   }
  // }

  function handleRemove(entry: Wishlist) {
    void dispatch(removeWishlistEntry(entry.id));
  }

  // /** Kopien aus dem Katalog öffnen die Detailseite; eigene Einträge haben keine. */
  // function handleOpen(entry: Wishlist) {
  //   if (entry.destinationId) void navigate(`/destinations/${entry.slug}`);
  // }

  /* Effects */
  // useEffect(() => {
  //   if (!user) return;
  //   let ignore = false;
  //   setIsLoading(true);
  //   setError(null);
  //   getWishlist(user.id)
  //     .then((data) => {
  //       if (!ignore) setItems(data);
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
  // }, [user, reloadCount]);

  useEffect(() => {
    // Nur einmal laden; der Katalog hat die Wishlist evtl. schon geladen
    if (user && status === 'idle') {
      void dispatch(fetchWishlist(user.id));
    }
  }, [dispatch, user, status]);

  // Reisen für „Geplant: …“ mitladen (nur einmal, wie die Wishlist)
  useEffect(() => {
    if (user && tripsStatus === 'idle') void dispatch(fetchTrips(user.id));
  }, [dispatch, user, tripsStatus]);

  /* Render */
  return (
    <section className="page-container py-10">
      <header className="mb-8">
        <h1 className="font-display text-4xl">Meine Wishlist</h1>
        {user && (
          <p className="mt-2 text-[15px] text-ink-soft">
            Hallo {user.firstName}, hier sammelst du deine Reiseziele.
          </p>
        )}
      </header>

      <DestinationFilters
        filter={filter}
        onFilterChange={setFilter}
        availableTags={availableTags}
        // Vor der Angleichung ans Mockup: Überschrift über `heading` neben den Filtern
        // heading={
        //   <>
        //     <h1 className="font-display text-4xl">Meine Wishlist</h1>
        //     {user && (
        //       <p className="mt-2 text-[15px] text-ink-soft">
        //         Hallo {user.firstName}, hier sammelst du deine Reiseziele.
        //       </p>
        //     )}
        //   </>
        // }
      />

      {/* Vor den Filtern: Überschrift ohne Filterleiste
      <header className="mb-8">
        <h1 className="font-display text-4xl">Meine Wishlist</h1>
        {user && (
          <p className="mt-2 text-[15px] text-ink-soft">
            Hallo {user.firstName}, hier sammelst du deine Reiseziele.
          </p>
        )}
      </header>
      */}

      {/* Platzhalter bis zur Wishlist-Phase
      <EmptyState
        title="Deine Wishlist ist noch leer"
        description="Merke dir Reiseziele aus dem Katalog, um sie hier zu sammeln."
        action={
          <Link to="/destinations" className="btn-primary inline-block">
            Ziele entdecken
          </Link>
        }
      />
      */}

      {/* Vor Phase 11: Fehler beim Löschen über der Liste (jetzt in der Karte)
      <div className="mb-6 empty:hidden">
        <FormError message={removeError} />
      </div>
      */}
      {/* Fehler ohne betroffene Karte (z. B. Eintrag schon verschwunden) weiter oben */}
      {removeError && !visibleItems.some((entry) => entry.id === removeErrorId) && (
        <div className="mb-6">
          <FormError message={removeError} />
        </div>
      )}

      {visibleItems.length > 0 && <h2 className="sr-only">Gemerkte Reiseziele</h2>}
      <DestinationList
        destinations={visibleItems}
        isLoading={isLoading}
        error={error}
        onRetry={handleRetry}
        // onOpen={handleOpen}
        // Nur Kopien aus dem Katalog haben eine Detailseite; eigene Einträge ohne Link
        getLink={(entry) => (entry.destinationId ? `/destinations/${entry.slug}` : undefined)}
        // Vor Phase 11: nur Bearbeiten und Löschen
        // renderActions={(entry) => (
        //   <EditDeleteActions
        //     title={entry.title}
        //     onEdit={() => setEditingEntry(entry)}
        //     deleting={pendingRemoveIds.includes(entry.id)}
        //     onDelete={() => handleRemove(entry)}
        //   />
        // )}
        renderActions={(entry) => {
          const nextTrip = findNextTrip(tripsByWishlistId.get(entry.id) ?? [], today);
          return (
            <div className="flex flex-col gap-2 pt-1">
              {nextTrip && <TripPlannedHint startDate={nextTrip.startDate} />}
              <button
                type="button"
                onClick={() => setPlanningEntry(entry)}
                aria-label={`Reise planen: ${entry.title}`}
                className="btn-primary cursor-pointer py-3"
              >
                Reise planen
              </button>
              <EditDeleteActions
                title={entry.title}
                onEdit={() => setEditingEntry(entry)}
                deleting={pendingRemoveIds.includes(entry.id)}
                onDelete={() => handleRemove(entry)}
              />
              {removeErrorId === entry.id && <FormError message={removeError} />}
            </div>
          );
        }}
        errorTitle="Wishlist konnte nicht geladen werden"
        emptyTitle={hasNoMatches ? 'Keine passenden Einträge' : 'Deine Wishlist ist noch leer'}
        emptyDescription={
          hasNoMatches
            ? 'Passe die Suche oder die Filter an, um mehr Einträge zu sehen.'
            : 'Merke dir Reiseziele aus dem Katalog, um sie hier zu sammeln.'
        }
        emptyAction={
          hasNoMatches ? (
            <button
              type="button"
              // onClick={() => setFilter(DEFAULT_DESTINATION_FILTER)}
              onClick={resetFilter}
              className="btn-ghost cursor-pointer"
            >
              Filter zurücksetzen
            </button>
          ) : (
            <Link to="/destinations" className="btn-primary inline-block">
              Ziele entdecken
            </Link>
          )
        }
      />

      <EditWishlistEntryDialog entry={editingEntry} onClose={() => setEditingEntry(null)} />
      <PlanTripDialog entry={planningEntry} onClose={() => setPlanningEntry(null)} />
    </section>
  );
}
