/**
 * Katalog-Übersicht `/destinations` – alle Reiseziele mit Filter.
 *
 * @remarks
 * Server Component: liest den Katalog direkt über den Destination-Service.
 * Laden und Fehler übernehmen `loading.tsx` und `error.tsx` dieses Ordners; den
 * Leerzustand entscheidet die Seite selbst, weil er kein Fehler ist.
 *
 * Filter, Suche und Sortierung stehen in der Adresse (`searchParams`) und werden
 * hier auf dem Server angewendet – mit denselben Funktionen wie in der React-App
 * (`filterDestinations`, `collectTags`). Die Filterleiste
 * ({@link UrlDestinationFilters}) schreibt Änderungen in die Adresse; Next.js
 * rendert die Seite dann neu.
 *
 * „Zur Wishlist“: Die Seite lädt die Wishlist des angemeldeten Benutzers mit
 * und gibt jeder Karte mit, ob das Ziel schon gemerkt ist. Den Klick übernimmt
 * {@link AddToWishlistButton} mit einer Server Action.
 *
 * @workshop next
 * @exercise next/01.2 Grundstruktur des Travel Planners erstellen\Startseite und Katalogseite anlegen
 */

/* Imports */
/** @exercise-begin next/05.1 Reiseziel-Detailseiten für Suchmaschinen optimieren\Titel und Beschreibung setzen */
/** @solution-start */
import type { Metadata } from 'next';

/** @solution-end */
/** @exercise-end */
/** @exercise-begin next/03.2 Detailseiten für Reiseziele erstellen\Filter verknüpfen */
/** @solution-start */
import Link from 'next/link';

/** @solution-end */
/** @exercise-end */
/** @exercise-begin next/02.2 DestinationCard und DestinationGrid erstellen\Reiseziele laden und anzeigen */
/** @solution-start */
import { DestinationGrid } from '@/components/DestinationGrid';
import { EmptyState } from '@/components/ui/EmptyState';
/** @exercise-begin next/03.2 Detailseiten für Reiseziele erstellen\Filter verknüpfen */
/** @solution-start */
import { UrlDestinationFilters } from '@/components/UrlDestinationFilters';
/** @solution-end */
/** @exercise-end */
/** @exercise-begin next/10.3 CRUD-Funktionen für die Wishlist implementieren\Wishlist-Seite und Merken-Button */
/** @solution-start */
import { AddToWishlistButton } from '@/components/wishlist/AddToWishlistButton';
/** @solution-end */
/** @exercise-end */
/** @exercise-begin next/10.3 CRUD-Funktionen für die Wishlist implementieren\Wishlist-Seite und Merken-Button */
/** @solution-start */
import { getCurrentUser } from '@/lib/session';
/** @solution-end */
/** @exercise-end */
import { getDestinations } from '@/services/destination.service';
/** @exercise-begin next/10.3 CRUD-Funktionen für die Wishlist implementieren\Wishlist-Seite und Merken-Button */
/** @solution-start */
import { getWishlist } from '@/services/wishlist.service';
/** @solution-end */
/** @exercise-end */
/** @exercise-begin next/03.2 Detailseiten für Reiseziele erstellen\Filter verknüpfen */
/** @solution-start */
import { parseFilterParams, type SearchParamsRecord } from '@/utils/destination-filter-params';
import { collectTags, filterDestinations } from '@/utils/filter-destinations';
/** @solution-end */
/** @exercise-end */
/** @solution-end */
/** @exercise-end */

/** @exercise-begin next/05.1 Reiseziel-Detailseiten für Suchmaschinen optimieren\Titel und Beschreibung setzen */
/** @solution-start */
/* Metadata */
export const metadata: Metadata = {
  title: 'Ziele entdecken',
};

/** @solution-end */
/** @exercise-end */
/** @exercise-begin next/03.2 Detailseiten für Reiseziele erstellen\Filter verknüpfen */
/** @solution-start */
/* Props */
interface DestinationsPageProps {
  /** Suchparameter der Adresse; seit Next.js 15 als Promise. */
  searchParams: Promise<SearchParamsRecord>;
}

