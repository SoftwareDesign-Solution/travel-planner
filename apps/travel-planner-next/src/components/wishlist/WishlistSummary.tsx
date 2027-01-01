/**
 * WishlistSummary – Leiste über der Wishlist mit Reisezeitraum und Anzahl der Ziele.
 *
 * @remarks
 * Server Component; nur der Button mit dem Kalender braucht den Browser
 * ({@link TravelPeriodButton}). Der Zeitraum gilt für die KI-Vorschläge
 * (Phase 11a) und ist unabhängig von den geplanten Reisen. Ist er vorbei, sagt die
 * Leiste das dazu, statt ihn stillschweigend auszublenden.
 *
 * @workshop next
 * @exercise next/23 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen
 */

/* Imports */
import type { TravelPeriod } from '@/schemas/travel-period.schema';

import { formatDuration } from '@/utils/format-duration';
import { countPeriodDays, formatTravelPeriodWithMonths } from '@/utils/travel-period';

import { TravelPeriodButton } from './TravelPeriodButton';

/* Props */
export interface WishlistSummaryProps {
  /** Reisezeitraum oder `null`, wenn keiner festgelegt ist. */
  period: TravelPeriod | null;
  /** Anzahl aller Einträge, unabhängig von den Filtern. */
  entryCount: number;
  /** Heutiger Tag als `JJJJ-MM-TT`, vom Server vorgegeben. */
  today: string;
}

/* Component */
export function WishlistSummary({ period, entryCount, today }: WishlistSummaryProps) {
  /* Derived Values */
  const isOver = period !== null && period.endDate < today;

  /* Render */
  return (
    <section
      aria-label="Übersicht"
      className="mb-6 flex flex-wrap gap-x-12 gap-y-5 rounded-xl border border-line bg-white px-6 py-5"
    >
      <div>
        <h2 className="label-cap">Reisezeitraum</h2>
        <div className="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-1">
          {period ? (
            <p className={isOver ? 'text-ink-mute' : ''}>
              <span className="font-display text-2xl">{formatTravelPeriodWithMonths(period)}</span>
              <span className="text-[13.5px] text-ink-mute">
                {' '}
                · {isOver ? 'vorbei' : formatDuration(countPeriodDays(period))}
              </span>
            </p>
          ) : (
            <p className="font-display text-2xl text-ink-mute">Noch offen</p>
          )}
          <TravelPeriodButton period={period} today={today} />
        </div>
      </div>

      <div>
        <h2 className="label-cap">Ziele</h2>
        <p className="mt-1 font-display text-2xl">{entryCount} gespeichert</p>
      </div>
    </section>
  );
}
