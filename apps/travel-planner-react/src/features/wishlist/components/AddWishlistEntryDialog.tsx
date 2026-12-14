/**
 * AddWishlistEntryDialog – Modal „Ziel hinzufügen“ für eigene Wishlist-Einträge.
 *
 * @remarks
 * Wird vom Header geöffnet. Nach dem Speichern schließt der Dialog und führt zur
 * Wishlist, wo der neue Eintrag erscheint. Basics: direkter Aufruf des Service
 * mit lokalem Fehlerzustand (auskommentiert). Advanced: Redux-Thunk
 * `createWishlistEntry`.
 */

/* Imports */
// import { useState } from 'react';
import { useNavigate } from 'react-router';

import type { WishlistFormValues } from '@/schemas/wishlist.schema';

import { useAppDispatch, useAppSelector } from '@/app/store';
import { Modal } from '@/components/Modal';
import { selectCurrentUser } from '@/features/auth';

// import { createOwnWishlistEntry } from '../services/wishlist.service';
import { createWishlistEntry, selectWishlistCreateError } from '../store/wishlist.slice';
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
  /* Hooks (Store, Router, Formulare, Custom Hooks) */
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const user = useAppSelector(selectCurrentUser);
  const formError = useAppSelector(selectWishlistCreateError);

  // /* State */
  // const [formError, setFormError] = useState<string | null>(null);

  /* Functions / Event Handlers */
  // async function handleSubmit(values: WishlistFormValues) {
  //   if (!user) return;
  //   setFormError(null);
  //   try {
  //     await createOwnWishlistEntry(values, user.id);
  //     onClose();
  //     await navigate('/wishlist');
  //   } catch (error) {
  //     setFormError(error instanceof Error ? error.message : String(error));
  //   }
  // }

  async function handleSubmit(values: WishlistFormValues) {
    if (!user) return;
    const result = await dispatch(createWishlistEntry({ values, userId: user.id }));
    if (createWishlistEntry.fulfilled.match(result)) {
      onClose();
      await navigate('/wishlist');
    }
  }

  /* Render */
  return (
    <Modal open={open} onClose={onClose} title="Ziel hinzufügen">
      <WishlistEntryForm
        submitLabel="Zur Wishlist hinzufügen"
        onSubmit={handleSubmit}
        formError={formError}
      />
    </Modal>
  );
}
