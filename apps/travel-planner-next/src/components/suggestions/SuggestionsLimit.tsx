/**
 * SuggestionsLimit – Hinweis im Seitenpanel, wenn das Tageslimit erreicht ist.
 *
 * @workshop next
 * @exercise next/23 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen
 */

/* Imports */
import Link from 'next/link';

/* Props */
export interface SuggestionsLimitProps {
  /** Tageslimit; fehlt, solange die Angaben des Servers nicht geladen sind. */
  dailyLimit?: number;
  /** Wird beim Klick auf „Zum Katalog“ aufgerufen, um das Panel zu schließen. */
  onNavigate: () => void;
}

/* Component */
export function SuggestionsLimit({ dailyLimit, onNavigate }: SuggestionsLimitProps) {
  /* Render */
  return (
    <section className="rounded-xl border border-line bg-paper p-6">
      <h3 className="label-cap">Tageslimit erreicht</h3>
      <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">
        {dailyLimit === undefined
          ? 'Du hast heute alle Vorschläge genutzt.'
          : `Du hast heute ${dailyLimit} von ${dailyLimit} Vorschlägen genutzt.`}{' '}
        Morgen geht’s weiter – bis dahin hilft der Katalog mit Filtern.
      </p>
      <Link href="/destinations" onClick={onNavigate} className="btn-ghost mt-4 inline-block">
        Zum Katalog
      </Link>
    </section>
  );
}
