/**
 * TripStatusBadge – Status einer Reise: „in 23 Tagen“, „läuft gerade“ oder „vorbei“.
 *
 * @remarks
 * Der Status wird aus Start- und Enddatum berechnet, nicht gespeichert. Eine
 * laufende Reise ist farbig hervorgehoben.
 *
 * Next.js: unverändert aus der React-App; Server Component.
 *
 * @workshop next
 * @exercise next/17.2 Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen\Reisen planen und anzeigen
 */

/* Imports */
import { formatTripStatus, type TripStatus } from '@/utils/trip-dates';

/* Constants */
const STATUS_CLASSES: Record<TripStatus['kind'], string> = {
  running: 'bg-coral font-sans text-[11px] font-bold uppercase tracking-[0.06em] text-white',
  upcoming: 'border border-teal-line bg-teal-soft text-teal-ink',
  past: 'bg-shell text-ink-soft',
};

/* Props */
export interface TripStatusBadgeProps {
  /** Status am heutigen Tag, z. B. aus `getTripStatus`. */
  status: TripStatus;
}

/* Component */
export function TripStatusBadge({ status }: TripStatusBadgeProps) {
  /* Render */
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[12.5px] ${STATUS_CLASSES[status.kind]}`}
    >
      {status.kind === 'running' && (
        <span aria-hidden="true" className="size-1.5 rounded-full bg-white" />
      )}
      {formatTripStatus(status)}
    </span>
  );
}
