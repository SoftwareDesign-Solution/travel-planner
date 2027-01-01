/** WishlistPage – persönliche Wishlist unter `/wishlist` (nur mit Anmeldung). */

/* Imports */
import type { Metadata } from 'next';

import Link from 'next/link';
import { redirect } from 'next/navigation';

import { DestinationGrid } from '@/components/DestinationGrid';
import { Pagination } from '@/components/pagination/Pagination';
import { ResultInfo } from '@/components/pagination/ResultInfo';
import { PlanTripButton } from '@/components/trips/PlanTripButton';
import { TripPlannedHint } from '@/components/trips/TripPlannedHint';
import { EmptyState } from '@/components/ui/EmptyState';
import { UrlDestinationFilters } from '@/components/UrlDestinationFilters';
import { WishlistEntryActions } from '@/components/wishlist/WishlistEntryActions';
import { verifySession } from '@/lib/session';
import { SORT_FIELD_LABELS } from '@/schemas/destination-filter.schema';
import { toWishlistFormInput } from '@/schemas/wishlist.schema';
import { getTrips } from '@/services/trip.service';
import { getWishlistOverview, getWishlistPage } from '@/services/wishlist.service';
import { parseFilterParams, type SearchParamsRecord } from '@/utils/destination-filter-params';
import { toIsoDate } from '@/utils/iso-date';
import { DEFAULT_PAGE_SIZE, hrefFor, parsePagination } from '@/utils/pagination-params';
import { findNextTrip } from '@/utils/trip-dates';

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
  const { userId, user } = await verifySession('/wishlist');
  const params = await searchParams;
  const filter = {
    ...parseFilterParams(params),
    search: (params.search as string)?.toLowerCase() ?? '',
  };
  const { page, pageSize } = parsePagination(params);
  const [{ items, total }, { entryCount, availableTags }, trips] = await Promise.all([
    getWishlistPage(userId, filter, { page, pageSize }),
    // Anzahl und Tags aus allen Einträgen, damit gewählte Tags beim Filtern nicht verschwinden
    getWishlistOverview(userId),
    getTrips(userId),
  ]);

  // Seite gibt es nicht (mehr), z. B. ?page=9: auf die letzte umleiten
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  if (page > pageCount) redirect(hrefFor(params, pageCount));

  /* Derived Values */
  // Zurücksetzen entfernt die Filter, die gewählte Seitengröße bleibt
  const resetHref = pageSize === DEFAULT_PAGE_SIZE ? '/wishlist' : `/wishlist?pageSize=${pageSize}`;
  // Heutiger Tag vom Server (gleicher Wert für Hinweis und Formular, kein Hydration Mismatch)
  const today = toIsoDate(new Date());

  /* Render */
  return (
    <section className="page-container py-10">
      <header className="mb-8">
        <h1 className="font-display text-4xl">Meine Wishlist</h1>
        <p className="mt-2 text-[15px] text-ink-soft">
          Hallo {user.firstName}, hier sammelst du deine Reiseziele.
        </p>
      </header>

      {entryCount === 0 ? (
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

          {total === 0 ? (
            <EmptyState
              title="Keine passenden Einträge"
              description="Passe die Suche oder die Filter an, um mehr Einträge zu sehen."
              action={
                <Link href={resetHref} className="btn-ghost inline-block">
                  Filter zurücksetzen
                </Link>
              }
            />
          ) : (
            // group: LinkPending und PageSizeSelect melden darüber, dass die nächste Seite lädt
            <div className="group">
              <h2 className="sr-only">Gemerkte Reiseziele</h2>
              <ResultInfo page={page} pageSize={pageSize} total={total} params={params} />
              <div className="transition-opacity group-has-data-pending:opacity-60">
                <DestinationGrid
                  items={items}
                  columns={4}
                  // Nur Kopien aus dem Katalog haben eine Detailseite
                  getHref={(entry) =>
                    entry.destinationId ? `/destinations/${entry.slug}` : undefined
                  }
                  renderActions={(entry) => {
                    const nextTrip = findNextTrip(
                      trips.filter((trip) => trip.wishlistId === entry.id),
                      today,
                    );
                    return (
                      <div className="flex flex-col gap-2 pt-1">
                        {nextTrip && <TripPlannedHint startDate={nextTrip.startDate} />}
                        {/* Nur die Kartendaten an den Browser, nicht `details` */}
                        <PlanTripButton
                          entry={{
                            id: entry.id,
                            title: entry.title,
                            country: entry.country,
                            imageUrl: entry.imageUrl,
                            price: entry.price,
                            duration: entry.duration,
                            durationMax: entry.durationMax,
                          }}
                          today={today}
                        />
                        <WishlistEntryActions
                          id={entry.id}
                          title={entry.title}
                          formValues={toWishlistFormInput(entry)}
                        />
                      </div>
                    );
                  }}
                />
              </div>
              <Pagination
                page={page}
                pageCount={pageCount}
                params={params}
                sortLabel={SORT_FIELD_LABELS[filter.sortField]}
              />
            </div>
          )}
        </>
      )}
    </section>
  );
}
