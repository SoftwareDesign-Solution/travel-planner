/**
 * EditWishlistEntryDialog – Modal „Eintrag bearbeiten“ für einen Wishlist-Eintrag.
 *
 * @remarks
 * Nutzt dasselbe {@link WishlistEntryForm} wie „Ziel hinzufügen“, mit den Werten
 * des Eintrags als Startwerten (`toWishlistFormInput`). Ist `entry` gesetzt, ist
 * der Dialog offen. Basics: direkter Aufruf des Service (auskommentiert).
 * Advanced: Redux-Thunk `editWishlistEntry`.
 */

/* Imports */
// import { useState } from 'react';

import { toWishlistFormInput, type Wishlist, type WishlistFormValues } from '@/schemas/wishlist.schema';

import { useAppDispatch, useAppSelector } from '@/app/store';
import { Modal } from '@/components/Modal';

// import { replaceWishlistEntry } from '../services/wishlist.service';
import { editWishlistEntry, selectWishlistEditError } from '../store/wishlist.slice';
import { WishlistEntryForm } from './WishlistEntryForm';

/* Props */
export interface EditWishlistEntryDialogProps {
  /** Zu bearbeitender Eintrag; `null` = Dialog geschlossen. */
  entry: Wishlist | null;
  /** Schließt den Dialog. */
  onClose: () => void;
}

/* Component */
export function EditWishlistEntryDialog({ entry, onClose }: EditWishlistEntryDialogProps) {
  /* Hooks (Store, Router, Formulare, Custom Hooks) */
  const dispatch = useAppDispatch();
  const formError = useAppSelector(selectWishlistEditError);

  // /* State */
  // const [formError, setFormError] = useState<string | null>(null);

  /* Functions / Event Handlers */
  // async function handleSubmit(values: WishlistFormValues) {
  //   if (!entry) return;
  //   setFormError(null);
  //   try {
  //     await replaceWishlistEntry({ ...entry, ...values });
  //     onClose();
  //   } catch (error) {
  //     setFormError(error instanceof Error ? error.message : String(error));
  //   }
  // }

  async function handleSubmit(values: WishlistFormValues) {
    if (!entry) return;
    const result = await dispatch(editWishlistEntry({ entry, values }));
    if (editWishlistEntry.fulfilled.match(result)) {
      onClose();
    }
  }

  /* Render */
  return (
    <Modal open={entry !== null} onClose={onClose} title="Eintrag bearbeiten">
      {entry && (
        <WishlistEntryForm
          // Neuer Eintrag = neues Formular mit dessen Startwerten
          key={entry.id}
          defaultValues={toWishlistFormInput(entry)}
          submitLabel="Änderungen speichern"
          onSubmit={handleSubmit}
          formError={formError}
        />
      )}
    </Modal>
  );
}
