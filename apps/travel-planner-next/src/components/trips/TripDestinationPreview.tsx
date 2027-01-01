/**
 * TripDestinationPreview – Ziel der Reise oben im Modal „Reise planen“.
 *
 * @remarks
 * Kleines Bild, Titel mit Land, Preis und empfohlene Dauer. Nimmt einen
 * Wishlist-Eintrag (neue Reise) oder eine Reise (Bearbeiten) – beide haben
 * dieselben Kartendaten.
 *
 * Next.js: aus der React-App, Bild über `next/image`.
 *
 * @workshop next
 * @exercise next/17.2 Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen\Reisen planen und anzeigen
 */

/* Imports */
import Image from 'next/image';

import type { Trip } from '@/schemas/trip.schema';

import { formatDuration } from '@/utils/format-duration';
import { formatPrice } from '@/utils/format-price';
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

/* Props */
export interface TripDestinationPreviewProps {
  /** Kartendaten des Ziels. */
  destination: Pick<Trip, 'title' | 'country' | 'imageUrl' | 'price' | 'duration' | 'durationMax'>;
}

/* Component */
export function TripDestinationPreview({ destination }: TripDestinationPreviewProps) {
  /* Derived Values */
  const { title, country, imageUrl, price, duration, durationMax } = destination;

  /* Render */
  return (
    <div className="flex items-center gap-4 rounded-xl border border-line bg-paper p-3">
      <div className="slot relative aspect-[4/3] w-20 shrink-0 overflow-hidden rounded-lg">
        {/* Ohne Bild bleibt das Streifenmuster aus `slot` sichtbar */}
        {imageUrl && (
          <Image
            src={imageUrl}
            alt=""
            fill
            sizes="80px"
            /** @exercise-begin next/23 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen */
            /** @solution-start */
            unoptimized={getCommonsPageUrl(imageUrl) !== null}
            /** @solution-end */
            /** @exercise-end */
            className="object-cover"
          />
        )}
      </div>
      <div className="min-w-0">
        <p className="font-display text-2xl leading-tight">
          {title}
          <span className="text-ink-mute">, {country}</span>
        </p>
        <p className="mt-1 font-mono text-[12.5px] text-ink-soft">
          {formatPrice(price, { from: true })} · {formatDuration(duration, durationMax)}
        </p>
        {/* @exercise-begin next/23 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen */}
        {/* @solution-start */}
        <ImageSource imageUrl={imageUrl} className="mt-0.5 text-[11px] text-ink-mute" />
        {/* @solution-end */}
        {/* @exercise-end */}
      </div>
    </div>
  );
}
