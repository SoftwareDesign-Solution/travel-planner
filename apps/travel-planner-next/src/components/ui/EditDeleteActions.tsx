/**
 * EditDeleteActions – Aktionszeile eines Wishlist-Eintrags: „Bearbeiten“ und „Löschen“ mit Rückfrage.
 *
 * @remarks
 * „Löschen“ fragt in derselben Zeile nach („Wirklich entfernen?“), statt einen
 * Browser-Dialog zu öffnen; der Fokus springt dabei auf „Abbrechen“, damit ein
 * versehentliches Enter nichts löscht. „Bearbeiten“ ist bis zu den Formularen
 * (Phase 10) gesperrt, solange kein `onEdit` übergeben wird.
 *
 * Next.js: unverändert aus der React-App, nur mit `'use client'` (Zustand für
 * die Rückfrage). Mit der Server Action verbindet sie {@link WishlistEntryActions}.
 *
 * Ab Phase 11 auch für Reisen; `confirmHint` ergänzt die Rückfrage, z. B. „Das
 * Ziel bleibt in deiner Wishlist.“
 *
 * @workshop next
 * @exercise next/10.3 CRUD-Funktionen für die Wishlist implementieren\Wishlist-Seite und Merken-Button
 */

'use client';

/* Imports */
import { useEffect, useRef, useState } from 'react';

/* Props */
export interface EditDeleteActionsProps {
  /** Name des Eintrags für den Screenreader, z. B. „Kyoto“. */
  title: string;
  /** Bearbeiten; fehlt er, ist der Button gesperrt. */
  onEdit?: () => void;
  /** Wird nach der Bestätigung aufgerufen. */
  onDelete: () => void;
  /** Löschen läuft gerade. */
  deleting?: boolean;
  /** @exercise-begin next/17.2 Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen\Reisen planen und anzeigen */
  /** @solution-start */
  /** Zusatz zur Rückfrage „Wirklich entfernen?“. */
  confirmHint?: string;
  /** @solution-end */
  /** @exercise-end */
}

/* Component */
export function EditDeleteActions({
  title,
  onEdit,
  onDelete,
  deleting = false,
  /** @exercise-begin next/17.2 Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen\Reisen planen und anzeigen */
  /** @solution-start */
  confirmHint,
  /** @solution-end */
  /** @exercise-end */
}: EditDeleteActionsProps) {
  /* Hooks (Store, Router, Formulare, Custom Hooks) */
  const cancelRef = useRef<HTMLButtonElement>(null);

  /* State */
  const [isConfirming, setIsConfirming] = useState(false);

  /* Functions / Event Handlers */
  function handleConfirm() {
    setIsConfirming(false);
    onDelete();
  }

  /* Effects */
  useEffect(() => {
    // Sicherer Standard: Fokus auf „Abbrechen“, sobald die Rückfrage erscheint
    if (isConfirming) cancelRef.current?.focus();
  }, [isConfirming]);

  /* Render */
  if (isConfirming) {
    return (
      <div
        role="group"
        aria-label={`${title} entfernen?`}
        className="flex flex-wrap items-center justify-end gap-2 pt-1"
      >
        <span className="basis-full text-[13px] font-medium text-ink">
          Wirklich entfernen?
          {/* @exercise-begin next/17.2 Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen\Reisen planen und anzeigen */}
          {/* @solution-start */}
          {confirmHint && <span className="font-normal text-ink-soft"> {confirmHint}</span>}
          {/* @solution-end */}
          {/* @exercise-end */}
        </span>
        <button
          ref={cancelRef}
          type="button"
          onClick={() => setIsConfirming(false)}
          className="btn-ghost cursor-pointer px-3 py-2"
        >
          Abbrechen
        </button>
        <button
          type="button"
          onClick={handleConfirm}
          className="btn-error cursor-pointer px-3 py-2"
        >
          Entfernen
        </button>
      </div>
    );
  }

  return (
    <div className="flex gap-2 pt-1">
      <button
        type="button"
        onClick={onEdit}
        disabled={!onEdit}
        aria-label={`${title} bearbeiten`}
        title={onEdit ? undefined : 'Bearbeiten folgt'}
        className="focus-ring flex-1 cursor-pointer rounded-lg border border-field bg-paper py-2.5 text-[13px] font-semibold hover:bg-shell disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-paper"
      >
        Bearbeiten
      </button>
      <button
        type="button"
        onClick={() => setIsConfirming(true)}
        disabled={deleting}
        aria-label={deleting ? `${title}: Wird entfernt …` : `${title} löschen`}
        className="focus-ring cursor-pointer rounded-lg border border-field bg-white px-3.5 py-2.5 text-[13px] font-medium text-coral hover:border-coral disabled:cursor-wait disabled:opacity-60"
      >
        {deleting ? 'Wird entfernt …' : 'Löschen'}
      </button>
    </div>
  );
}
