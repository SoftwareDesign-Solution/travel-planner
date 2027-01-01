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
 *
 * @workshop next
 * @exercise next/10.3 CRUD-Funktionen für die Wishlist implementieren\Wishlist-Seite und Merken-Button
 */

/* Imports */
import type { Metadata } from 'next';

import Link from 'next/link';
/** @exercise-begin next/21 Filterung der Wishlist mit einem KI-Agenten auf den Server verlagern */
/** @solution-start */
import { redirect } from 'next/navigation';
/** @solution-end */
/** @exercise-end */

import { DestinationGrid } from '@/components/DestinationGrid';
/** @exercise-begin next/21 Filterung der Wishlist mit einem KI-Agenten auf den Server verlagern */
/** @solution-start */
import { Pagination } from '@/components/pagination/Pagination';
/** @solution-end */
/** @exercise-end */
/** @exercise-begin next/21 Filterung der Wishlist mit einem KI-Agenten auf den Server verlagern */
/** @solution-start */
import { ResultInfo } from '@/components/pagination/ResultInfo';
/** @solution-end */
/** @exercise-end */
/** @exercise-begin next/17.2 Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen\Reisen planen und anzeigen */
/** @solution-start */
import { PlanTripButton } from '@/components/trips/PlanTripButton';
/** @solution-end */
/** @exercise-end */
/** @exercise-begin next/17.2 Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen\Reisen planen und anzeigen */
/** @solution-start */
import { TripPlannedHint } from '@/components/trips/TripPlannedHint';
/** @solution-end */
/** @exercise-end */
import { EmptyState } from '@/components/ui/EmptyState';
import { UrlDestinationFilters } from '@/components/UrlDestinationFilters';
import { WishlistEntryActions } from '@/components/wishlist/WishlistEntryActions';
/** @exercise-begin next/23 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen */
/** @solution-start */
import { WishlistSummary } from '@/components/wishlist/WishlistSummary';
/** @solution-end */
/** @exercise-end */
import { verifySession } from '@/lib/session';
/** @exercise-begin next/21 Filterung der Wishlist mit einem KI-Agenten auf den Server verlagern */
/** @solution-start */
import { SORT_FIELD_LABELS } from '@/schemas/destination-filter.schema';
/** @solution-end */
/** @exercise-end */
/** @exercise-begin next/11.2 Formular für eigene Ziele mit Validierung erstellen\Einträge bearbeiten */
/** @solution-start */
import { toWishlistFormInput } from '@/schemas/wishlist.schema';
/** @solution-end */
/** @exercise-end */
/** @exercise-begin next/23 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen */
/** @solution-start */
import { getTravelPeriod } from '@/services/travel-period.service';
/** @solution-end */
/** @exercise-end */
/** @exercise-begin next/17.2 Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen\Reisen planen und anzeigen */
/** @solution-start */
import { getTrips } from '@/services/trip.service';
/** @solution-end */
/** @exercise-end */
/** @exercise-begin next/21 Filterung der Wishlist mit einem KI-Agenten auf den Server verlagern */
/** @solution-start */
import { getWishlistOverview, getWishlistPage } from '@/services/wishlist.service';
/** @solution-end */
/** @exercise-starter
import { getWishlist } from '@/services/wishlist.service';
*/
/** @exercise-end */
import { parseFilterParams, type SearchParamsRecord } from '@/utils/destination-filter-params';
/** @exercise-begin next/21 Filterung der Wishlist mit einem KI-Agenten auf den Server verlagern */
/** @solution-start */
import { toIsoDate } from '@/utils/iso-date';
import { DEFAULT_PAGE_SIZE, hrefFor, parsePagination } from '@/utils/pagination-params';
/** @solution-end */
/** @exercise-starter
import { collectTags, filterDestinations } from '@/utils/filter-destinations';
*/
/** @exercise-end */
/** @exercise-begin next/17.2 Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen\Reisen planen und anzeigen */
/** @solution-start */
/** @exercise-begin next/21 Filterung der Wishlist mit einem KI-Agenten auf den Server verlagern */
/** @solution-start */
import { findNextTrip } from '@/utils/trip-dates';
/** @solution-end */
/** @exercise-starter
import { toIsoDate } from '@/utils/iso-date';
import { findNextTrip } from '@/utils/trip-dates';
*/
/** @exercise-end */
/** @solution-end */
/** @exercise-end */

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
  /** @exercise-begin next/16.2 Persönlichen Bereich des Travel Planners schützen\Nach der Anmeldung zurückkehren */
  /** @solution-start */
  const { userId, user } = await verifySession('/wishlist');
  /** @solution-end */
  /** @exercise-starter
  const { userId, user } = await verifySession();
  */
  /** @exercise-end */
  /** @exercise-begin next/17.2 Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen\Reisen planen und anzeigen */
  /** @solution-start */
  /** @exercise-begin next/21 Filterung der Wishlist mit einem KI-Agenten auf den Server verlagern */
  /** @solution-start */
  const params = await searchParams;
  const filter = parseFilterParams(params);
  const { page, pageSize } = parsePagination(params);
  /** @exercise-begin next/23 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen */
  /** @solution-start */
  const [{ items, total }, { entryCount, availableTags }, trips, period] = await Promise.all([
    getWishlistPage(userId, filter, { page, pageSize }),
    // Anzahl und Tags aus allen Einträgen, damit gewählte Tags beim Filtern nicht verschwinden
    getWishlistOverview(userId),
    getTrips(userId),
    getTravelPeriod(userId),
  ]);
  /** @solution-end */
  /** @exercise-starter
  const [{ items, total }, { entryCount, availableTags }, trips] = await Promise.all([
    getWishlistPage(userId, filter, { page, pageSize }),
    // Anzahl und Tags aus allen Einträgen, damit gewählte Tags beim Filtern nicht verschwinden
    getWishlistOverview(userId),
    getTrips(userId),
  ]);
  */
  /** @exercise-end */

  // Seite gibt es nicht (mehr), z. B. ?page=9: auf die letzte umleiten
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  if (page > pageCount) redirect(hrefFor(params, pageCount));
  /** @solution-end */
  /** @exercise-starter
  const [entries, trips, params] = await Promise.all([
    getWishlist(userId),
    getTrips(userId),
    searchParams,
  ]);
  */
  /** @exercise-end */
  /** @solution-end */
  /** @exercise-starter
  const [entries, params] = await Promise.all([getWishlist(userId), searchParams]);
  */
  /** @exercise-end */

  /* Derived Values */
  /** @exercise-begin next/21 Filterung der Wishlist mit einem KI-Agenten auf den Server verlagern */
  /** @solution-start */
  // Zurücksetzen entfernt die Filter, die gewählte Seitengröße bleibt
  const resetHref = pageSize === DEFAULT_PAGE_SIZE ? '/wishlist' : `/wishlist?pageSize=${pageSize}`;
  /** @solution-end */
  /** @exercise-starter
  const filter = parseFilterParams(params);
  const visibleEntries = filterDestinations(entries, filter);
  // Tags aus allen Einträgen, damit gewählte Tags beim Filtern nicht verschwinden
  const availableTags = collectTags(entries);
  */
  /** @exercise-end */
  /** @exercise-begin next/17.2 Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen\Reisen planen und anzeigen */
  /** @solution-start */
  // Heutiger Tag vom Server (gleicher Wert für Hinweis und Formular, kein Hydration Mismatch)
  const today = toIsoDate(new Date());
  /** @solution-end */
  /** @exercise-end */

  /* Render */
  return (
    <section className="page-container py-10">
      <header className="mb-8">
        <h1 className="font-display text-4xl">Meine Wishlist</h1>
        <p className="mt-2 text-[15px] text-ink-soft">
          Hallo {user.firstName}, hier sammelst du deine Reiseziele.
        </p>
      </header>

      {/* @exercise-begin next/23 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen */}
      {/* @solution-start */}
      <WishlistSummary period={period} entryCount={entryCount} today={today} />

      {/* @solution-end */}
      {/* @exercise-end */}
      {/* @exercise-begin next/21 Filterung der Wishlist mit einem KI-Agenten auf den Server verlagern */}
      {/* @solution-start */}
      {entryCount === 0 ? (
        /** @solution-end */
        /** @exercise-starter
      {entries.length === 0 ? (
        */
        /** @exercise-end */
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

          {/* @exercise-begin next/21 Filterung der Wishlist mit einem KI-Agenten auf den Server verlagern */}
          {/* @solution-start */}
          {total === 0 ? (
            /** @solution-end */
            /** @exercise-starter
          {visibleEntries.length === 0 ? (
            */
            /** @exercise-end */
            <EmptyState
              title="Keine passenden Einträge"
              description="Passe die Suche oder die Filter an, um mehr Einträge zu sehen."
              action={
                /** @exercise-begin next/21 Filterung der Wishlist mit einem KI-Agenten auf den Server verlagern */
                /** @solution-start */
                <Link href={resetHref} className="btn-ghost inline-block">
                  Filter zurücksetzen
                </Link>
                /** @solution-end */
                /** @exercise-starter
                <Link href="/wishlist" className="btn-ghost inline-block">
                  Filter zurücksetzen
                </Link>
                */
                /** @exercise-end */
              }
            />
          ) : (
            /** @exercise-begin next/21 Filterung der Wishlist mit einem KI-Agenten auf den Server verlagern */
            /** @solution-start */
            // group: LinkPending und PageSizeSelect melden darüber, dass die nächste Seite lädt
            <div className="group">
              <h2 className="sr-only">Gemerkte Reiseziele</h2>
              <ResultInfo page={page} pageSize={pageSize} total={total} params={params} />
              <div className="transition-opacity group-has-data-pending:opacity-60">
                {/* @solution-end */}
                {/* @exercise-end */}
                <DestinationGrid
                  /** @exercise-begin next/21 Filterung der Wishlist mit einem KI-Agenten auf den Server verlagern */
                  /** @solution-start */
                  items={items}
                  columns={4}
                  /** @solution-end */
                  /** @exercise-starter
                  items={visibleEntries}
                  */
                  /** @exercise-end */
                  /** @exercise-begin next/23 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen */
                  /** @solution-start */
                  // Auch Ziele der KI haben einen Slug; selbst angelegte bleiben ohne Link
                  getHref={(entry) => (entry.slug ? `/destinations/${entry.slug}` : undefined)}
                  /** @solution-end */
                  /** @exercise-starter
                  // Nur Kopien aus dem Katalog haben eine Detailseite
                  getHref={(entry) =>
                    entry.destinationId ? `/destinations/${entry.slug}` : undefined
                  }
                  */
                  /** @exercise-end */
                  /** @exercise-begin next/11.2 Formular für eigene Ziele mit Validierung erstellen\Einträge bearbeiten */
                  /** @solution-start */
                  /** @exercise-begin next/17.2 Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen\Reisen planen und anzeigen */
                  /** @solution-start */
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
                  /** @solution-end */
                  /** @exercise-starter
                  renderActions={(entry) => (
                    <WishlistEntryActions
                      id={entry.id}
                      title={entry.title}
                      formValues={toWishlistFormInput(entry)}
                    />
                  )}
                  */
                  /** @exercise-end */
                  /** @solution-end */
                  /** @exercise-starter
                  renderActions={(entry) => <WishlistEntryActions id={entry.id} title={entry.title} />}
                  */
                  /** @exercise-end */
                />
                {/* @exercise-begin next/21 Filterung der Wishlist mit einem KI-Agenten auf den Server verlagern */}
                {/* @solution-start */}
              </div>
              <Pagination
                page={page}
                pageCount={pageCount}
                params={params}
                sortLabel={SORT_FIELD_LABELS[filter.sortField]}
              />
            </div>
            /** @solution-end */
            /** @exercise-end */
          )}
        </>
      )}
    </section>
  );
}
