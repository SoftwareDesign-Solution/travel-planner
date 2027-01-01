/**
 * PlanTripButton – „Reise planen“ auf der Wishlist-Karte mit dem Modal dazu.
 *
 * @remarks
 * Client-Komponente: Der Button öffnet {@link Modal} mit dem Ziel oben und
 * {@link TripForm} darunter, gespeichert wird über die Server Action `planTrip`.
 * Nach dem Speichern schließt der Dialog; `revalidatePath` hat die Wishlist
 * bereits neu gerendert, die Karte zeigt „Geplant: …“.
 *
 * React-App zum Vergleich: Button in der Wishlist-Seite und `PlanTripDialog`
 * mit dem Wishlist-Eintrag als Prop.
 *
 * @workshop next
 * @exercise next/17.2 Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen\Reisen planen und anzeigen
 */

'use client';

/* Imports */
import { useState } from 'react';

import type { Wishlist } from '@/schemas/wishlist.schema';

import { planTrip } from '@/actions/trip.actions';

import { Modal } from '../ui/Modal';
import { TripDestinationPreview } from './TripDestinationPreview';
import { TripForm } from './TripForm';

/* Props */
export interface PlanTripButtonProps {
  /** Ziel aus der Wishlist (nur die Kartendaten). */
  entry: Pick<
    Wishlist,
    'id' | 'title' | 'country' | 'imageUrl' | 'price' | 'duration' | 'durationMax'
  >;
  /** Heutiger Tag als `JJJJ-MM-TT`, vom Server vorgegeben. */
  today: string;
}

/* Component */
export function PlanTripButton({ entry, today }: PlanTripButtonProps) {
  /* State */
  const [isOpen, setIsOpen] = useState(false);

  /* Render */
  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label={`Reise planen: ${entry.title}`}
        className="btn-primary w-full cursor-pointer py-3"
      >
        Reise planen
      </button>
      <Modal open={isOpen} onClose={() => setIsOpen(false)} title="Reise planen">
        <div className="flex flex-col gap-6">
          <TripDestinationPreview destination={entry} />
          <TripForm
            defaultValues={{ wishlistId: entry.id, startDate: '', endDate: '', notes: '' }}
            today={today}
            duration={entry.duration}
            durationMax={entry.durationMax}
            action={planTrip}
            onSuccess={() => setIsOpen(false)}
          />
        </div>
      </Modal>
    </>
  );
}
