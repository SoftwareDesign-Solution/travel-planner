/**
 * SuggestionsLimit – Hinweis im Seitenpanel, wenn das Tageslimit erreicht ist.
 */

/* Imports */
import Link from 'next/link';

import { DAILY_REQUEST_LIMIT } from '@/schemas/suggestion.schema';

/* Props */
export interface SuggestionsLimitProps {
  /** Wird beim Klick auf „Zum Katalog“ aufgerufen, um das Panel zu schließen. */
  onNavigate: () => void;
}

/* Component */
export function SuggestionsLimit({ onNavigate }: SuggestionsLimitProps) {
  /* Render */
  return (
    <section className="rounded-xl border border-line bg-paper p-6">
      <h3 className="label-cap">Tageslimit erreicht</h3>
      <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">
        Du hast heute {DAILY_REQUEST_LIMIT} von {DAILY_REQUEST_LIMIT} Vorschlägen genutzt. Morgen
        geht’s weiter – bis dahin hilft der Katalog mit Filtern.
      </p>
      <Link href="/destinations" onClick={onNavigate} className="btn-ghost mt-4 inline-block">
        Zum Katalog
      </Link>
    </section>
  );
}
