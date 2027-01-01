/**
 * TripPlannedHint – Hinweis „Geplant: April 2027“ auf der Wishlist-Karte.
 *
 * @remarks
 * Zeigt den Monat der nächsten Reise zu diesem Ziel (läuft gerade oder beginnt
 * als nächste) und verlinkt auf `/trips`. Sind alle Reisen vorbei, erscheint
 * kein Hinweis. „Reise planen“ bleibt trotzdem aktiv – dasselbe Ziel kann
 * mehrmals bereist werden.
 *
 * Next.js: Server Component aus der React-App, `next/link` statt React Router.
 *
 * @workshop next
 * @exercise next/17.2 Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen\Reisen planen und anzeigen
 */

/* Imports */
import Link from 'next/link';

import { formatTripMonth } from '@/utils/trip-dates';

/* Props */
export interface TripPlannedHintProps {
  /** Startdatum der nächsten Reise als `JJJJ-MM-TT`. */
  startDate: string;
}

/* Component */
export function TripPlannedHint({ startDate }: TripPlannedHintProps) {
  /* Render */
  return (
    <p className="flex items-center justify-between gap-3 rounded-lg border border-teal-line bg-teal-soft px-3.5 py-2.5 text-[13px] text-teal-ink">
      <span className="flex items-center gap-2 font-mono">
        <span aria-hidden="true" className="size-1.5 rounded-full bg-teal" />
        Geplant: {formatTripMonth(startDate)}
      </span>
      <Link href="/trips" className="focus-ring rounded font-medium hover:underline">
        Zur Reise <span aria-hidden="true">→</span>
      </Link>
    </p>
  );
}
