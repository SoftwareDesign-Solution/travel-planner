/**
 * SuggestionsLoading – Ladeansicht: fertige Vorschläge und Platzhalter für den Rest.
 *
 * @remarks
 * Jeder Treffer erscheint, sobald er gestreamt ist. Wie viele es am Ende werden, steht
 * vorher nicht fest (bis zu drei je Gruppe), deshalb zählt die Statuszeile nur mit.
 *
 * @workshop next
 * @exercise next/23 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen
 */

/* Imports */
import type { PartialSuggestResponse } from '@/hooks/suggestions-reducer';

import { MAX_HITS } from '@/schemas/suggestion.schema';
import { getSuggestionKey } from '@/utils/suggestion-item';

import { SuggestionCard } from './SuggestionCard';

/* Props */
export interface SuggestionsLoadingProps {
  /** Antwort, soweit sie schon da ist. */
  partial: PartialSuggestResponse;
}

/* Component */
export function SuggestionsLoading({ partial }: SuggestionsLoadingProps) {
  /* Derived Values */
  const { existing, suggestions } = partial;
  const count = existing.length + suggestions.length;

  /* Render */
  return (
    <div className="flex flex-col gap-4">
      <p role="status" className="flex items-center gap-2.5 font-mono text-[13px] text-teal-ink">
        <span
          aria-hidden="true"
          className="size-2 rounded-full bg-teal motion-safe:animate-pulse"
        />
        Suche passende Ziele …{count > 0 && ` ${count} gefunden`}
      </p>

      {[...existing, ...suggestions].map((item) => (
        <SuggestionCard key={getSuggestionKey(item)} item={item} />
      ))}

      {Array.from({ length: Math.max(0, MAX_HITS - count) }, (_, index) => (
        <div
          key={index}
          aria-hidden="true"
          className="flex gap-4 rounded-xl border border-line bg-white p-4 motion-safe:animate-pulse"
        >
          <div className="slot aspect-[4/3] w-24 shrink-0 rounded-lg" />
          <div className="flex flex-1 flex-col gap-2">
            <div className="h-5 w-2/3 rounded bg-shell" />
            <div className="h-3.5 w-1/2 rounded bg-shell" />
            <div className="h-3.5 w-full rounded bg-shell" />
          </div>
        </div>
      ))}
    </div>
  );
}
