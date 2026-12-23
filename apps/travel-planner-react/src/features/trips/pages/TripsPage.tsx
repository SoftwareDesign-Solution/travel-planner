/**
 * TripsPage – geplante Reisen unter `/trips` (nur mit Anmeldung).
 *
 * @remarks
 * Zwei Abschnitte: „Kommende Reisen“ (laufende zuerst, dann nach Startdatum)
 * und „Vergangene Reisen“ (zuletzt beendete zuerst), je mit Anzahl und bei den
 * kommenden der Summe der Nächte. Ohne Reisen erscheint ein Leerzustand mit Link
 * zur Wishlist. Jede Karte hat „Bearbeiten“ (Modal) und „Löschen“ mit Rückfrage;
 * das Ziel bleibt dabei in der Wishlist.
 *
 * Der heutige Tag wird einmal beim Rendern bestimmt; alle Status beziehen sich
 * auf diesen Tag.
 */

/* Imports */
import { useEffect, useState } from 'react';
import { Link } from 'react-router';

import type { Trip } from '@/schemas/trip.schema';

import { useAppDispatch, useAppSelector } from '@/app/store';
import { EditDeleteActions } from '@/components/EditDeleteActions';
import { ErrorState } from '@/components/ErrorState';
import { FormError } from '@/components/FormError';
import { LoadingState } from '@/components/LoadingState';
import { selectCurrentUser } from '@/features/auth';
import { toIsoDate } from '@/utils/iso-date';

import { EditTripDialog } from '../components/EditTripDialog';
import { TripCard } from '../components/TripCard';
import {
  fetchTrips,
  removeTrip,
  selectPendingTripRemoveIds,
  selectTripItems,
  selectTripRemoveError,
  selectTripsError,
  selectTripsStatus,
} from '../store/trips.slice';
import {
  countNights,
  formatNights,
  formatTripCount,
  getTripStatus,
  splitTrips,
} from '../utils/trip-dates';

/* Component */
export function TripsPage() {
  /* Hooks (Store, Router, Formulare, Custom Hooks) */
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectCurrentUser);
  const trips = useAppSelector(selectTripItems);
  const status = useAppSelector(selectTripsStatus);
  const error = useAppSelector(selectTripsError);
  const removeError = useAppSelector(selectTripRemoveError);
  const pendingRemoveIds = useAppSelector(selectPendingTripRemoveIds);

  /* State */
  // Reise im Bearbeiten-Dialog; null = Dialog geschlossen
  const [editingTrip, setEditingTrip] = useState<Trip | null>(null);

  /* Derived Values */
  const today = toIsoDate(new Date());
  // „idle“ zählt mit, damit vor dem ersten Abruf kein Leerzustand aufblitzt
  const isLoading = status === 'idle' || status === 'loading';
  const { upcoming, past } = splitTrips(trips, today);
  const upcomingNights = upcoming.reduce(
    (sum, trip) => sum + countNights(trip.startDate, trip.endDate),
    0,
  );

  /* Functions / Event Handlers */
  function handleRetry() {
    if (user) void dispatch(fetchTrips(user.id));
  }

  /* Effects */
  useEffect(() => {
    // Nur einmal laden; die Wishlist hat die Reisen evtl. schon geladen
    if (user && status === 'idle') void dispatch(fetchTrips(user.id));
  }, [dispatch, user, status]);

  /* Render */
  function renderSection(id: string, title: string, items: Trip[], summary: string) {
    if (items.length === 0) return null;
    return (
      <section aria-labelledby={id} className="mt-10">
        <div className="mb-5 flex items-baseline justify-between gap-4">
          <h2 id={id} className="font-display text-3xl">
            {title}
          </h2>
          <p className="font-mono text-[12.5px] text-ink-soft">{summary}</p>
        </div>
        <ul className="flex flex-col gap-4">
          {items.map((trip) => (
            <li key={trip.id}>
              <TripCard
                trip={trip}
                status={getTripStatus(trip, today)}
                actions={
                  <EditDeleteActions
                    title={`Reise nach ${trip.title}`}
                    onEdit={() => setEditingTrip(trip)}
                    deleting={pendingRemoveIds.includes(trip.id)}
                    onDelete={() => void dispatch(removeTrip(trip.id))}
                    confirmHint="Das Ziel bleibt in deiner Wishlist."
                  />
                }
              />
            </li>
          ))}
        </ul>
      </section>
    );
  }

  return (
    <section className="page-container py-10">
      <header>
        <h1 className="font-display text-5xl">Meine Reisen</h1>
        <p className="mt-3 max-w-[62ch] text-[15px] leading-relaxed text-ink-soft">
          Hier landen alle Ziele aus deiner Wishlist, für die du einen Zeitraum festgelegt hast –
          mit Notizen zu Unterkunft, Anreise und Ideen vor Ort.
        </p>
      </header>

      <div className="mt-6 empty:hidden">
        <FormError message={removeError} />
      </div>

      {isLoading && (
        <div className="mt-10">
          <LoadingState message="Reisen werden geladen …" />
        </div>
      )}

      {!isLoading && error && (
        <div className="mt-10">
          <ErrorState
            title="Reisen konnten nicht geladen werden"
            message={error}
            onRetry={handleRetry}
          />
        </div>
      )}

      {!isLoading && !error && trips.length === 0 && (
        <section className="mt-10 rounded-xl border border-dashed border-field bg-white px-6 py-14 text-center">
          <p
            aria-hidden="true"
            className="mx-auto grid size-14 place-items-center rounded-full bg-teal-soft font-mono text-teal-ink"
          >
            0
          </p>
          <h2 className="mt-5 font-display text-3xl">Noch keine Reise geplant</h2>
          <p className="mx-auto mt-3 max-w-[48ch] text-[15px] leading-relaxed text-ink-soft">
            Such dir ein Ziel aus deiner Wishlist aus und klick auf „Reise planen“. Zeitraum und
            Notizen reichen für den Anfang.
          </p>
          <Link to="/wishlist" className="btn-primary mt-6 inline-block px-6 py-3 text-[14px]">
            Zur Wishlist
          </Link>
        </section>
      )}

      {!isLoading &&
        !error &&
        renderSection(
          'trips-upcoming',
          'Kommende Reisen',
          upcoming,
          `${formatTripCount(upcoming.length)} · ${formatNights(upcomingNights)}`,
        )}
      {!isLoading &&
        !error &&
        renderSection('trips-past', 'Vergangene Reisen', past, formatTripCount(past.length))}

      <EditTripDialog trip={editingTrip} onClose={() => setEditingTrip(null)} />
    </section>
  );
}
