/**
 * DestinationDetailPage – Detailseite eines Reiseziels, aufgerufen über den Slug.
 *
 * @remarks
 * Liest den Slug aus der URL (`/destinations/:slug`) und lädt das Reiseziel über
 * `getDestinationBySlug`. Aufbau nach Mockup: Bild, Saison und Tags, Titel,
 * Beschreibung, Faktenleiste, „Beste Reisezeit“, Höhepunkte und ähnliche Ziele;
 * rechts Richtwert mit Kosten und „Zur Wishlist“ sowie die Lage. Bei unbekanntem
 * Slug (404) erscheint die „Nicht gefunden“-Ansicht.
 */

/* Imports */
import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router';

import type { Destination } from '@/schemas/destination.schema';

import { useAppDispatch, useAppSelector } from '@/app/store';
import { ErrorState } from '@/components/ErrorState';
import { LoadingState } from '@/components/LoadingState';
import { NotFoundState } from '@/components/NotFoundState';
import { AddToWishlistAction, useWishlistAction } from '@/features/wishlist';
import { ApiError } from '@/services/api-client';
import { formatCoordinates } from '@/utils/format-coordinates';
import { formatDuration } from '@/utils/format-duration';
import { formatPrice } from '@/utils/format-price';

import { MonthlyRatingChart } from '../components/MonthlyRatingChart';
import { SimilarDestinations } from '../components/SimilarDestinations';
import { getDestinationBySlug } from '../services/destination.service';
import {
  fetchDestinations,
  selectDestinations,
  selectDestinationsStatus,
} from '../store/destinations.slice';

