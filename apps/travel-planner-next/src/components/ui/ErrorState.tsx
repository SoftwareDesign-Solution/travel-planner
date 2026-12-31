/**
 * ErrorState – Fehlermeldung, wenn Daten nicht geladen werden konnten.
 *
 * @remarks
 * Mit `onRetry` erscheint ein Button „Erneut versuchen“.
 * Wird von Screenreadern sofort angesagt (`role="alert"`).
 *
 * Next.js: Client-Komponente (`'use client'`), weil der Button im Browser
 * reagiert und `onRetry` eine Funktion ist – die kann eine Server-Komponente
 * nicht weitergeben. Eingesetzt in den `error.tsx` der Seiten.
 */

'use client';

/* Imports */

/* Constants */

/* Interfaces / Types */

/* Props */
export interface ErrorStateProps {
  /** Überschrift, z. B. „Reiseziele konnten nicht geladen werden“. */
  title: string;
  /** Optionale Detailmeldung, z. B. die Fehlermeldung der API. */
  message?: string;
  /** Wird beim Klick auf „Erneut versuchen“ aufgerufen. Ohne `onRetry` erscheint kein Button. */
  onRetry?: () => void;
}

/* Component */
export function ErrorState({ title, message, onRetry }: ErrorStateProps) {
  /* Hooks (Store, Router, Formulare, Custom Hooks) */

  /* State */

  /* Derived Values */

  /* Functions / Event Handlers */

  /* Effects */

  /* Render */
  return (
    <section
      role="alert"
      className="rounded-xl border border-error-line bg-error-soft p-6"
    >
      <h2 className="font-semibold text-error-deep">{title}</h2>

      {message && <p className="mt-2 text-[13.5px] text-ink-soft">{message}</p>}

      {onRetry && (
        <button type="button" className="btn-error mt-4" onClick={onRetry}>
          Erneut versuchen
        </button>
      )}
    </section>
  );
}
