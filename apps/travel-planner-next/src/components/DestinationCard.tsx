/**
 * DestinationCard – Karte eines Reiseziels für Katalog und Wishlist.
 *
 * @remarks
 * Eine Komponente für beide Listen: Der Katalog übergibt später den
 * „Zur Wishlist“-Button, die Wishlist „Bearbeiten“/„Löschen“ über `actions`.
 * Preis und Dauer werden über `formatPrice` und `formatDuration` formatiert.
 * `href` macht den Titel zum Link, z. B. auf die Detailseite; ohne `href` bleibt
 * er Text (eigene Wishlist-Einträge).
 *
 * Server Component: Die Karte selbst braucht keinen Browser-Code. Interaktive
 * Aktionen kommen als fertige Client-Komponenten über `actions` herein.
 *
 * Unterschiede zur React-App:
 * - `next/link` statt `Link` aus React Router (`href` statt `to`).
 * - `next/image` statt `<img>`: verkleinert und konvertiert das Bild auf dem
 *   Server und lädt es erst beim Scrollen. `fill` füllt den Rahmen mit
 *   `aspect-video`; `sizes` sagt dem Browser, wie breit die Karte im Raster ist,
 *   damit er die passende Bildgröße lädt. Erlaubte Hosts stehen in
 *   `next.config.ts` (`images.remotePatterns`).
 *
 * @workshop next
 * @exercise next/02.1 DestinationCard und DestinationGrid erstellen\Karte und Raster erstellen
 */

/* Imports */
import type { ReactNode } from 'react';

/** @exercise-begin next/05.3 Reiseziel-Detailseiten für Suchmaschinen optimieren\Bilder mit next/image optimieren */
/** @solution-start */
import Image from 'next/image';
/** @solution-end */
/** @exercise-end */
/** @exercise-begin next/03.1 Detailseiten für Reiseziele erstellen\Detailroute anlegen */
/** @solution-start */
import Link from 'next/link';
/** @solution-end */
/** @exercise-end */

import type { Destination } from '@/schemas/destination.schema';

import { formatDuration } from '@/utils/format-duration';
import { formatPrice } from '@/utils/format-price';
/** @exercise-begin next/23 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen */
/** @solution-start */
import { getCommonsPageUrl } from '@/utils/wikimedia';

import { ImageSource } from './ui/ImageSource';
/** @solution-end */
/** @exercise-end */

/* Interfaces / Types */

/** Gemeinsame Felder von Reiseziel und Wishlist-Eintrag; `id` dient im Raster als `key`. */
export type DestinationCardItem = Pick<
  Destination,
  | 'country'
  | 'description'
  | 'duration'
  | 'durationMax'
  | 'id'
  | 'imageUrl'
  | 'price'
  | 'season'
  | 'tags'
  | 'title'
>;

/* Props */
export interface DestinationCardProps {
  /** Anzuzeigendes Reiseziel bzw. Wishlist-Eintrag. */
  destination: DestinationCardItem;
  /** Aktionszeile – Katalog: Hinzufügen-Button, Wishlist: Bearbeiten/Löschen. */
  actions?: ReactNode;
  /** Maximale Anzahl angezeigter Tags. */
  maxTags?: number;
  /** @exercise-begin next/03.1 Detailseiten für Reiseziele erstellen\Detailroute anlegen */
  /** @solution-start */
  /** Ziel des Titel-Links, z. B. die Detailseite; ohne Angabe ist der Titel Text. */
  href?: string;
  /** @solution-end */
  /** @exercise-end */
  /** @exercise-begin next/05.3 Reiseziel-Detailseiten für Suchmaschinen optimieren\Bilder mit next/image optimieren */
  /** @solution-start */
  /**
   * Bild sofort laden statt erst beim Scrollen, z. B. für die erste Reihe (verbessert LCP).
   * Next.js 16: `loading="eager"` statt des veralteten `priority`.
   */
  eager?: boolean;
  /** @solution-end */
  /** @exercise-end */
}

/* Component */
export function DestinationCard({
  destination,
  actions,
  maxTags = 3,
  /** @exercise-begin next/03.1 Detailseiten für Reiseziele erstellen\Detailroute anlegen */
  /** @solution-start */
  href,
  /** @solution-end */
  /** @exercise-end */
  /** @exercise-begin next/05.3 Reiseziel-Detailseiten für Suchmaschinen optimieren\Bilder mit next/image optimieren */
  /** @solution-start */
  eager = false,
  /** @solution-end */
  /** @exercise-end */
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
      <div className="slot relative aspect-video">
        {/* @exercise-begin next/05.3 Reiseziel-Detailseiten für Suchmaschinen optimieren\Bilder mit next/image optimieren */}
        {/* @solution-start */}
        {imageUrl && (
          <Image
            src={imageUrl}
            alt={`${title}, ${country}`}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            loading={eager ? 'eager' : 'lazy'}
            /** @exercise-begin next/23 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen */
            /** @solution-start */
            // Direkt von Wikimedia laden: schon verkleinert, der Umweg über den eigenen Server entfällt
            unoptimized={getCommonsPageUrl(imageUrl) !== null}
            /** @solution-end */
            /** @exercise-end */
            className="object-cover"
          />
        )}
        {/* @solution-end */}
        {/* @exercise-starter
        <img
          src={imageUrl}
          alt={`${title}, ${country}`}
          loading="lazy"
          className="absolute inset-0 size-full object-cover"
        />
        */}
        {/* @exercise-end */}
        {/* @exercise-begin next/23 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen */}
        {/* @solution-start */}
        <ImageSource
          imageUrl={imageUrl}
          className="absolute bottom-0 left-0 rounded-tr-md bg-ink/75 px-2 py-0.5 text-[10.5px] text-white"
        />
        {/* @solution-end */}
        {/* @exercise-end */}
        <span className="absolute right-3 top-3 rounded-full bg-ink px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.06em] text-white">
          {season}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-destination">
        <h3 className="font-display text-xl leading-tight">
          {/* @exercise-begin next/03.1 Detailseiten für Reiseziele erstellen\Detailroute anlegen */}
          {/* @solution-start */}
          {href ? (
            <Link
              href={href}
              className="focus-ring rounded hover:underline hover:decoration-line hover:underline-offset-4"
            >
              {heading}
            </Link>
          ) : (
            heading
          )}
          {/* @solution-end */}
          {/* @exercise-starter
          {heading}
          */}
          {/* @exercise-end */}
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
        </p>

        {actions}
      </div>
    </article>
  );
}
