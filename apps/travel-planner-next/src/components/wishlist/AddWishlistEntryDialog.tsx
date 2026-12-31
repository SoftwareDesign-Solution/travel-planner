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
 */

'use client';

/* Imports */
import { useRouter } from 'next/navigation';

import type { SuggestionExtras } from '@/schemas/destination-details.schema';
import type { WishlistFormInput } from '@/schemas/wishlist.schema';

import { createSuggestedWishlistEntry, createWishlistEntry } from '@/actions/wishlist.actions';

import { Modal } from '../ui/Modal';
import { WishlistEntryForm } from './WishlistEntryForm';

/* Props */
export interface AddWishlistEntryDialogProps {
  /** Dialog geöffnet. */
  open: boolean;
  /** Schließt den Dialog. */
  onClose: () => void;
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
}

/* Component */
export function AddWishlistEntryDialog({
  open,
  onClose,
  defaultValues,
  extras,
  hint,
  submitLabel = 'Zur Wishlist hinzufügen',
  onSuccess,
}: AddWishlistEntryDialogProps) {
  /* Hooks */
  const router = useRouter();

  /* Functions / Event Handlers */
  function handleSuccess() {
    onClose();
    // Vor Phase 11a: immer zur Wishlist
    // router.push('/wishlist');
    if (onSuccess) onSuccess();
    else router.push('/wishlist');
  }

  /* Render */
  return (
    <Modal open={open} onClose={onClose} title="Ziel hinzufügen">
      {hint && (
        <p className="mb-5 rounded-lg border border-line bg-paper px-4 py-3 text-[13.5px] text-ink-soft">
          {hint}
        </p>
      )}
      <WishlistEntryForm
        defaultValues={defaultValues}
        // Vor Phase 11a: submitLabel="Zur Wishlist hinzufügen"
        submitLabel={submitLabel}
        // Vor Phase 11a: action={createWishlistEntry}
        action={extras ? createSuggestedWishlistEntry.bind(null, extras) : createWishlistEntry}
        onSuccess={handleSuccess}
      />
    </Modal>
  );
}
