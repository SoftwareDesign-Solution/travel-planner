/**
 * DestinationsPage – Katalogseite „Reiseziele entdecken“ mit allen Reisezielen.
 *
 * @remarks
 * Lädt die Reiseziele über den Destination-Service und zeigt Lade-, Fehler- und
 * Leerzustand. Das Laden mit `useEffect` ist der Basics-Stand; Redux Toolkit und
 * `DestinationList` folgen für Advanced. Filter kommen in Phase 6.
 */

/* Imports */
import { useEffect, useState } from 'react';

import type { Destination } from '@/schemas/destination.schema';

// import { DestinationCard } from '@/components/DestinationCard';
// import { EmptyState } from '@/components/EmptyState';
// import { ErrorState } from '@/components/ErrorState';
// import { LoadingState } from '@/components/LoadingState';
import { DestinationList } from '../components/DestinationList';
import { getDestinations } from '../services/destination.service';

/* Component */
export function DestinationsPage() {
  /* State */
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // Erhöhen löst ein erneutes Laden aus („Erneut versuchen“)
  const [reloadCount, setReloadCount] = useState(0);

  /* Functions / Event Handlers */
  function handleRetry() {
    setReloadCount((count) => count + 1);
  }

  /* Effects */
  useEffect(() => {
    // Verhindert veraltete Updates, wenn der Effekt vorher beendet wird (z. B. StrictMode)
    let ignore = false;

    setIsLoading(true);
    setError(null);

    getDestinations()
      .then((data) => {
        if (!ignore) setDestinations(data);
      })
      .catch((err: unknown) => {
        if (!ignore) setError(err instanceof Error ? err.message : String(err));
      })
      .finally(() => {
        if (!ignore) setIsLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [reloadCount]);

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
