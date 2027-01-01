/**
 * EditWishlistEntryDialog – Modal „Eintrag bearbeiten“ für einen Wishlist-Eintrag.
 *
 * @remarks
 * Dasselbe {@link WishlistEntryForm} wie beim Anlegen, mit den Startwerten des
 * Eintrags. Die Server Action `editWishlistEntry` braucht zusätzlich die ID:
 * `bind` erzeugt daraus eine Action mit der für `useActionState` passenden
 * Signatur `(state, values)`. Nach dem Speichern schließt der Dialog; die
 * Wishlist hat `revalidatePath` bereits neu gerendert.
 *
 * React-App zum Vergleich: Thunk `editWishlistEntry` (Advanced) bzw.
 * `replaceWishlistEntry` direkt (Basics); der Eintrag kommt dort als Prop
 * `entry`, `null` schließt den Dialog.
 *
 * @workshop next
 * @exercise next/11.2 Formular für eigene Ziele mit Validierung erstellen\Einträge bearbeiten
 */

'use client';

/* Imports */
import type { WishlistFormInput } from '@/schemas/wishlist.schema';

import { editWishlistEntry } from '@/actions/wishlist.actions';

import { Modal } from '../ui/Modal';
import { WishlistEntryForm } from './WishlistEntryForm';

/* Props */
export interface EditWishlistEntryDialogProps {
  /** ID des zu bearbeitenden Eintrags. */
  id: number;
  /** Startwerte aus `toWishlistFormInput(entry)`. */
  defaultValues: WishlistFormInput;
  /** Dialog geöffnet. */
  open: boolean;
  /** Schließt den Dialog. */
  onClose: () => void;
}

/* Component */
export function EditWishlistEntryDialog({
  id,
  defaultValues,
  open,
  onClose,
}: EditWishlistEntryDialogProps) {
  /* Render */
  return (
    <Modal open={open} onClose={onClose} title="Eintrag bearbeiten">
      <WishlistEntryForm
        defaultValues={defaultValues}
        submitLabel="Änderungen speichern"
        // ID vorab binden: (state, values) => editWishlistEntry(id, state, values)
        action={editWishlistEntry.bind(null, id)}
        onSuccess={onClose}
      />
    </Modal>
  );
}
