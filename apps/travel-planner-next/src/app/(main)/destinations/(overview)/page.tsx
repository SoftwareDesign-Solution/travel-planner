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
 * `dynamic = 'force-dynamic'`: Die Seite wird bei jeder Anfrage auf dem Server
 * gerendert. Ohne diese Angabe würde Next.js sie beim Build einmalig erzeugen –
 * dafür bräuchte schon `next build` eine erreichbare Datenbank, und neue
 * Reiseziele erschienen erst nach dem nächsten Build.
 * 
 * @workshop next
 * @exercise next/01.2 Grundstruktur des Travel Planners erstellen\Startseite und Katalogseite anlegen
 */

/* Imports */
import type { Metadata } from 'next';

import Link from 'next/link';

// import { DestinationCard } from '@/components/DestinationCard';
import { DestinationGrid } from '@/components/DestinationGrid';
import { EmptyState } from '@/components/ui/EmptyState';
import { UrlDestinationFilters } from '@/components/UrlDestinationFilters';
import { AddToWishlistButton } from '@/components/wishlist/AddToWishlistButton';
import { getCurrentUser } from '@/lib/session';
import { getDestinations } from '@/services/destination.service';
import { getWishlist } from '@/services/wishlist.service';
import { parseFilterParams, type SearchParamsRecord } from '@/utils/destination-filter-params';
import { collectTags, filterDestinations } from '@/utils/filter-destinations';

/* Route Segment Config */
export const dynamic = 'force-dynamic';

/* Metadata */
export const metadata: Metadata = {
  title: 'Ziele entdecken',
};

/* Props */
interface DestinationsPageProps {
  /** Suchparameter der Adresse; seit Next.js 15 als Promise. */
  searchParams: Promise<SearchParamsRecord>;
}

/* Component */
export default async function DestinationsPage({ searchParams }: DestinationsPageProps) {
  /* Daten */
  // Vor der Wishlist: nur Katalog und Suchparameter
  // const [destinations, params] = await Promise.all([getDestinations(), searchParams]);
  const [destinations, params, user] = await Promise.all([
    getDestinations(),
    searchParams,
    getCurrentUser(),
  ]);
  // Gemerkte Reiseziele des Benutzers (Gäste: keine)
  const wishlist = user ? await getWishlist(user.id) : [];

  /* Derived Values */
  const filter = parseFilterParams(params);
  const visibleDestinations = filterDestinations(destinations, filter);
  // Tags aus allen Reisezielen, damit gewählte Tags beim Filtern nicht verschwinden
  const availableTags = collectTags(destinations);
  const wishlistIds = new Set(wishlist.map((entry) => entry.destinationId));

  /* Render */
  return (
    <section className="page-container py-10">
      <h1 className="mb-8 font-display text-4xl">Ziele entdecken</h1>

      {/* @exercise-begin next/02.1 DestinationCard und DestinationGrid erstellen\Karte und Raster erstellen */}
      {/* @solution-start */}

      {/* Leerer Katalog: lokal mit pnpm next:db:seed befüllen */}
      {destinations.length === 0 ? (
        <EmptyState
          title="Noch keine Reiseziele"
          description="Sobald Reiseziele im Katalog stehen, erscheinen sie hier."
        />
      ) : (
        /** @exercise-begin next/03 Detailseiten für Reiseziele erstellen */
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
              renderActions={(destination) => (
                /** @exercise-begin next/10 CRUD-Funktionen für die Wishlist implementieren */
                /** @solution-start */
                <AddToWishlistButton
                  destinationId={destination.id}
                  title={destination.title}
                  added={wishlistIds.has(destination.id)}
                  isAuthenticated={user !== null}
                />
                /** @solution-end */
                /** @exercise-end */
              )}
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
