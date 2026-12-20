/**
 * WishlistPage – persönliche Wishlist unter `/wishlist` (nur mit Anmeldung).
 *
 * @remarks
 * Aufgebaut wie die Katalog-Übersicht: Server Component, Laden und Fehler über
 * `loading.tsx` und `error.tsx` dieses Ordners, Filter in der Adresse
 * (`searchParams`) mit denselben Funktionen und derselben Filterleiste
 * ({@link UrlDestinationFilters}). Die Filter gelten nur für diese Seite – die
 * Adresse `/wishlist?season=Sommer` ist unabhängig vom Katalog.
 *
 * Den Benutzer liest die Seite selbst mit `requireUser` – das Layout von
 * `(protected)` hat ihn schon geprüft, dank `cache` kostet der zweite Aufruf
 * nichts. Geladen werden nur seine Einträge (`getWishlist(user.id)`).
 *
 * Karten-Aktionen über {@link WishlistEntryActions}: „Löschen“ mit Rückfrage,
 * „Bearbeiten“ im Dialog. Die Startwerte bereitet die Seite hier auf dem Server
 * vor (`toWishlistFormInput`), so geht nur das Nötige an den Browser. Nur Kopien aus dem Katalog
 * verlinken auf die Detailseite; eigene Einträge haben keine.
 *
 * React-App zum Vergleich: `WishlistPage` mit `fetchWishlist` im Slice,
 * Filterzustand über den Custom Hook `useDestinationFilter`.
 */

/* Imports */
import type { Metadata } from 'next';

import Link from 'next/link';

import { DestinationGrid } from '@/components/DestinationGrid';
import { EmptyState } from '@/components/EmptyState';
import { UrlDestinationFilters } from '@/components/UrlDestinationFilters';
import { WishlistEntryActions } from '@/components/WishlistEntryActions';
import { requireUser } from '@/lib/session';
import { toWishlistFormInput } from '@/schemas/wishlist.schema';
import { getWishlist } from '@/services/wishlist.service';
import { parseFilterParams, type SearchParamsRecord } from '@/utils/destination-filter-params';
import { collectTags, filterDestinations } from '@/utils/filter-destinations';

/* Metadata */
export const metadata: Metadata = {
  title: 'Meine Wishlist',
};

/* Props */
interface WishlistPageProps {
  /** Suchparameter der Adresse (Filter); seit Next.js 15 als Promise. */
  searchParams: Promise<SearchParamsRecord>;
}

/* Component */
export default async function WishlistPage({ searchParams }: WishlistPageProps) {
  /* Daten */
  const user = await requireUser('/wishlist');
  const [entries, params] = await Promise.all([getWishlist(user.id), searchParams]);

  /* Derived Values */
  const filter = parseFilterParams(params);
  const visibleEntries = filterDestinations(entries, filter);
  // Tags aus allen Einträgen, damit gewählte Tags beim Filtern nicht verschwinden
  const availableTags = collectTags(entries);

  /* Render */
  return (
    <section className="page-container py-10">
      <header className="mb-8">
        <h1 className="font-display text-4xl">Meine Wishlist</h1>
        <p className="mt-2 text-[15px] text-ink-soft">
          Hallo {user.firstName}, hier sammelst du deine Reiseziele.
        </p>
      </header>

      {/* Vor dem Laden der Wishlist: Platzhalter
      <p className="mt-3 text-[15px] text-ink-soft">
        Hallo {user.firstName}, hier entsteht deine Wishlist.
      </p>
      */}

      {entries.length === 0 ? (
        <EmptyState
          title="Deine Wishlist ist noch leer"
          description="Merke dir Reiseziele aus dem Katalog, um sie hier zu sammeln."
          action={
            <Link href="/destinations" className="btn-primary inline-block">
              Ziele entdecken
            </Link>
          }
        />
      ) : (
        <>
          <UrlDestinationFilters filter={filter} availableTags={availableTags} />

          {visibleEntries.length === 0 ? (
            <EmptyState
              title="Keine passenden Einträge"
              description="Passe die Suche oder die Filter an, um mehr Einträge zu sehen."
              action={
                <Link href="/wishlist" className="btn-ghost inline-block">
                  Filter zurücksetzen
                </Link>
              }
            />
          ) : (
            <>
              <h2 className="sr-only">Gemerkte Reiseziele</h2>
              <DestinationGrid
                items={visibleEntries}
                // Nur Kopien aus dem Katalog haben eine Detailseite; eigene Einträge ohne Link
                getHref={(entry) =>
                  entry.destinationId ? `/destinations/${entry.slug}` : undefined
                }
                // Vor dem Bearbeiten: nur Löschen
                // renderActions={(entry) => (
                //   <WishlistEntryActions id={entry.id} title={entry.title} />
                // )}
                renderActions={(entry) => (
                  <WishlistEntryActions
                    id={entry.id}
                    title={entry.title}
                    formValues={toWishlistFormInput(entry)}
                  />
                )}
              />
            </>
          )}
        </>
      )}
    </section>
  );
}