/* Component */
export function DestinationDetailPage() {
  /* Hooks (Store, Router, Formulare, Custom Hooks) */
  const { slug = '' } = useParams();
  const dispatch = useAppDispatch();
  // Katalog aus dem Store, um „Ähnliche Ziele“ ohne weitere Anfragen aufzulösen
  const allDestinations = useAppSelector(selectDestinations);
  const catalogStatus = useAppSelector(selectDestinationsStatus);
  const { isAuthenticated, getActionProps } = useWishlistAction();

  /* State */
  const [destination, setDestination] = useState<Destination | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // Eigener Zustand für 404: kein Fehler zum Wiederholen, sondern ein unbekannter Slug
  const [isNotFound, setIsNotFound] = useState(false);
  // Erhöhen löst ein erneutes Laden aus („Erneut versuchen“)
  const [reloadCount, setReloadCount] = useState(0);

  /* Derived Values */
  const similarDestinations = useMemo(
    () =>
      (destination?.details.similarDestinationIds ?? [])
        .map((id) => allDestinations.find((candidate) => candidate.id === id))
        .filter((candidate): candidate is Destination => candidate !== undefined),
    [destination, allDestinations],
  );

  /* Functions / Event Handlers */
  function handleRetry() {
    setReloadCount((count) => count + 1);
  }

  /* Effects */
  useEffect(() => {
    // Verhindert veraltete Updates, wenn der Slug wechselt, bevor die Antwort da ist
    let ignore = false;

    setIsLoading(true);
    setError(null);
    setIsNotFound(false);

    getDestinationBySlug(slug)
      .then((data) => {
        if (!ignore) setDestination(data);
      })
      .catch((err: unknown) => {
        // if (!ignore) setError(err instanceof Error ? err.message : String(err));
        if (ignore) return;
        if (err instanceof ApiError && err.status === 404) {
          setIsNotFound(true);
          return;
        }
        setError(err instanceof Error ? err.message : String(err));
      })
      .finally(() => {
        if (!ignore) setIsLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [slug, reloadCount]);

  useEffect(() => {
    // Katalog nachladen, falls die Detailseite direkt aufgerufen wurde
    if (catalogStatus === 'idle') void dispatch(fetchDestinations());
  }, [dispatch, catalogStatus]);

  /* Render */
  return (
    <section className="page-container py-10">
      <Link
        to="/destinations"
        className="focus-ring mb-6 inline-block rounded text-[13px] font-medium text-teal-ink hover:underline"
      >
        ← Alle Reiseziele
      </Link>

      {isLoading ? (
        <LoadingState message="Reiseziel wird geladen …" />
      ) : isNotFound ? (
        <NotFoundState
          title="Reiseziel nicht gefunden"
          description={`Zu „${slug}“ gibt es kein Reiseziel. Vielleicht hat sich die Adresse geändert.`}
        />
      ) : error || !destination ? (
        <ErrorState
          title="Reiseziel konnte nicht geladen werden"
          message={error ?? undefined}
          onRetry={handleRetry}
        />
      ) : (
        <>
        {/* Vor dem Mockup-Abgleich
        <article>
          <div className="relative overflow-hidden rounded-xl border border-line">
            <img
              src={destination.imageUrl}
              alt={`${destination.title}, ${destination.country}`}
              className="slot aspect-[21/9] w-full object-cover"
            />
            <span className="absolute right-4 top-4 rounded-full bg-ink px-3 py-1 text-[11px] font-bold uppercase tracking-[0.06em] text-white">
              {destination.season}
            </span>
          </div>

          <div className="mt-8 grid gap-10 lg:grid-cols-[2fr_1fr]">
            <div>
              <h1 className="font-display text-5xl leading-tight">
                {destination.title}
                <span className="text-ink-mute">, {destination.country}</span>
              </h1>
              <p className="mt-4 text-[16px] leading-relaxed text-ink-soft">
                {destination.description}
              </p>

              <ul className="mt-5 flex flex-wrap gap-1.5" aria-label="Tags">
                {destination.tags.map((tag) => (
                  <li key={tag} className="tag">
                    {tag}
                  </li>
                ))}
              </ul>

              <h2 className="mt-10 font-display text-3xl">Highlights</h2>
              <ul className="mt-4 grid gap-5 sm:grid-cols-3">
                {destination.details.highlights.map((highlight) => (
                  <li
                    key={highlight.title}
                    className="overflow-hidden rounded-xl border border-line bg-white"
                  >
                    <img
                      src={highlight.imageUrl}
                      alt={highlight.title}
                      loading="lazy"
                      className="slot aspect-video w-full object-cover"
                    />
                    <div className="p-4">
                      <h3 className="font-display text-xl">{highlight.title}</h3>
                      <p className="mt-1 text-[13.5px] text-ink-soft">{highlight.description}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <aside className="h-fit rounded-xl border border-line bg-white p-6">
              <p className="font-display text-3xl">{formatPrice(destination.price, { from: true })}</p>
              <p className="mt-1 text-[13.5px] text-ink-soft">
                {destination.details.priceDescription}
              </p>

              <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-line/60 pt-5 text-[13.5px]">
                <dt className="label-cap">Dauer</dt>
                <dd>{formatDuration(destination.duration, destination.durationMax)}</dd>
                <dt className="label-cap">Flugzeit</dt>
                <dd>{destination.details.flightTime}</dd>
                <dt className="label-cap">Sprache</dt>
                <dd>{destination.details.language}</dd>
              </dl>

              <h2 className="label-cap mt-6">Kosten im Überblick</h2>
              <dl className="mt-3 space-y-2 font-mono text-[12.5px]">
                {destination.details.costs.map((cost) => (
                  <div key={cost.label} className="flex justify-between gap-4">
                    <dt className="text-ink-soft">{cost.label}</dt>
                    <dd>{cost.value}</dd>
                  </div>
                ))}
              </dl>
            </aside>
          </div>
        </article>
        */}

        <article>
          <img
            src={destination.imageUrl}
            alt={`${destination.title}, ${destination.country}`}
            className="slot aspect-[21/9] w-full rounded-xl border border-line object-cover"
          />

          <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
            <div className="min-w-0">
              <ul className="flex flex-wrap items-center gap-1.5" aria-label="Saison und Tags">
                <li className="rounded-full bg-ink px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.06em] text-white">
                  {destination.season}
                </li>
                {destination.tags.map((tag) => (
                  <li key={tag} className="tag">
                    {tag}
                  </li>
                ))}
              </ul>

              <h1 className="mt-3 font-display text-5xl leading-tight">
                {destination.title}, {destination.country}
              </h1>
              <p className="mt-3 max-w-[62ch] text-[16px] leading-relaxed text-ink-soft">
                {destination.description}
              </p>

              <dl className="mt-6 grid grid-cols-2 overflow-hidden rounded-xl border border-line bg-white sm:grid-cols-4">
                {[
                  ['Beste Saison', destination.season],
                  ['Dauer', formatDuration(destination.duration, destination.durationMax)],
                  ['Flugzeit', destination.details.flightTime],
                  ['Sprache', destination.details.language],
                ].map(([label, value]) => (
                  <div key={label} className="border-line px-4 py-3.5 not-last:border-r">
                    <dt className="label-cap">{label}</dt>
                    <dd className="mt-1 font-display text-xl">{value}</dd>
                  </div>
                ))}
              </dl>

              <h2 className="mt-10 font-display text-3xl">Beste Reisezeit</h2>
              <div className="mt-4">
                <MonthlyRatingChart ratings={destination.details.monthlyRatings} />
              </div>

              <h2 className="mt-10 font-display text-3xl">Höhepunkte</h2>
              <ul className="mt-4 grid gap-4 sm:grid-cols-3">
                {destination.details.highlights.map((highlight) => (
                  <li
                    key={highlight.title}
                    className="overflow-hidden rounded-xl border border-line bg-white"
                  >
                    <img
                      src={highlight.imageUrl}
                      alt={highlight.title}
                      loading="lazy"
                      className="slot aspect-[4/3] w-full object-cover"
                    />
                    <div className="p-4">
                      <h3 className="text-[15px] font-semibold">{highlight.title}</h3>
                      <p className="mt-1 text-[13.5px] text-ink-soft">{highlight.description}</p>
                    </div>
                  </li>
                ))}
              </ul>

              {similarDestinations.length > 0 && (
                <>
                  <h2 className="mt-10 font-display text-3xl">Ähnliche Ziele</h2>
                  <div className="mt-4">
                    <SimilarDestinations destinations={similarDestinations} />
                  </div>
                </>
              )}
            </div>

            <aside className="flex h-fit flex-col gap-4">
              <section className="rounded-xl border border-line bg-white p-6">
                <h2 className="label-cap">Richtwert pro Person</h2>
                <p className="mt-1 font-display text-4xl">
                  {formatPrice(destination.price, { from: true })}
                </p>
                <p className="mt-1 text-[13.5px] text-ink-soft">
                  {destination.details.priceDescription}
                </p>

                <dl className="mt-5 space-y-2.5 border-t border-line/60 pt-5 text-[13.5px]">
                  {destination.details.costs.map((cost) => (
                    <div key={cost.label} className="flex justify-between gap-4">
                      <dt className="text-ink-soft">{cost.label}</dt>
                      <dd className="font-mono">{cost.value}</dd>
                    </div>
                  ))}
                </dl>

                <div className="mt-6">
                  <AddToWishlistAction {...getActionProps(destination)} />
                </div>
                {!isAuthenticated && (
                  <p className="mt-3 text-center text-[12.5px] text-ink-mute">
                    Nicht angemeldet – der Klick führt zum Login und danach hierher zurück.
                  </p>
                )}
              </section>

              <section className="overflow-hidden rounded-xl border border-line bg-white">
                <h2 className="sr-only">Lage</h2>
                {/* Platzhalter, bis eine Karte eingebunden wird */}
                <div className="slot aspect-[16/10] font-mono text-[12px] text-ink-soft">
                  Karte – Lage {destination.title}
                </div>
                <p className="px-4 py-3 font-mono text-[13px]">
                  {formatCoordinates(destination.details.coordinates)}
                </p>
              </section>
            </aside>
          </div>
        </article>
        </>
      )}
    </section>
  );
}
