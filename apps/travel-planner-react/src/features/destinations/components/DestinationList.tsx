/**
 * DestinationList – Raster von Reisezielkarten mit Lade-, Fehler- und Leerzustand.
 *
 * @remarks
 * Kapselt die Zustandsanzeige, damit Seiten nur noch Daten und Status übergeben.
 * Pro Eintrag kann über `renderActions` eine Aktionszeile (z. B. „Zur Wishlist“)
 * ergänzt werden.
 *
 * @workshop react-advanced
 */

/* Imports */
import type { ReactNode } from 'react';

import { type CardDestination, DestinationCard } from '@/components/DestinationCard';
import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
import { LoadingState } from '@/components/LoadingState';

/* Props */
export interface DestinationListProps<T extends CardDestination & { id: number }> {
  /** Anzuzeigende Reiseziele bzw. Wishlist-Einträge. */
  destinations: T[];
  /** Daten werden gerade geladen. */
  isLoading: boolean;
  /** Fehlermeldung beim Laden, sonst `null`. */
  error: string | null;
  /** Lädt erneut, z. B. nach einem Fehler. */
  onRetry?: () => void;
  /** Überschrift im Fehlerfall. */
  errorTitle?: string;
  /** Überschrift, wenn keine Einträge vorhanden sind. */
  emptyTitle?: string;
  /** Optionaler Text bzw. Aktion im Leerzustand. */
  emptyDescription?: string;
  emptyAction?: ReactNode;
  /** Optionale Aktionszeile je Karte. */
  renderActions?: (destination: T) => ReactNode;
  // /** Wird beim Klick auf den Kartentitel aufgerufen, z. B. zum Öffnen der Detailseite. */
  // onOpen?: (destination: T) => void;
  /** Link-Ziel des Kartentitels je Eintrag; `undefined` = Titel ohne Link. */
  getLink?: (destination: T) => string | undefined;
}

/* Component */
export function DestinationList<T extends CardDestination & { id: number }>({
  destinations,
  isLoading,
  error,
  onRetry,
  errorTitle = 'Reiseziele konnten nicht geladen werden',
  emptyTitle = 'Noch keine Reiseziele vorhanden',
  emptyDescription,
  emptyAction,
  renderActions,
  // onOpen,
  getLink,
}: DestinationListProps<T>) {
  /* Render */
  if (isLoading) {
    return <LoadingState message="Reiseziele werden geladen …" />;
  }

  if (error) {
    return <ErrorState title={errorTitle} message={error} onRetry={onRetry} />;
  }

  if (destinations.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} action={emptyAction} />;
  }

  return (
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {destinations.map((destination) => (
        <li key={destination.id} className="grid">
          <DestinationCard
            destination={destination}
            actions={renderActions?.(destination)}
            // onOpen={onOpen ? () => onOpen(destination) : undefined}
            to={getLink?.(destination)}
          />
        </li>
      ))}
    </ul>
  );
}
