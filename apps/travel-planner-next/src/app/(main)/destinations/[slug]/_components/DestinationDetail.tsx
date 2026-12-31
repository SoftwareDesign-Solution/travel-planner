/**
 * DestinationDetail – Inhalt der Detailseite eines Reiseziels.
 *
 * @remarks
 * Asynchrone Server Component: lädt das Reiseziel selbst. Die Seite setzt sie in
 * `<Suspense>` und {@link SectionErrorBoundary} – Laden und Fehler werden also
 * ausdrücklich in der Seite behandelt, nicht über `loading.tsx`/`error.tsx`
 * (die nutzt die Übersicht; so zeigt der Workshop beide Wege).
 *
 * Gibt es kein Reiseziel, zeigt `notFound()` die `not-found.tsx` des Ordners.
 * Weil die Seite zu diesem Zeitpunkt schon gestreamt wird, kann Next.js den
 * HTTP-Status nicht mehr auf 404 setzen (der Inhalt ist trotzdem die 404-Seite).
 * Für Suchmaschinen wäre `notFound()` vor dem ersten `<Suspense>` besser – das
 * ist der Weg mit `loading.tsx`.
 *
 * „Zur Wishlist“ in der Seitenleiste ist {@link AddToWishlistButton} wie auf den
 * Katalogkarten; ob das Ziel schon gemerkt ist, liest die Komponente hier auf
 * dem Server (`findWishlistEntry`).
 *
 * Die „Ähnlichen Ziele“ haben ein eigenes `<Suspense>` und eine eigene
 * Boundary: Der Inhalt steht, sobald das Reiseziel da ist, die ähnlichen Ziele
 * kommen nach; ein Fehler dort ersetzt nur diesen Abschnitt.
 *
 * Ab Phase 11a zeigt die Seite auch Ziele aus den KI-Vorschlägen. Sie stehen nicht im
 * Katalog, sondern in der Wishlist des Benutzers. Dort können Angaben fehlen, der Abschnitt
 * entfällt dann; statt „Zur Wishlist“ gibt es „Reise planen“.
 */

/* Imports */
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';

import type { WishlistDetails } from '@/schemas/destination-details.schema';

import { PlanTripButton } from '@/components/trips/PlanTripButton';
import { ImageSource } from '@/components/ui/ImageSource';
import { LoadingState } from '@/components/ui/LoadingState';
import { SectionErrorBoundary } from '@/components/ui/SectionErrorBoundary';
import { AddToWishlistButton } from '@/components/wishlist/AddToWishlistButton';
import { getCurrentUser } from '@/lib/session';
import { findWishlistEntry } from '@/services/wishlist.service';
import { formatCoordinates } from '@/utils/format-coordinates';
import { formatDuration } from '@/utils/format-duration';
import { formatPrice } from '@/utils/format-price';
import { toIsoDate } from '@/utils/iso-date';
import { getCommonsPageUrl } from '@/utils/wikimedia';

import { getDestination } from '../_lib/get-destination';
import { getOwnDestination } from '../_lib/get-own-destination';
import { MonthlyRatingChart } from './MonthlyRatingChart';
import { SimilarDestinations } from './SimilarDestinations';

/* Props */
export interface DestinationDetailProps {
  /** URL-Kennung des Reiseziels. */
  slug: string;
}

