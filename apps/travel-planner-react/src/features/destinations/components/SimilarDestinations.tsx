/**
 * SimilarDestinations – kleine Karten „Ähnliche Ziele“ auf der Detailseite.
 *
 * @remarks
 * Bekommt die Reiseziele bereits aufgelöst (aus `similarDestinationIds`), damit
 * die Komponente nichts laden muss. Jede Karte verlinkt auf die Detailseite.
 */

/* Imports */
import { Link } from 'react-router';

import type { Destination } from '@/schemas/destination.schema';

import { formatDuration } from '@/utils/format-duration';
import { formatPrice } from '@/utils/format-price';

/* Props */
export interface SimilarDestinationsProps {
  /** Anzuzeigende Reiseziele. */
  destinations: Destination[];
}

/* Component */
export function SimilarDestinations({ destinations }: SimilarDestinationsProps) {
  /* Render */
  if (destinations.length === 0) return null;

  return (
    <ul className="grid gap-4 sm:grid-cols-3">
      {destinations.map((destination) => (
        <li key={destination.id}>
          <Link
            to={`/destinations/${destination.slug}`}
            className="focus-ring flex items-center gap-3.5 rounded-xl border border-line bg-white p-3 hover:shadow-md"
          >
            <img
              src={destination.imageUrl}
              alt=""
              loading="lazy"
              className="slot size-16 shrink-0 rounded-lg object-cover"
            />
            <span>
              <span className="block font-display text-xl leading-tight">{destination.title}</span>
              <span className="block font-mono text-[12px] text-ink-soft">
                {formatDuration(destination.duration, destination.durationMax)} ·{' '}
                {formatPrice(destination.price, { from: true })}
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
