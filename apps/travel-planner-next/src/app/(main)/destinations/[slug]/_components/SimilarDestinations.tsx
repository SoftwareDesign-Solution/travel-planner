/**
 * SimilarDestinations – kompakte Links zu ähnlichen Reisezielen auf der Detailseite.
 *
 * @remarks
 * Asynchrone Server Component: lädt die Reiseziele selbst über
 * `getDestinationsByIds`. Die Detailseite setzt sie in ein `<Suspense>` – der
 * obere Teil der Seite steht dann sofort, die ähnlichen Ziele kommen nach
 * (Streaming).
 *
 * React-App zum Vergleich: dort bekommt die Komponente fertige Reiseziele aus
 * dem Katalog im Store (`destinations`-Prop) und lädt nichts selbst.
 *
 * @workshop next
 * @exercise next/04.4 Ladezustände und Fehlerseiten implementieren\Detailseite in Abschnitten laden
 */

/* Imports */
/** @exercise-begin next/05.3 Reiseziel-Detailseiten für Suchmaschinen optimieren\Bilder mit next/image optimieren */
/** @solution-start */
import Image from 'next/image';
/** @solution-end */
/** @exercise-end */
import Link from 'next/link';

import { getDestinationsByIds } from '@/services/destination.service';
import { formatDuration } from '@/utils/format-duration';
import { formatPrice } from '@/utils/format-price';

/* Props */
export interface SimilarDestinationsProps {
  /** IDs aus `details.similarDestinationIds`. */
  ids: number[];
}

/* Component */
export async function SimilarDestinations({ ids }: SimilarDestinationsProps) {
  /* Daten */
  const destinations = await getDestinationsByIds(ids);

  /* Render */
  if (destinations.length === 0) return null;

  return (
    <ul className="grid gap-4 sm:grid-cols-3">
      {destinations.map((destination) => (
        <li key={destination.id}>
          <Link
            href={`/destinations/${destination.slug}`}
            className="focus-ring flex items-center gap-3.5 rounded-xl border border-line bg-white p-3 hover:shadow-md"
          >
            <span className="slot relative size-16 shrink-0 overflow-hidden rounded-lg">
              {/* Dekorativ: der Name steht direkt daneben */}
              {/* @exercise-begin next/05.3 Reiseziel-Detailseiten für Suchmaschinen optimieren\Bilder mit next/image optimieren */}
              {/* @solution-start */}
              <Image src={destination.imageUrl} alt="" fill sizes="64px" className="object-cover" />
              {/* @solution-end */}
              {/* @exercise-starter
              <img
                src={destination.imageUrl}
                alt=""
                className="absolute inset-0 size-full object-cover"
              />
              */}
              {/* @exercise-end */}
            </span>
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
