/**
 * LoadingState – Hinweis, solange Daten geladen werden.
 *
 * @remarks
 * Wird von Screenreadern angesagt (`aria-live="polite"`).
 */

/* Imports */

/* Constants */

/* Interfaces / Types */

/* Props */
export interface LoadingStateProps {
  /** Angezeigter Text, z. B. „Reiseziele werden geladen …“. */
  message?: string;
}

/* Component */
export function LoadingState({ message = 'Wird geladen …' }: LoadingStateProps) {
  /* Hooks (Store, Router, Formulare, Custom Hooks) */

  /* State */

  /* Derived Values */

  /* Functions / Event Handlers */

  /* Effects */

  /* Render */
  return (
    <section
      aria-live="polite"
      className="rounded-xl border border-teal-line bg-teal-soft p-6"
    >
      <p className="font-semibold text-teal-ink">{message}</p>
    </section>
  );
}
