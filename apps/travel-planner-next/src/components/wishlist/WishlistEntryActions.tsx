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
 *
 * @workshop next
 * @exercise next/10.3 CRUD-Funktionen für die Wishlist implementieren\Wishlist-Seite und Merken-Button
 */

'use client';

/* Imports */
import { useState, useTransition } from 'react';

/** @exercise-begin next/11.2 Formular für eigene Ziele mit Validierung erstellen\Einträge bearbeiten */
/** @solution-start */
import type { WishlistFormInput } from '@/schemas/wishlist.schema';

/** @solution-end */
/** @exercise-end */
import { removeWishlistEntry } from '@/actions/wishlist.actions';

import { EditDeleteActions } from '../ui/EditDeleteActions';
/** @exercise-begin next/11.2 Formular für eigene Ziele mit Validierung erstellen\Einträge bearbeiten */
/** @solution-start */
import { EditWishlistEntryDialog } from './EditWishlistEntryDialog';
/** @solution-end */
/** @exercise-end */

/* Props */
export interface WishlistEntryActionsProps {
  /** ID des Wishlist-Eintrags. */
  id: number;
  /** Name des Eintrags für den Screenreader. */
  title: string;
  /** @exercise-begin next/11.2 Formular für eigene Ziele mit Validierung erstellen\Einträge bearbeiten */
  /** @solution-start */
  /** Startwerte für „Bearbeiten“ (`toWishlistFormInput(entry)`). */
  formValues: WishlistFormInput;
  /** @solution-end */
  /** @exercise-end */
}

/* Component */
/** @exercise-begin next/11.2 Formular für eigene Ziele mit Validierung erstellen\Einträge bearbeiten */
/** @solution-start */
export function WishlistEntryActions({ id, title, formValues }: WishlistEntryActionsProps) {
  /** @solution-end */
  /** @exercise-starter
export function WishlistEntryActions({ id, title }: WishlistEntryActionsProps) {
*/
  /** @exercise-end */
  /* Hooks */
  const [isPending, startTransition] = useTransition();

  /* State */
  const [error, setError] = useState<string | null>(null);
  /** @exercise-begin next/11.2 Formular für eigene Ziele mit Validierung erstellen\Einträge bearbeiten */
  /** @solution-start */
  const [isEditing, setIsEditing] = useState(false);
  /** @solution-end */
  /** @exercise-end */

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
      <EditDeleteActions
        title={title}
        /** @exercise-begin next/11.2 Formular für eigene Ziele mit Validierung erstellen\Einträge bearbeiten */
        /** @solution-start */
        onEdit={() => setIsEditing(true)}
        /** @solution-end */
        /** @exercise-end */
        deleting={isPending}
        onDelete={handleDelete}
      />
      {error && (
        <p role="alert" className="error-msg">
          <span aria-hidden="true">!</span> {error}
        </p>
      )}
      {/* @exercise-begin next/11.2 Formular für eigene Ziele mit Validierung erstellen\Einträge bearbeiten */}
      {/* @solution-start */}
      <EditWishlistEntryDialog
        id={id}
        defaultValues={formValues}
        open={isEditing}
        onClose={() => setIsEditing(false)}
      />
      {/* @solution-end */}
      {/* @exercise-end */}
    </div>
  );
}
