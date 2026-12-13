/**
 * DestinationDetailPage – Detailseite eines Reiseziels, aufgerufen über den Slug.
 *
 * @remarks
 * Liest den Slug aus der URL (`/destinations/:slug`) und lädt das Reiseziel über
 * `getDestinationBySlug`. Zeigt Bild, Beschreibung, Eckdaten, Kosten und Highlights.
 * Bei unbekanntem Slug (404) erscheint die „Nicht gefunden“-Ansicht.
 */

/* Imports */
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';

import type { Destination } from '@/schemas/destination.schema';

import { ErrorState } from '@/components/ErrorState';
import { LoadingState } from '@/components/LoadingState';
import { NotFoundState } from '@/components/NotFoundState';
import { ApiError } from '@/services/api-client';
import { formatDuration } from '@/utils/format-duration';
import { formatPrice } from '@/utils/format-price';

import { getDestinationBySlug } from '../services/destination.service';

/* Component */
export function DestinationDetailPage() {
  /* Hooks (Store, Router, Formulare, Custom Hooks) */
  const { slug = '' } = useParams();

  /* State */
  const [destination, setDestination] = useState<Destination | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // Eigener Zustand für 404: kein Fehler zum Wiederholen, sondern ein unbekannter Slug
  const [isNotFound, setIsNotFound] = useState(false);
  // Erhöhen löst ein erneutes Laden aus („Erneut versuchen“)
  const [reloadCount, setReloadCount] = useState(0);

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
      )}
    </section>
  );
}
