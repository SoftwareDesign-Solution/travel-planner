/**
 * AddWishlistEntryDialog – Modal „Ziel hinzufügen“ für eigene Wishlist-Einträge.
 *
 * @remarks
 * Wird vom Header geöffnet ({@link AddWishlistEntryButton}). Gespeichert wird
 * über die Server Action `createWishlistEntry`; nach dem Speichern schließt der
 * Dialog und führt zur Wishlist, wo der neue Eintrag erscheint.
 *
 * Ab Phase 11a öffnet auch das Seitenpanel „KI-Vorschläge“ diesen Dialog, um neue
 * Ziele vor dem Speichern zu prüfen: mit Startwerten, Hinweis und eigenem
 * `onSuccess`, damit das Panel offen bleibt.
 *
 * React-App zum Vergleich: Thunk `createWishlistEntry` (Advanced) bzw. direkter
 * Service-Aufruf (Basics); den angemeldeten Benutzer liest dort der Dialog aus
 * dem Store, hier die Server Action aus dem Sitzungs-Cookie.
 *
 * @workshop next
 * @exercise next/11.1 Formular für eigene Ziele mit Validierung erstellen\Eigenes Ziel anlegen
 */

'use client';

/* Imports */
import { useRouter } from 'next/navigation';

/** @exercise-begin next/23 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen */
/** @solution-start */
import type { SuggestionExtras } from '@/schemas/destination-details.schema';
import type { WishlistFormInput } from '@/schemas/wishlist.schema';

import { createSuggestedWishlistEntry, createWishlistEntry } from '@/actions/wishlist.actions';
/** @solution-end */
/** @exercise-starter
import { createWishlistEntry } from '@/actions/wishlist.actions';
*/
/** @exercise-end */

import { Modal } from '../ui/Modal';
import { WishlistEntryForm } from './WishlistEntryForm';

/* Props */
export interface AddWishlistEntryDialogProps {
  /** Dialog geöffnet. */
  open: boolean;
  /** Schließt den Dialog. */
  onClose: () => void;
  /** @exercise-begin next/23 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen */
  /** @solution-start */
  /** Startwerte; ohne Angabe beginnt das Formular leer. */
  defaultValues?: WishlistFormInput;
  /** Slug und Zusatzinformationen eines KI-Vorschlags für die Detailseite. */
  extras?: SuggestionExtras;
  /** Hinweis über dem Formular. */
  hint?: string;
  /** Beschriftung des Absende-Buttons. */
  submitLabel?: string;
  /** Wird nach dem Speichern aufgerufen; ohne Angabe geht es zur Wishlist. */
  onSuccess?: () => void;
  /** @solution-end */
  /** @exercise-end */
}

/* Component */
export function AddWishlistEntryDialog({
  open,
  onClose,
  /** @exercise-begin next/23 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen */
  /** @solution-start */
  defaultValues,
  extras,
  hint,
  submitLabel = 'Zur Wishlist hinzufügen',
  onSuccess,
  /** @solution-end */
  /** @exercise-end */
}: AddWishlistEntryDialogProps) {
  /* Hooks */
  const router = useRouter();

  /* Functions / Event Handlers */
  function handleSuccess() {
    onClose();
    /** @exercise-begin next/23 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen */
    /** @solution-start */
    if (onSuccess) onSuccess();
    else router.push('/wishlist');
    /** @solution-end */
    /** @exercise-starter
    router.push('/wishlist');
    */
    /** @exercise-end */
  }

  /* Render */
  return (
    <Modal open={open} onClose={onClose} title="Ziel hinzufügen">
      {/* @exercise-begin next/23 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen */}
      {/* @solution-start */}
      {hint && (
        <p className="mb-5 rounded-lg border border-line bg-paper px-4 py-3 text-[13.5px] text-ink-soft">
          {hint}
        </p>
      )}
      {/* @solution-end */}
      {/* @exercise-end */}
      <WishlistEntryForm
        /** @exercise-begin next/23 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen */
        /** @solution-start */
        defaultValues={defaultValues}
        submitLabel={submitLabel}
        action={extras ? createSuggestedWishlistEntry.bind(null, extras) : createWishlistEntry}
        /** @solution-end */
        /** @exercise-starter
        submitLabel="Zur Wishlist hinzufügen"
        action={createWishlistEntry}
        */
        /** @exercise-end */
        onSuccess={handleSuccess}
      />
    </Modal>
  );
}