/* Component */
export async function DestinationDetail({ slug }: DestinationDetailProps) {
  /* Daten */
  // Vor Phase 11a: nur Ziele aus dem Katalog
  // const destination = await getDestination(slug);
  // if (!destination) notFound();
  const catalogDestination = await getDestination(slug);
  const ownDestination = catalogDestination ? null : await getOwnDestination(slug);
  const destination = catalogDestination ?? ownDestination;
  if (!destination) notFound();

  // Gemerkt? Nur für angemeldete Benutzer; Gäste führt der Button zum Login
  const user = await getCurrentUser();
  // const wishlistEntry = user ? await findWishlistEntry(destination.id, user.id) : null;
  const wishlistEntry =
    user && catalogDestination ? await findWishlistEntry(catalogDestination.id, user.id) : null;

  // const { details } = destination;
  const details: WishlistDetails = destination.details;

  /* Render */
  return (
    <article>
      <div className="slot relative aspect-[21/9] overflow-hidden rounded-xl border border-line">
        {/* Großes Bild oben: sofort laden, es ist das größte Element der Seite (LCP) */}
        {/* Vor Phase 11a: ohne Bedingung, im Katalog gibt es immer ein Bild */}
        {destination.imageUrl && (
          <Image
            src={destination.imageUrl}
            alt={`${destination.title}, ${destination.country}`}
            fill
            sizes="(min-width: 1152px) 1088px, 100vw"
            loading="eager"
            unoptimized={getCommonsPageUrl(destination.imageUrl) !== null}
            className="object-cover"
          />
        )}
        <ImageSource
          imageUrl={destination.imageUrl}
          className="absolute bottom-0 left-0 rounded-tr-md bg-ink/75 px-2 py-0.5 text-[10.5px] text-white"
        />
      </div>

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
          {ownDestination && (
            <p className="mt-3 text-[13.5px] text-ink-mute">
              <span aria-hidden="true">✦ </span>
              Angaben der KI, Schätzungen ohne Gewähr
            </p>
          )}
          <p className="mt-3 max-w-[62ch] text-[16px] leading-relaxed text-ink-soft">
            {destination.description}
          </p>

          <dl className="mt-6 grid grid-cols-2 overflow-hidden rounded-xl border border-line bg-white sm:grid-cols-4">
            {[
              ['Beste Saison', destination.season],
              ['Dauer', formatDuration(destination.duration, destination.durationMax)],
              ['Flugzeit', details.flightTime],
              ['Sprache', details.language],
            ]
              // Ziele der KI (Phase 11a): unbekannte Angaben weglassen
              .filter(([, value]) => value !== null)
              .map(([label, value]) => (
                <div key={label} className="border-line px-4 py-3.5 not-last:border-r">
                  <dt className="label-cap">{label}</dt>
                  <dd className="mt-1 font-display text-xl">{value}</dd>
                </div>
              ))}
          </dl>

          {/* Vor Phase 11a: ohne Bedingung, im Katalog sind alle Angaben vorhanden */}
          {details.monthlyRatings && (
            <>
              <h2 className="mt-10 font-display text-3xl">Beste Reisezeit</h2>
              <div className="mt-4">
                <MonthlyRatingChart ratings={details.monthlyRatings} />
              </div>
            </>
          )}

          {details.highlights.length > 0 && (
            <h2 className="mt-10 font-display text-3xl">Höhepunkte</h2>
          )}
          <ul className="mt-4 grid gap-4 sm:grid-cols-3">
            {details.highlights.map((highlight) => (
              <li
                key={highlight.title}
                className="overflow-hidden rounded-xl border border-line bg-white"
              >
                <div className="slot relative aspect-[4/3]">
                  {highlight.imageUrl && (
                    <Image
                      src={highlight.imageUrl}
                      alt={highlight.title}
                      fill
                      sizes="(min-width: 640px) 33vw, 100vw"
                      unoptimized={getCommonsPageUrl(highlight.imageUrl) !== null}
                      className="object-cover"
                    />
                  )}
                  <ImageSource
                    imageUrl={highlight.imageUrl ?? ''}
                    className="absolute bottom-0 left-0 rounded-tr-md bg-ink/75 px-2 py-0.5 text-[10.5px] text-white"
                  />
                </div>
                <div className="p-4">
                  <h3 className="text-[15px] font-semibold">{highlight.title}</h3>
                  <p className="mt-1 text-[13.5px] text-ink-soft">{highlight.description}</p>
                </div>
              </li>
            ))}
          </ul>

          {details.similarDestinationIds.length > 0 && (
            <>
              <h2 className="mt-10 font-display text-3xl">Ähnliche Ziele</h2>
              <div className="mt-4">
                <SectionErrorBoundary title="Ähnliche Ziele konnten nicht geladen werden">
                  <Suspense fallback={<LoadingState message="Ähnliche Ziele werden geladen …" />}>
                    <SimilarDestinations ids={details.similarDestinationIds} />
                  </Suspense>
                </SectionErrorBoundary>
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
            <p className="mt-1 text-[13.5px] text-ink-soft">{details.priceDescription}</p>

            <dl className="mt-5 space-y-2.5 border-t border-line/60 pt-5 text-[13.5px]">
              {details.costs.map((cost) => (
                <div key={cost.label} className="flex justify-between gap-4">
                  <dt className="text-ink-soft">{cost.label}</dt>
                  <dd className="font-mono">{cost.value}</dd>
                </div>
              ))}
            </dl>

            {/* Vor Phase 9 (Platzhalter):
              „Zur Wishlist“ folgt mit Phase 9 (React: AddToWishlistAction über useWishlistAction)
            <div className="mt-6">
              <AddToWishlistAction … />
            </div>
            */}
            <div className="mt-6">
              {/* Vor Phase 11a: immer AddToWishlistButton; Ziele der KI sind schon gemerkt */}
              {ownDestination ? (
                <PlanTripButton
                  entry={{
                    id: ownDestination.id,
                    title: ownDestination.title,
                    country: ownDestination.country,
                    imageUrl: ownDestination.imageUrl,
                    price: ownDestination.price,
                    duration: ownDestination.duration,
                    durationMax: ownDestination.durationMax,
                  }}
                  today={toIsoDate(new Date())}
                />
              ) : (
                <AddToWishlistButton
                  destinationId={destination.id}
                  title={destination.title}
                  added={wishlistEntry !== null}
                  isAuthenticated={user !== null}
                />
              )}
            </div>
          </section>

          {details.coordinates && (
            <section className="overflow-hidden rounded-xl border border-line bg-white">
              <h2 className="sr-only">Lage</h2>
              {/* Platzhalter, bis eine Karte eingebunden wird */}
              <div className="slot aspect-[16/10] font-mono text-[12px] text-ink-soft">
                Karte – Lage {destination.title}
              </div>
              <p className="px-4 py-3 font-mono text-[13px]">
                {formatCoordinates(details.coordinates)}
              </p>
            </section>
          )}
        </aside>
      </div>
    </article>
  );
}
