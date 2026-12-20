/**
 * WishlistEntryActions – „Bearbeiten“ und „Löschen“ einer Wishlist-Karte, verbunden mit der Server Action.
 *
 * @remarks
 * Client-Komponente um {@link EditDeleteActions}: Nach der Rückfrage ruft sie
 * `removeWishlistEntry` auf; `useTransition` liefert „Wird entfernt …“. Danach
 * rendert Next.js die Seite neu, die Karte ist verschwunden. „Bearbeiten“
 * bleibt bis zu den Formularen (Phase 10) gesperrt.
 *
 * Ein Fehler erscheint direkt unter den Buttons (React: `FormError` über der Liste).
 */

'use client';

/* Imports */
import { useState, useTransition } from 'react';

import { removeWishlistEntry } from '@/actions/wishlist.actions';

import { EditDeleteActions } from './EditDeleteActions';

/* Props */
export interface WishlistEntryActionsProps {
  /** ID des Wishlist-Eintrags. */
  id: number;
  /** Name des Eintrags für den Screenreader. */
  title: string;
}

/* Component */
export function WishlistEntryActions({ id, title }: WishlistEntryActionsProps) {
  /* Hooks */
  const [isPending, startTransition] = useTransition();

  /* State */
  const [error, setError] = useState<string | null>(null);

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
      <EditDeleteActions title={title} deleting={isPending} onDelete={handleDelete} />
      {error && (
        <p role="alert" className="error-msg">
          <span aria-hidden="true">!</span> {error}
        </p>
      )}
    </div>
  );
}
