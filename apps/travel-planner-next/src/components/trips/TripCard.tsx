/**
 * TripCard – Karte einer geplanten Reise auf `/trips`.
 *
 * @remarks
 * Querformat: Bild links, rechts Titel, Zeitraum mit Nächten, Notizen, Tags und
 * die Aktionen (z. B. Bearbeiten/Löschen über `actions`). Oben rechts steht der
 * Status; eine laufende Reise bekommt einen farbigen Rahmen, vergangene Reisen
 * treten optisch zurück.
 *
 * Next.js: Server Component aus der React-App; die Aktionen kommen als
 * Client-Komponente {@link TripActions} über `actions`.
 *
 * @workshop next
 * @exercise next/17.2 Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen\Reisen planen und anzeigen
 */

/* Imports */
import type { ReactNode } from 'react';

import Image from 'next/image';

import type { Trip } from '@/schemas/trip.schema';

import { countNights, formatNights, formatTripRange, type TripStatus } from '@/utils/trip-dates';
/** @exercise-begin next/23 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen */
/** @solution-start */
import { getCommonsPageUrl } from '@/utils/wikimedia';
/** @solution-end */
/** @exercise-end */

/** @exercise-begin next/23 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen */
/** @solution-start */
import { ImageSource } from '../ui/ImageSource';
/** @solution-end */
/** @exercise-end */
import { TripStatusBadge } from './TripStatusBadge';

/* Props */
export interface TripCardProps {
  /** Anzuzeigende Reise. */
  trip: Trip;
  /** Status am heutigen Tag. */
  status: TripStatus;
  /** Aktionszeile, z. B. Bearbeiten und Löschen. */
  actions?: ReactNode;
}

/* Component */
export function TripCard({ trip, status, actions }: TripCardProps) {
  /* Derived Values */
  const { title, country, imageUrl, startDate, endDate, notes, tags } = trip;
  const frame = {
    running: 'border-coral ring-1 ring-coral bg-white',
    upcoming: 'border-line bg-white',
    past: 'border-line bg-white/60',
  }[status.kind];

  /* Render */
  return (
    <article className={`grid overflow-hidden rounded-xl border sm:grid-cols-[260px_1fr] ${frame}`}>
      <div className="slot relative aspect-video sm:aspect-auto">
        {/* Ohne Bild bleibt das Streifenmuster aus `slot` sichtbar */}
        {imageUrl && (
          <Image
            src={imageUrl}
            alt={`${title}, ${country}`}
            fill
            sizes="(min-width: 640px) 260px, 100vw"
            /** @exercise-begin next/23 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen */
            /** @solution-start */
            unoptimized={getCommonsPageUrl(imageUrl) !== null}
            /** @solution-end */
            /** @exercise-end */
            className="object-cover"
          />
        )}
        {/* @exercise-begin next/23 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen */}
        {/* @solution-start */}
        <ImageSource
          imageUrl={imageUrl}
          className="absolute bottom-0 left-0 rounded-tr-md bg-ink/75 px-2 py-0.5 text-[10.5px] text-white"
        />
        {/* @solution-end */}
        {/* @exercise-end */}
      </div>

      <div className="flex flex-col gap-2 p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="font-display text-3xl leading-tight">
              {title}
              <span className="text-ink-mute">, {country}</span>
            </h3>
            <p className="mt-1 font-mono text-[13px] text-ink-soft">
              {formatTripRange(startDate, endDate)} ·{' '}
              {formatNights(countNights(startDate, endDate))}
            </p>
          </div>
          <TripStatusBadge status={status} />
        </div>

        {notes && (
          <p className="max-w-[75ch] whitespace-pre-line text-[14px] leading-relaxed text-ink-soft">
            {notes}
          </p>
        )}

        <div className="mt-auto flex flex-wrap items-end justify-between gap-3 border-t border-line/60 pt-3">
          {tags.length > 0 ? (
            <ul className="flex flex-wrap gap-1.5" aria-label="Tags">
              {tags.slice(0, 3).map((tag) => (
                <li key={tag} className="tag">
                  {tag}
                </li>
              ))}
            </ul>
          ) : (
            <span />
          )}
          {actions && <div className="w-full sm:ml-auto sm:w-72">{actions}</div>}
        </div>
      </div>
    </article>
  );
}
