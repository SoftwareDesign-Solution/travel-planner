/**
 * SuggestionCard – einzelner Vorschlag im Seitenpanel.
 *
 * @remarks
 * Nimmt Katalogtreffer und neue Ziele. Beide zeigen Einstufung, Treffer, Warnungen
 * und Begründung; neue Ziele sind auf einen Blick erkennbar: gestrichelter Rahmen,
 * eigenes Label, Bildnachweis und „ca.“ vor den Schätzungen. Weil man sie nicht aus dem
 * Katalog kennt, steht bei ihnen auch die Beschreibung.
 *
 * Die Aktionen kommen als `actions` hinein (wie bei `DestinationCard`); beim Laden
 * fehlen sie noch.
 *
 * @workshop next
 * @exercise next/23 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen
 */

/* Imports */
import type { ReactNode } from 'react';

import Image from 'next/image';

import type { Assessment, NewSuggestion } from '@/schemas/suggestion.schema';

import { formatDuration } from '@/utils/format-duration';
import { formatPrice } from '@/utils/format-price';
import { isExistingHit, type SuggestionItem } from '@/utils/suggestion-item';

import { ImageSource } from '../ui/ImageSource';

/* Constants */

/** Beschriftung und Farben der Einstufung. */
const FIT_BADGES: Record<Assessment['fit'], { label: string; className: string }> = {
  'sehr gut': { label: 'passt sehr gut', className: 'border-teal bg-teal text-white' },
  gut: { label: 'passt gut', className: 'border-teal-line bg-teal-soft text-teal-ink' },
  'mit Abstrichen': { label: 'mit Abstrichen', className: 'border-line bg-shell text-ink-soft' },
};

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
  item: SuggestionItem;
  /** Aktionszeile, z. B. „+ Zur Wishlist“ und „Ausblenden“. */
  actions?: ReactNode;
}

/* Component */
export function SuggestionCard({ item, actions }: SuggestionCardProps) {
  /* Derived Values */
  const isExisting = isExistingHit(item);
  const { title, country } = isExisting ? item.destination : item;
  const badge = FIT_BADGES[item.fit];
  const facts = isExisting
    ? [
        formatPrice(item.destination.price, { from: true }),
        formatDuration(item.destination.duration, item.destination.durationMax),
        item.destination.details.flightTime,
      ].join(' · ')
    : formatEstimate(item);

  /* Render */
  return (
    <article
      className={`rounded-xl border bg-white p-4 ${isExisting ? 'border-line' : 'border-dashed border-field'}`}
    >
      <div className="flex gap-4">
        <div className="slot relative aspect-[4/3] w-24 shrink-0 self-start overflow-hidden rounded-lg">
          {isExisting ? (
            <Image
              src={item.destination.imageUrl}
              alt=""
              fill
              sizes="96px"
              className="object-cover"
            />
          ) : item.imageUrl ? (
            // Direkt von Wikimedia laden: schon verkleinert, der Umweg über den eigenen Server entfällt
            <Image src={item.imageUrl} alt="" fill unoptimized className="object-cover" />
          ) : (
            <span className="rounded bg-white/85 px-1.5 py-0.5 font-mono text-[10.5px] text-teal-ink">
              kein Bild
            </span>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
            <h4 className="font-display text-xl leading-tight">
              {title}
              <span className="text-ink-mute">, {country}</span>
            </h4>
            <span
              className={`shrink-0 rounded-full border px-2.5 py-0.5 font-mono text-[11px] ${badge.className}`}
            >
              {badge.label}
            </span>
          </div>
          <p className="mt-1 font-mono text-[12.5px] text-ink-soft">{facts}</p>
          {!isExisting && (
            <p className="mt-1.5 inline-block rounded bg-shell px-2 py-0.5 font-mono text-[11px] text-ink-soft">
              <span aria-hidden="true">✦ </span>Neu – nicht im Katalog
            </p>
          )}
          {!isExisting && (
            <ImageSource
              imageUrl={item.imageUrl ?? ''}
              className="mt-1 text-[11px] text-ink-mute"
            />
          )}
        </div>
      </div>

      {(item.matches.length > 0 || item.warnings.length > 0) && (
        <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Einschätzung">
          {item.matches.map((match) => (
            <li
              key={match}
              className="rounded-full border border-teal-line bg-teal-soft px-2.5 py-0.5 text-[12px] text-teal-ink"
            >
              <span aria-hidden="true">✓ </span>
              <span className="sr-only">Passt: </span>
              {match}
            </li>
          ))}
          {item.warnings.map((warning) => (
            <li
              key={warning}
              className="rounded-full border border-error-line bg-error-soft px-2.5 py-0.5 text-[12px] text-error-deep"
            >
              <span aria-hidden="true">! </span>
              <span className="sr-only">Achtung: </span>
              {warning}
            </li>
          ))}
        </ul>
      )}

      {!isExisting && (
        <p className="mt-3 text-[13.5px] leading-relaxed text-ink">{item.description}</p>
      )}
      <p className={`text-[13.5px] leading-relaxed text-ink-soft ${isExisting ? 'mt-3' : 'mt-1'}`}>
        {item.reason}
      </p>

      {actions && <div className="mt-4">{actions}</div>}
    </article>
  );
}
