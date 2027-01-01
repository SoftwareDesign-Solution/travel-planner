/**
 * TravelPeriodButton – „Zeitraum festlegen“ bzw. „Ändern“ mit dem Modal dazu.
 *
 * @remarks
 * Client-Komponente in der Leiste {@link WishlistSummary}: Das Modal zeigt
 * {@link TravelPeriodCalendar}, gespeichert wird über die Server Action
 * `updateTravelPeriod`. Danach hat `revalidatePath` die Wishlist-Seite bereits
 * neu gerendert, die Leiste zeigt den neuen Zeitraum.
 *
 * Die Auswahl beginnt bei jedem Öffnen mit dem gespeicherten Zeitraum. Hat er
 * schon begonnen, startet der Kalender leer – ein Start in der Vergangenheit
 * ließe sich nicht mehr speichern.
 *
 * @workshop next
 * @exercise next/23 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen
 */

'use client';

/* Imports */
import { useState, useTransition } from 'react';

import type { TravelPeriod } from '@/schemas/travel-period.schema';

import { updateTravelPeriod } from '@/actions/travel-period.actions';
import { formatDuration } from '@/utils/format-duration';
import { countPeriodDays, formatTravelPeriod } from '@/utils/travel-period';

import { FormError } from '../ui/FormError';
import { Modal } from '../ui/Modal';
import { TravelPeriodCalendar, type TravelPeriodSelection } from './TravelPeriodCalendar';

/* Props */
export interface TravelPeriodButtonProps {
  /** Gespeicherter Zeitraum oder `null`. */
  period: TravelPeriod | null;
  /** Heutiger Tag als `JJJJ-MM-TT`, vom Server vorgegeben. */
  today: string;
}

/* Component */
export function TravelPeriodButton({ period, today }: TravelPeriodButtonProps) {
  /* Hooks */
  const [isPending, startTransition] = useTransition();

  /* State */
  const [isOpen, setIsOpen] = useState(false);
  const [selection, setSelection] = useState<TravelPeriodSelection>({});
  const [error, setError] = useState<string | null>(null);

  /* Derived Values */
  const { startDate, endDate } = selection;
  const selectedPeriod = startDate && endDate ? { startDate, endDate } : null;

  /* Functions / Event Handlers */
  function handleOpen() {
    setSelection(period && period.startDate >= today ? period : {});
    setError(null);
    setIsOpen(true);
  }

  function handleSave(nextPeriod: TravelPeriod | null) {
    setError(null);
    startTransition(async () => {
      const result = await updateTravelPeriod(nextPeriod);
      if (result.error) setError(result.error);
      else setIsOpen(false);
    });
  }

  /* Render */
  return (
    <>
      <button
        type="button"
        onClick={handleOpen}
        aria-label={period ? 'Reisezeitraum ändern' : undefined}
        className="focus-ring cursor-pointer rounded text-[13px] font-medium text-coral hover:text-coral-deep hover:underline"
      >
        {period ? 'Ändern' : 'Zeitraum festlegen'}
      </button>

      <Modal open={isOpen} onClose={() => setIsOpen(false)} title="Reisezeitraum festlegen">
        <div className="mx-auto flex max-w-md flex-col gap-5">
          <FormError message={error} />
          <TravelPeriodCalendar value={selection} onChange={setSelection} today={today} />

          <p role="status" className="text-center font-mono text-[13px] text-ink-soft">
            {selectedPeriod
              ? `${formatTravelPeriod(selectedPeriod)} · ${formatDuration(countPeriodDays(selectedPeriod))}`
              : startDate
                ? 'Wähle jetzt das Ende.'
                : 'Wähle den ersten und den letzten Tag.'}
          </p>

          <div className="flex flex-wrap items-center gap-2 border-t border-line pt-5">
            {period && (
              <button
                type="button"
                onClick={() => handleSave(null)}
                disabled={isPending}
                className="focus-ring mr-auto cursor-pointer rounded text-[13px] font-medium text-error-deep hover:underline disabled:opacity-60"
              >
                Zeitraum entfernen
              </button>
            )}
            {/* Zusammen umbrechen, damit beide auf dem Handy nebeneinander bleiben */}
            <div className="ml-auto flex gap-2">
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="btn-ghost cursor-pointer"
              >
                Abbrechen
              </button>
              <button
                type="button"
                onClick={() => handleSave(selectedPeriod)}
                disabled={!selectedPeriod || isPending}
                className="btn-primary cursor-pointer disabled:cursor-default disabled:opacity-60"
              >
                {isPending ? 'Wird gespeichert …' : 'Übernehmen'}
              </button>
            </div>
          </div>
        </div>
      </Modal>
    </>
  );
}
