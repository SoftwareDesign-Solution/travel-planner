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
 * Den Benutzer liest die Seite selbst mit `verifySession` – das ist die
 * verbindliche Prüfung; der Proxy hat vorher nur das Cookie geprüft. Geladen
 * werden nur seine Einträge.
 *
 * Pagination: `page` und `pageSize` stehen wie die Filter in der Adresse. Seitdem
 * filtert, sortiert und zählt die Datenbank (`getWishlistPage`), vorher
 * `filterDestinations` in JavaScript. Gibt es die Seite nicht (mehr), z. B. nach dem
 * Löschen des letzten Eintrags darauf, leitet die Seite auf die letzte um. Beim
 * Blättern bleibt die alte Seite sichtbar und wird blass (`LinkPending`);
 * `loading.tsx` erscheint nur beim Öffnen der Wishlist.
 *
 * Karten-Aktionen über {@link WishlistEntryActions}: „Löschen“ mit Rückfrage,
 * „Bearbeiten“ im Dialog. Die Startwerte bereitet die Seite hier auf dem Server
 * vor (`toWishlistFormInput`), so geht nur das Nötige an den Browser. Nur Kopien aus dem Katalog
 * verlinken auf die Detailseite; eigene Einträge haben keine.
 *
 * Ab Phase 11 lädt die Seite die Reisen mit: „Reise planen“ ({@link PlanTripButton})
 * steht über Bearbeiten/Löschen, bei geplanter Reise zeigt die Karte „Geplant: …“
 * ({@link TripPlannedHint}). Den heutigen Tag gibt die Seite auf dem Server vor.
 *
 * Ab Phase 11a steht über den Filtern die Leiste {@link WishlistSummary} mit
 * Reisezeitraum und Anzahl der Ziele – auch bei leerer Wishlist.
 *
 * React-App zum Vergleich: `WishlistPage` mit `fetchWishlist` im Slice,
 * Filterzustand über den Custom Hook `useDestinationFilter`.
 */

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
import { WishlistSummary } from '@/components/wishlist/WishlistSummary';
import { verifySession } from '@/lib/session';
import { SORT_FIELD_LABELS } from '@/schemas/destination-filter.schema';
import { toWishlistFormInput } from '@/schemas/wishlist.schema';
import { getTravelPeriod } from '@/services/travel-period.service';
import { getTrips } from '@/services/trip.service';
// import { getWishlist } from '@/services/wishlist.service';
import { getWishlistOverview, getWishlistPage } from '@/services/wishlist.service';
import { parseFilterParams, type SearchParamsRecord } from '@/utils/destination-filter-params';
// import { collectTags, filterDestinations } from '@/utils/filter-destinations';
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
  // Vor Phase 11: nur die Wishlist
  // const [entries, params] = await Promise.all([getWishlist(user.id), searchParams]);
  // Ab Phase 11: Reisen für „Geplant: …“ parallel mitladen
  // const [entries, trips, params] = await Promise.all([
  //   getWishlist(user.id),
  //   getTrips(user.id),
  //   searchParams,
  // ]);
  // Ab Phase 11a: auch den Reisezeitraum
  // Vor der Pagination: ganze Wishlist, gefiltert in JavaScript
  // const [entries, trips, period, params] = await Promise.all([
  //   getWishlist(userId),
  //   getTrips(userId),
  //   getTravelPeriod(userId),
  //   searchParams,
  // ]);
  const params = await searchParams;
  const filter = parseFilterParams(params);
  const { page, pageSize } = parsePagination(params);
  const [{ items, total }, { entryCount, availableTags }, trips, period] = await Promise.all([
    getWishlistPage(userId, filter, { page, pageSize }),
    // Anzahl und Tags aus allen Einträgen, damit gewählte Tags beim Filtern nicht verschwinden
    getWishlistOverview(userId),
    getTrips(userId),
    getTravelPeriod(userId),
  ]);

  // Seite gibt es nicht (mehr), z. B. ?page=9: auf die letzte umleiten
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  if (page > pageCount) redirect(hrefFor(params, pageCount));

  /* Derived Values */
  // Vor der Pagination:
  // const filter = parseFilterParams(params);
  // const visibleEntries = filterDestinations(entries, filter);
  // const availableTags = collectTags(entries);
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

      <WishlistSummary period={period} entryCount={entryCount} today={today} />

      {/* Vor dem Laden der Wishlist: Platzhalter
      <p className="mt-3 text-[15px] text-ink-soft">
        Hallo {user.firstName}, hier entsteht deine Wishlist.
      </p>
      */}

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
              {/* Vor der Pagination: DestinationGrid direkt hier, mit items={visibleEntries} */}
              <div className="transition-opacity group-has-data-pending:opacity-60">
                <DestinationGrid
                  items={items}
                  columns={4}
                  // Vor Phase 11a: nur Kopien aus dem Katalog hatten eine Detailseite
                  // getHref={(entry) =>
                  //   entry.destinationId ? `/destinations/${entry.slug}` : undefined
                  // }
                  // Auch Ziele der KI haben einen Slug; selbst angelegte bleiben ohne Link
                  getHref={(entry) => (entry.slug ? `/destinations/${entry.slug}` : undefined)}
                  // Vor dem Bearbeiten: nur Löschen
                  // renderActions={(entry) => (
                  //   <WishlistEntryActions id={entry.id} title={entry.title} />
                  // )}
                  // Vor Phase 11: nur Bearbeiten und Löschen
                  // renderActions={(entry) => (
                  //   <WishlistEntryActions
                  //     id={entry.id}
                  //     title={entry.title}
                  //     formValues={toWishlistFormInput(entry)}
                  //   />
                  // )}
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
