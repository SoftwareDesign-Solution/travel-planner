/**
 * SuggestionCard – einzelner Vorschlag im Seitenpanel.
 *
 * @remarks
 * Nimmt Katalogtreffer und neue Ziele; unterschieden wird am Feld `destination`.
 * Bei neuen Zielen sind Preis und Dauer Schätzungen („ca.“) und können fehlen.
 */

/* Imports */
import Image from 'next/image';

import type { ExistingHit, NewSuggestion } from '@/schemas/suggestion.schema';

import { formatDuration } from '@/utils/format-duration';
import { formatPrice } from '@/utils/format-price';

/* Functions */

/** Preis und Dauer eines neuen Ziels; unbekannte Werte werden benannt statt geraten. */
function formatEstimate({ price, duration, durationMax }: NewSuggestion): string {
  const priceText = price === null ? 'Preis unbekannt' : `ca. ${formatPrice(price)}`;
  const durationText =
    duration === null
      ? 'Dauer unbekannt'
      : `ca. ${formatDuration(duration, durationMax ?? undefined)}`;
  return `${priceText} · ${durationText}`;
}

/* Props */
export interface SuggestionCardProps {
  /** Katalogtreffer oder neues Ziel. */
  item: ExistingHit | NewSuggestion;
}

/* Component */
export function SuggestionCard({ item }: SuggestionCardProps) {
  /* Derived Values */
  const isExisting = 'destination' in item;
  const { title, country } = isExisting ? item.destination : item;
  const facts = isExisting
    ? [
        formatPrice(item.destination.price, { from: true }),
        formatDuration(item.destination.duration, item.destination.durationMax),
        item.destination.details.flightTime,
      ].join(' · ')
    : formatEstimate(item);

  /* Render */
  return (
    <article className="flex gap-4 rounded-xl border border-line bg-white p-4">
      <div className="slot relative aspect-[4/3] w-24 shrink-0 self-start overflow-hidden rounded-lg">
        {isExisting && (
          <Image
            src={item.destination.imageUrl}
            alt=""
            fill
            sizes="96px"
            className="object-cover"
          />
        )}
      </div>
      <div className="min-w-0">
        <h4 className="font-display text-xl leading-tight">
          {title}
          <span className="text-ink-mute">, {country}</span>
        </h4>
        <p className="mt-1 font-mono text-[12.5px] text-ink-soft">{facts}</p>
        <p className="mt-2 text-[13.5px] leading-relaxed text-ink-soft">{item.reason}</p>
      </div>
    </article>
  );
}
