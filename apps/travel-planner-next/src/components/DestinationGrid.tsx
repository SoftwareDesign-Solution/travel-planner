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
 * 
 * @workshop next
 * @exercise next/02.1 DestinationCard und DestinationGrid erstellen\Karte und Raster erstellen
 */

/* Imports */
import type { ReactNode } from 'react';

import { type CardDestination, DestinationCard } from './DestinationCard';

/* Interfaces / Types */

/** Eintrag im Raster: Reiseziel oder Wishlist-Eintrag mit eindeutiger ID. */
export type GridItem = CardDestination & { id: number };

/* Constants */

// Vor der Pagination: immer drei Spalten
// /** Erste Reihe im größten Raster (drei Spalten). */
// const EAGER_COUNT = 3;

/** Klassen je Spaltenzahl; vollständig ausgeschrieben, damit Tailwind sie findet. */
const GRID_COLUMNS = {
  3: 'sm:grid-cols-2 lg:grid-cols-3',
  4: 'sm:grid-cols-2 xl:grid-cols-4',
} as const;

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
  /** Spalten auf großen Bildschirmen; die Wishlist zeigt vier (Seitengrößen 4, 8, 12). */
  columns?: keyof typeof GRID_COLUMNS;
}

/* Component */
export function DestinationGrid<T extends GridItem>({
  items,
  getHref,
  renderActions,
  showSeasonInMeta,
  columns = 3,
}: DestinationGridProps<T>) {
  /* Render */
  return (
    // Vorher: <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
    <ul className={`grid gap-6 ${GRID_COLUMNS[columns]}`}>
      {items.map((item, index) => (
        <li key={item.id} className="grid">
          <DestinationCard
            destination={item}
            href={getHref?.(item)}
            actions={renderActions?.(item)}
            showSeasonInMeta={showSeasonInMeta}
            // Erste Reihe sofort laden, der Rest beim Scrollen
            eager={index < columns}
          />
        </li>
      ))}
    </ul>
  );
}
