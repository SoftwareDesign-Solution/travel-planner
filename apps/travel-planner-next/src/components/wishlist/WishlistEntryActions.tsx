/**
 * WishlistEntryActions – „Bearbeiten“ und „Löschen“ einer Wishlist-Karte, verbunden mit der Server Action.
 *
 * @remarks
 * Client-Komponente um {@link EditDeleteActions}: Nach der Rückfrage ruft sie
 * `removeWishlistEntry` auf; `useTransition` liefert „Wird entfernt …“. Danach
 * rendert Next.js die Seite neu, die Karte ist verschwunden. „Bearbeiten“
 * öffnet {@link EditWishlistEntryDialog} mit den Startwerten, die die Seite auf
 * dem Server vorbereitet hat (`toWishlistFormInput`).
 *
 * Ein Fehler erscheint direkt unter den Buttons (React: `FormError` über der Liste).
 */

'use client';

/* Imports */
import { useState, useTransition } from 'react';

import type { WishlistFormInput } from '@/schemas/wishlist.schema';

import { removeWishlistEntry } from '@/actions/wishlist.actions';

import { EditDeleteActions } from '../ui/EditDeleteActions';
import { EditWishlistEntryDialog } from './EditWishlistEntryDialog';

/* Props */
export interface WishlistEntryActionsProps {
  /** ID des Wishlist-Eintrags. */
  id: number;
  /** Name des Eintrags für den Screenreader. */
  title: string;
  /** Startwerte für „Bearbeiten“ (`toWishlistFormInput(entry)`). */
  formValues: WishlistFormInput;
}

/* Component */
export function WishlistEntryActions({ id, title, formValues }: WishlistEntryActionsProps) {
  /* Hooks */
  const [isPending, startTransition] = useTransition();

  /* State */
  const [error, setError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  /* Functions / Event Handlers */
  function handleDelete() {
    setError(null);
    startTransition(async () => {
      const result = await removeWishlistEntry(id);
      if (result.error) setError(result.error);
    });
  }

  /* Render */
  return (
    <div>
      {/* Vor dem Bearbeiten-Formular: „Bearbeiten“ gesperrt
      <EditDeleteActions title={title} deleting={isPending} onDelete={handleDelete} />
      */}
      <EditDeleteActions
        title={title}
        onEdit={() => setIsEditing(true)}
        deleting={isPending}
        onDelete={handleDelete}
      />
      {error && (
        <p role="alert" className="error-msg">
          <span aria-hidden="true">!</span> {error}
        </p>
      )}
      <EditWishlistEntryDialog
        id={id}
        defaultValues={formValues}
        open={isEditing}
        onClose={() => setIsEditing(false)}
      />
    </div>
  );
}
