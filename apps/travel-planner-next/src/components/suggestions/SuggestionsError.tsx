/**
 * SuggestionsError – Fehleransicht im Seitenpanel mit „Erneut versuchen“.
 *
 * @workshop next
 * @exercise next/23 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen
 */

/* Props */
export interface SuggestionsErrorProps {
  /** Meldung für den Benutzer. */
  message: string;
  /** Schickt dieselbe Anfrage noch einmal. */
  onRetry: () => void;
}

/* Component */
export function SuggestionsError({ message, onRetry }: SuggestionsErrorProps) {
  /* Render */
  return (
    <section
      role="alert"
      className="flex flex-col items-center gap-4 rounded-xl border border-error-line bg-error-soft px-8 py-10 text-center"
    >
      <h3 className="font-mono text-[12.5px] text-error-deep">Vorschläge nicht verfügbar</h3>
      <p className="text-[15px] leading-relaxed">{message}</p>
      <button type="button" onClick={onRetry} className="btn-error cursor-pointer">
        Erneut versuchen
      </button>
    </section>
  );
}
