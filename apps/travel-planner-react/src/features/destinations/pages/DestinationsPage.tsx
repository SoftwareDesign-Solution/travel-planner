/**
 * DestinationsPage – Katalogseite „Reiseziele entdecken“ mit allen Reisezielen.
 *
 * @remarks
 * Lädt die Reiseziele und zeigt Lade-, Fehler- und Leerzustand. Basics: Laden
 * per `useEffect`/`useState` direkt in der Seite (auskommentiert). Advanced:
 * Redux Toolkit (`destinations.slice.ts`) und `DestinationList`. Filter kommen in Phase 6.
 */

/* Imports */
// import { useEffect, useState } from 'react';
import { useEffect } from 'react';

// import type { Destination } from '@/schemas/destination.schema';
import { useAppDispatch, useAppSelector } from '@/app/store';

// import { DestinationCard } from '@/components/DestinationCard';
// import { EmptyState } from '@/components/EmptyState';
// import { ErrorState } from '@/components/ErrorState';
// import { LoadingState } from '@/components/LoadingState';
import { DestinationList } from '../components/DestinationList';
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
  const destinations = useAppSelector(selectDestinations);
  const status = useAppSelector(selectDestinationsStatus);
  const error = useAppSelector(selectDestinationsError);

  /* Derived Values */
  // „idle“ zählt mit, damit vor dem ersten Abruf kein Leerzustand aufblitzt
  const isLoading = status === 'idle' || status === 'loading';

  /* Functions / Event Handlers */
  function handleRetry() {
    void dispatch(fetchDestinations());
  }

  /* Effects */
  useEffect(() => {
    // Nur einmal laden; beim erneuten Öffnen der Seite bleiben die Daten im Store
    if (status === 'idle') {
      void dispatch(fetchDestinations());
    }
  }, [dispatch, status]);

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

      <DestinationList
        destinations={destinations}
        isLoading={isLoading}
        error={error}
        onRetry={handleRetry}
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
