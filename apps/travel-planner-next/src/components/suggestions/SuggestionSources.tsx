/**
 * SuggestionSources – „Quellen der KI“ unter den neuen Zielen.
 *
 * @remarks
 * Erscheint nur, wenn der Provider Quellen liefert (Websuche). Sie gelten für die
 * ganze Recherche: Welche Angabe woher stammt, meldet das Modell nicht zuverlässig.
 *
 * @workshop next
 * @exercise next/23 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen
 */

/* Imports */
import type { SuggestSource } from '@/schemas/suggestion.schema';

/* Props */
export interface SuggestionSourcesProps {
  /** Gefundene Webseiten, vom Schema auf http(s) geprüft. */
  sources: SuggestSource[];
}

/* Component */
export function SuggestionSources({ sources }: SuggestionSourcesProps) {
  /* Render */
  if (sources.length === 0) return null;

  return (
    <section aria-label="Quellen der KI" className="rounded-xl border border-line bg-paper p-4">
      <h3 className="label-cap">Quellen der KI</h3>
      <ul className="mt-2 flex flex-col gap-1">
        {sources.map(({ title, url }) => (
          <li key={url} className="truncate">
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="focus-ring rounded text-[13.5px] text-coral underline underline-offset-2 hover:text-coral-deep"
            >
              {title}
              <span className="sr-only"> (öffnet in neuem Tab)</span>
            </a>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-[12.5px] text-ink-mute">
        Gelten für die gesamte Recherche, nicht für einzelne Angaben.
      </p>
    </section>
  );
}
