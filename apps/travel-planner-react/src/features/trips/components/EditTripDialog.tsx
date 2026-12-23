/**
 * EditTripDialog – Modal „Reise bearbeiten“.
 *
 * @remarks
 * Dasselbe {@link TripForm} wie „Reise planen“, mit den Werten der Reise als
 * Startwerten. Das bisherige Startdatum geht als `originalStartDate` mit: Bleibt
 * es unverändert, lassen sich auch laufende und vergangene Reisen bearbeiten.
 */

/* Imports */
import { type Trip, type TripFormValues, toTripFormInput } from '@/schemas/trip.schema';

import { useAppDispatch, useAppSelector } from '@/app/store';
import { Modal } from '@/components/Modal';
import { toIsoDate } from '@/utils/iso-date';

import { editTrip, selectTripEditError } from '../store/trips.slice';
import { TripDestinationPreview } from './TripDestinationPreview';
import { TripForm } from './TripForm';

/* Props */
export interface EditTripDialogProps {
  /** Zu bearbeitende Reise; `null` = Dialog geschlossen. */
  trip: Trip | null;
  /** Schließt den Dialog. */
  onClose: () => void;
}

/* Component */
export function EditTripDialog({ trip, onClose }: EditTripDialogProps) {
  /* Hooks (Store, Router, Formulare, Custom Hooks) */
  const dispatch = useAppDispatch();
  const formError = useAppSelector(selectTripEditError);

  /* Functions / Event Handlers */
  async function handleSubmit(values: TripFormValues) {
    if (!trip) return;
    const result = await dispatch(editTrip({ trip, values }));
    if (editTrip.fulfilled.match(result)) onClose();
  }

  /* Render */
  return (
    <Modal open={trip !== null} onClose={onClose} title="Reise bearbeiten">
      {trip && (
        <div className="flex flex-col gap-6">
          <TripDestinationPreview destination={trip} />
          <TripForm
            key={trip.id}
            defaultValues={toTripFormInput(trip)}
            today={toIsoDate(new Date())}
            originalStartDate={trip.startDate}
            duration={trip.duration}
            durationMax={trip.durationMax}
            onSubmit={handleSubmit}
            formError={formError}
          />
        </div>
      )}
    </Modal>
  );
}
