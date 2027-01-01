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

import { type DestinationCardItem, DestinationCard } from './DestinationCard';

/** @exercise-begin next/21 Filterung der Wishlist mit einem KI-Agenten auf den Server verlagern */
/** @solution-start */
/* Constants */

// Vor der Pagination: immer drei Spalten
// /** Erste Reihe im größten Raster (drei Spalten). */
// const EAGER_COUNT = 3;

/** Klassen je Spaltenzahl; vollständig ausgeschrieben, damit Tailwind sie findet. */
const GRID_COLUMNS = {
  3: 'sm:grid-cols-2 lg:grid-cols-3',
  4: 'sm:grid-cols-2 xl:grid-cols-4',
} as const;

/** @solution-end */
/** @exercise-end */
/* Props */
export interface DestinationGridProps<T extends DestinationCardItem> {
  /** Anzuzeigende Einträge, bereits gefiltert und sortiert. */
  items: readonly T[];
  /** @exercise-begin next/03.1 Detailseiten für Reiseziele erstellen\Detailroute anlegen */
  /** @solution-start */
  /** Ziel des Titel-Links; ohne Rückgabe ist der Titel Text. */
  getHref?: (item: T) => string | undefined;
  /** @solution-end */
  /** @exercise-end */
  /** Aktionszeile je Karte. */
  renderActions?: (item: T) => ReactNode;
  /** @exercise-begin next/21 Filterung der Wishlist mit einem KI-Agenten auf den Server verlagern */
  /** @solution-start */
  /** Spalten auf großen Bildschirmen; die Wishlist zeigt vier (Seitengrößen 4, 8, 12). */
  columns?: keyof typeof GRID_COLUMNS;
  /** @solution-end */
  /** @exercise-end */
}

/* Component */
export function DestinationGrid<T extends DestinationCardItem>({
  items,
  /** @exercise-begin next/03.1 Detailseiten für Reiseziele erstellen\Detailroute anlegen */
  /** @solution-start */
  getHref,
  /** @solution-end */
  /** @exercise-end */
  renderActions,
  /** @exercise-begin next/21 Filterung der Wishlist mit einem KI-Agenten auf den Server verlagern */
  /** @solution-start */
  columns = 3,
  /** @solution-end */
  /** @exercise-end */
}: DestinationGridProps<T>) {
  /* Render */
  return (
    <ul
      /** @exercise-begin next/21 Filterung der Wishlist mit einem KI-Agenten auf den Server verlagern */
      /** @solution-start */
      className={`grid gap-6 ${GRID_COLUMNS[columns]}`}
      /** @solution-end */
      /** @exercise-starter
      className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
      */
      /** @exercise-end */
    >
      {items.map((item, index) => (
        <li key={item.id} className="grid">
          <DestinationCard
            destination={item}
            /** @exercise-begin next/03.1 Detailseiten für Reiseziele erstellen\Detailroute anlegen */
            /** @solution-start */
            href={getHref?.(item)}
            /** @solution-end */
            /** @exercise-end */
            actions={renderActions?.(item)}
            /** @exercise-begin next/05.3 Reiseziel-Detailseiten für Suchmaschinen optimieren\Bilder mit next/image optimieren */
            /** @solution-start */
            // Erste Reihe sofort laden, der Rest beim Scrollen
            /** @exercise-begin next/21 Filterung der Wishlist mit einem KI-Agenten auf den Server verlagern */
            /** @solution-start */
            eager={index < columns}
            /** @solution-end */
            /** @exercise-starter
            eager={index < 3}
            */
            /** @exercise-end */
            /** @solution-end */
            /** @exercise-end */
          />
        </li>
      ))}
    </ul>
  );
}
