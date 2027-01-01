/**
 * TripActions – „Bearbeiten“ und „Löschen“ einer Reise, verbunden mit den Server Actions.
 *
 * @remarks
 * Aufbau wie {@link WishlistEntryActions}: Nach der Rückfrage ruft sie
 * `removeTrip` auf, `useTransition` liefert „Wird entfernt …“. „Bearbeiten“
 * öffnet das Modal mit {@link TripForm}; die ID wird mit `bind` an `editTrip`
 * gebunden. Das bisherige Startdatum für die Datumsregel liest die Action selbst
 * aus der Datenbank.
 *
 * @workshop next
 * @exercise next/17.2 Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen\Reisen planen und anzeigen
 */

'use client';

/* Imports */
import { useState, useTransition } from 'react';

import type { Trip } from '@/schemas/trip.schema';

import { editTrip, removeTrip } from '@/actions/trip.actions';
import { toTripFormInput } from '@/schemas/trip.schema';

import { EditDeleteActions } from '../ui/EditDeleteActions';
import { Modal } from '../ui/Modal';
import { TripDestinationPreview } from './TripDestinationPreview';
import { TripForm } from './TripForm';

/* Props */
export interface TripActionsProps {
  /** Reise mit Kartendaten. */
  trip: Trip;
  /** Heutiger Tag als `JJJJ-MM-TT`, vom Server vorgegeben. */
  today: string;
}

/* Component */
export function TripActions({ trip, today }: TripActionsProps) {
  /* Hooks */
  const [isPending, startTransition] = useTransition();

  /* State */
  const [error, setError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  /* Functions / Event Handlers */
  function handleDelete() {
    setError(null);
    startTransition(async () => {
      const result = await removeTrip(trip.id);
      if (result.error) setError(result.error);
    });
  }

  /* Render */
  return (
    <div>
      <EditDeleteActions
        title={`Reise nach ${trip.title}`}
        onEdit={() => setIsEditing(true)}
        deleting={isPending}
        onDelete={handleDelete}
        confirmHint="Das Ziel bleibt in deiner Wishlist."
      />
      {error && (
        <p role="alert" className="error-msg">
          <span aria-hidden="true">!</span> {error}
        </p>
      )}
      <Modal open={isEditing} onClose={() => setIsEditing(false)} title="Reise bearbeiten">
        <div className="flex flex-col gap-6">
          <TripDestinationPreview destination={trip} />
          <TripForm
            defaultValues={toTripFormInput(trip)}
            today={today}
            originalStartDate={trip.startDate}
            duration={trip.duration}
            durationMax={trip.durationMax}
            // ID vorab binden: (state, values) => editTrip(id, state, values)
            action={editTrip.bind(null, trip.id)}
            onSuccess={() => setIsEditing(false)}
          />
        </div>
      </Modal>
    </div>
  );
}
