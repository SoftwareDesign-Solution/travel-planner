/**
 * AddWishlistEntryDialog – Modal „Ziel hinzufügen“ für eigene Wishlist-Einträge.
 *
 * @remarks
 * Wird vom Header geöffnet ({@link AddWishlistEntryButton}). Gespeichert wird
 * über die Server Action `createWishlistEntry`; nach dem Speichern schließt der
 * Dialog und führt zur Wishlist, wo der neue Eintrag erscheint.
 *
 * React-App zum Vergleich: Thunk `createWishlistEntry` (Advanced) bzw. direkter
 * Service-Aufruf (Basics); den angemeldeten Benutzer liest dort der Dialog aus
 * dem Store, hier die Server Action aus dem Sitzungs-Cookie.
 */

'use client';

/* Imports */
import { useRouter } from 'next/navigation';

import { createWishlistEntry } from '@/actions/wishlist.actions';

import { Modal } from './Modal';
import { WishlistEntryForm } from './WishlistEntryForm';

/* Props */
export interface AddWishlistEntryDialogProps {
  /** Dialog geöffnet. */
  open: boolean;
  /** Schließt den Dialog. */
  onClose: () => void;
}

/* Component */
export function AddWishlistEntryDialog({ open, onClose }: AddWishlistEntryDialogProps) {
  /* Hooks */
  const router = useRouter();

  /* Functions / Event Handlers */
  function handleSuccess() {
    onClose();
    router.push('/wishlist');
  }

  /* Render */
  return (
    <Modal open={open} onClose={onClose} title="Ziel hinzufügen">
      <WishlistEntryForm
        submitLabel="Zur Wishlist hinzufügen"
        action={createWishlistEntry}
        onSuccess={handleSuccess}
      />
    </Modal>
  );
}
