/**
 * PlanTripDialog – Modal „Reise planen“ für ein Ziel aus der Wishlist.
 *
 * @remarks
 * Wird von der Wishlist-Karte geöffnet; ist `entry` gesetzt, ist der Dialog
 * offen. Oben steht das Ziel, darunter {@link TripForm}. Nach dem Speichern
 * schließt der Dialog, die Karte zeigt dann „Geplant: …“. Der Server prüft
 * beim Anlegen, dass der Eintrag dem Benutzer gehört (`trip.service.ts`).
 */

/* Imports */
import type { TripFormValues } from '@/schemas/trip.schema';
import type { Wishlist } from '@/schemas/wishlist.schema';

import { useAppDispatch, useAppSelector } from '@/app/store';
import { Modal } from '@/components/Modal';
import { toIsoDate } from '@/utils/iso-date';

import { planTrip, selectTripCreateError } from '../store/trips.slice';
import { TripDestinationPreview } from './TripDestinationPreview';
import { TripForm } from './TripForm';

/* Props */
export interface PlanTripDialogProps {
  /** Ziel aus der Wishlist; `null` = Dialog geschlossen. */
  entry: Wishlist | null;
  /** Schließt den Dialog. */
  onClose: () => void;
}

/* Component */
export function PlanTripDialog({ entry, onClose }: PlanTripDialogProps) {
  /* Hooks (Store, Router, Formulare, Custom Hooks) */
  const dispatch = useAppDispatch();
  const formError = useAppSelector(selectTripCreateError);

  /* Functions / Event Handlers */
  async function handleSubmit(values: TripFormValues) {
    const result = await dispatch(planTrip(values));
    if (planTrip.fulfilled.match(result)) onClose();
  }

  /* Render */
  return (
    <Modal open={entry !== null} onClose={onClose} title="Reise planen">
      {entry && (
        <div className="flex flex-col gap-6">
          <TripDestinationPreview destination={entry} />
          <TripForm
            key={entry.id}
            defaultValues={{ wishlistId: entry.id, startDate: '', endDate: '', notes: '' }}
            today={toIsoDate(new Date())}
            duration={entry.duration}
            durationMax={entry.durationMax}
            onSubmit={handleSubmit}
            formError={formError}
          />
        </div>
      )}
    </Modal>
  );
}
