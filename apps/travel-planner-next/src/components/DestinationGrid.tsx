/**
 * DestinationGrid – Raster aus Reisezielkarten für Katalog und Wishlist.
 *
 * @remarks
 * Server Component ohne eigenen Zustand: Laden und Fehler übernehmen
 * `loading.tsx` und `error.tsx` der Seiten, den Leerzustand entscheidet die
 * Seite selbst. Das Raster legt nur die Karten aus.
 *
 * Wie in der React-App kommen Link und Aktionszeile je Karte über Funktionen
 * herein (`getHref`, `renderActions`): Katalog „Zur Wishlist“, Wishlist
 * „Bearbeiten“/„Löschen“. Die Funktionen laufen auf dem Server; sie liefern
 * fertige Elemente, auch Client-Komponenten wie {@link AddToWishlistButton}.
 *
 * React-App zum Vergleich: `DestinationList` mit Lade-, Fehler- und
 * Leerzustand, weil dort die Daten im Browser geladen werden.
 */

/* Imports */
import type { ReactNode } from 'react';

import { type CardDestination, DestinationCard } from './DestinationCard';

/* Interfaces / Types */

/** Eintrag im Raster: Reiseziel oder Wishlist-Eintrag mit eindeutiger ID. */
export type GridItem = CardDestination & { id: number };

/* Constants */

/** Erste Reihe im größten Raster (drei Spalten). */
const EAGER_COUNT = 3;

/* Props */
export interface DestinationGridProps<T extends GridItem> {
  /** Anzuzeigende Einträge, bereits gefiltert und sortiert. */
  items: readonly T[];
  /** Ziel des Titel-Links; ohne Rückgabe ist der Titel Text. */
  getHref?: (item: T) => string | undefined;
  /** Aktionszeile je Karte. */
  renderActions?: (item: T) => ReactNode;
  /** Saison zusätzlich in der Meta-Zeile zeigen. */
  showSeasonInMeta?: boolean;
}

/* Component */
export function DestinationGrid<T extends GridItem>({
  items,
  getHref,
  renderActions,
  showSeasonInMeta,
}: DestinationGridProps<T>) {
  /* Render */
  return (
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item, index) => (
        <li key={item.id} className="grid">
          <DestinationCard
            destination={item}
            href={getHref?.(item)}
            actions={renderActions?.(item)}
            showSeasonInMeta={showSeasonInMeta}
            // Erste Reihe sofort laden, der Rest beim Scrollen
            eager={index < EAGER_COUNT}
          />
        </li>
      ))}
    </ul>
  );
}
