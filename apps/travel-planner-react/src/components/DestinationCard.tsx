/**
 * DestinationCard – Karte eines Reiseziels für Katalog und Wishlist.
 *
 * @remarks
 * Eine Komponente für beide Listen: Der Katalog übergibt den „Zur Wishlist“-Button,
 * die Wishlist „Bearbeiten“/„Löschen“ über `actions`. Preis und Dauer werden über
 * `formatPrice` und `formatDuration` formatiert. `to` macht den Titel zum Link,
 * z. B. auf die Detailseite; ohne `to` bleibt er Text (eigene Wishlist-Einträge).
 */

/* Imports */
import type { ReactNode } from 'react';

import { Link } from 'react-router';

import type { Destination } from '@/schemas/destination.schema';

import { formatDuration } from '@/utils/format-duration';
import { formatPrice } from '@/utils/format-price';

/* Interfaces / Types */

/** Gemeinsame Felder von Reiseziel und Wishlist-Eintrag, die die Karte anzeigt. */
export type CardDestination = Pick<
  Destination,
  | 'country'
  | 'description'
  | 'duration'
  | 'durationMax'
  | 'imageUrl'
  | 'price'
  | 'season'
  | 'tags'
  | 'title'
>;

/* Props */
export interface DestinationCardProps {
  /** Anzuzeigendes Reiseziel bzw. Wishlist-Eintrag. */
  destination: CardDestination;
  /** Aktionszeile – Katalog: Hinzufügen-Button, Wishlist: Bearbeiten/Löschen. */
  actions?: ReactNode;
  /** Saison zusätzlich in der Meta-Zeile zeigen (Wishlist). */
  showSeasonInMeta?: boolean;
  /** Maximale Anzahl angezeigter Tags. */
  maxTags?: number;
  // /** Macht den Titel klickbar, z. B. zum Öffnen der Detailseite. */
  // onOpen?: () => void;
  /** Ziel des Titel-Links, z. B. die Detailseite; ohne Angabe ist der Titel Text. */
  to?: string;
}

/* Component */
export function DestinationCard({
  destination,
  actions,
  showSeasonInMeta = false,
  maxTags = 3,
  // onOpen,
  to,
}: DestinationCardProps) {
  /* Derived Values */
  const { title, country, description, season, tags, price, duration, durationMax, imageUrl } =
    destination;

  const heading = (
    <>
      {title}
      <span className="text-ink-mute">, {country}</span>
    </>
  );

  /* Render */
  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-line bg-white transition-shadow hover:shadow-lg">
      <div className="relative">
        <img
          src={imageUrl}
          alt={`${title}, ${country}`}
          loading="lazy"
          className="slot aspect-video w-full object-cover"
        />
        <span className="absolute right-3 top-3 rounded-full bg-ink px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.06em] text-white">
          {season}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-destination">
        <h3 className="font-display text-xl leading-tight">
          {/* Vorher: Button mit onOpen – navigiert, ist aber kein Link (kein
              Mittelklick, kein „In neuem Tab öffnen“)
          {onOpen ? (
            <button
              type="button"
              onClick={onOpen}
              className="focus-ring cursor-pointer rounded text-left hover:underline hover:decoration-line hover:underline-offset-4"
            >
              {heading}
            </button>
          ) : (
            heading
          )} */}
          {to ? (
            <Link
              to={to}
              className="focus-ring rounded hover:underline hover:decoration-line hover:underline-offset-4"
            >
              {heading}
            </Link>
          ) : (
            heading
          )}
        </h3>

        <p className="line-clamp-2 text-[13.5px] leading-relaxed text-ink-soft">{description}</p>

        {tags.length > 0 && (
          <ul className="flex flex-wrap gap-1.5" aria-label="Tags">
            {tags.slice(0, maxTags).map((tag) => (
              <li key={tag} className="tag">
                {tag}
              </li>
            ))}
          </ul>
        )}

        <p className="mt-auto flex gap-4 border-t border-line/60 pt-2.5 font-mono text-[12.5px] text-ink-soft">
          <span>{formatPrice(price, { from: true })}</span>
          <span>{formatDuration(duration, durationMax)}</span>
          {showSeasonInMeta && <span>{season}</span>}
        </p>

        {actions}
      </div>
    </article>
  );
}