/** @solution-end */
/** @exercise-end */
/* Component */
/** @exercise-begin next/02.2 DestinationCard und DestinationGrid erstellen\Reiseziele laden und anzeigen */
/** @solution-start */
/** @exercise-begin next/03.2 Detailseiten für Reiseziele erstellen\Filter verknüpfen */
/** @solution-start */
export default async function DestinationsPage({ searchParams }: DestinationsPageProps) {
  /** @solution-end */
  /** @exercise-starter
export default async function DestinationsPage() {
*/
  /** @exercise-end */
  /* Daten */
  /** @exercise-begin next/03.2 Detailseiten für Reiseziele erstellen\Filter verknüpfen */
  /** @solution-start */
  /** @exercise-begin next/10.3 CRUD-Funktionen für die Wishlist implementieren\Wishlist-Seite und Merken-Button */
  /** @solution-start */
  /** @exercise-begin next/12.1 Wishlist nach Änderungen aktualisieren\Cache Components aktivieren */
  /** @solution-start */
  // Zuerst auf die Suchparameter warten: Alles danach läuft erst bei der Anfrage, nicht beim Build
  const params = await searchParams;
  const [destinations, user] = await Promise.all([getDestinations(), getCurrentUser()]);
  // Gemerkte Reiseziele des Benutzers (Gäste: keine)
  const wishlist = user ? await getWishlist(user.id) : [];
  /** @solution-end */
  /** @exercise-starter
  const [destinations, params, user] = await Promise.all([
    getDestinations(),
    searchParams,
    getCurrentUser(),
  ]);
  const wishlist = user ? await getWishlist(user.id) : [];
  */
  /** @exercise-end */
  /** @solution-end */
  /** @exercise-starter
  const [destinations, params] = await Promise.all([getDestinations(), searchParams]);
  */
  /** @exercise-end */

  /* Derived Values */
  const filter = parseFilterParams(params);
  const visibleDestinations = filterDestinations(destinations, filter);
  // Tags aus allen Reisezielen, damit gewählte Tags beim Filtern nicht verschwinden
  const availableTags = collectTags(destinations);
  /** @exercise-begin next/10.3 CRUD-Funktionen für die Wishlist implementieren\Wishlist-Seite und Merken-Button */
  /** @solution-start */
  const wishlistIds = new Set(wishlist.map((entry) => entry.destinationId));
  /** @solution-end */
  /** @exercise-end */
  /** @solution-end */
  /** @exercise-starter
  const destinations = await getDestinations();
  */
  /** @exercise-end */
  /** @solution-end */
  /** @exercise-starter
export default function DestinationsPage() {
*/
  /** @exercise-end */

  /* Render */
  return (
    <section className="page-container py-10">
      <h1 className="mb-8 font-display text-4xl">Ziele entdecken</h1>

      {/* @exercise-begin next/02.2 DestinationCard und DestinationGrid erstellen\Reiseziele laden und anzeigen */}
      {/* @solution-start */}
      {/* @exercise-begin next/08.1 Reiseziele und Detailinformationen dynamisch laden\Katalog aus der Datenbank laden */}
      {/* @solution-start */}
      {/* Leerer Katalog: lokal mit pnpm db:seed befüllen */}
      {/* @solution-end */}
      {/* @exercise-end */}
      {destinations.length === 0 ? (
        <EmptyState
          title="Noch keine Reiseziele"
          description="Sobald Reiseziele im Katalog stehen, erscheinen sie hier."
        />
      ) : (
        /** @exercise-begin next/03.2 Detailseiten für Reiseziele erstellen\Filter verknüpfen */
        /** @solution-start */
        <>
          <UrlDestinationFilters filter={filter} availableTags={availableTags} />

          {visibleDestinations.length === 0 ? (
            <EmptyState
              title="Keine passenden Reiseziele"
              description="Ändere die Suche oder setze die Filter zurück."
              action={
                <Link href="/destinations" className="btn-primary inline-block">
                  Filter zurücksetzen
                </Link>
              }
            />
          ) : (
            // Raster als eigene Komponente, gemeinsam mit der Wishlist
            <DestinationGrid
              items={visibleDestinations}
              getHref={(destination) => `/destinations/${destination.slug}`}
              /** @exercise-begin next/10.3 CRUD-Funktionen für die Wishlist implementieren\Wishlist-Seite und Merken-Button */
              /** @solution-start */
              renderActions={(destination) => (
                <AddToWishlistButton
                  destinationId={destination.id}
                  title={destination.title}
                  added={wishlistIds.has(destination.id)}
                  /** @exercise-begin next/15.2 Benutzerbezogene Navigation erstellen\Navigation anpassen */
                  /** @solution-start */
                  isAuthenticated={user !== null}
                  /** @solution-end */
                  /** @exercise-end */
                />
              )}
              /** @solution-end */
              /** @exercise-end */
            />
          )}
        </>
        /** @solution-end */
        /** @exercise-starter
        <DestinationGrid items={destinations} />
        */
        /** @exercise-end */
      )}
      {/* @solution-end */}
      {/* @exercise-end */}
    </section>
  );
}
