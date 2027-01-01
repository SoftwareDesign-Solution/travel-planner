/**
 * SuggestionsResults – Ergebnisansicht, gruppiert nach Katalog und neuen Zielen.
 *
 * @remarks
 * Oben steht, was berücksichtigt wurde. Zeitraum und Typen stammen aus dem Moment der
 * Anfrage (`snapshot`) und ändern sich nicht mit, wenn man danach die Wishlist
 * bearbeitet. Gruppen ohne Treffer entfallen.
 *
 * @workshop next
 * @exercise next/23 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen
 */

/* Imports */
import type { ReactNode } from 'react';

import type { RequestSnapshot } from '@/hooks/useSuggestions';
import type { SuggestResponse } from '@/schemas/suggestion.schema';

import { formatDuration } from '@/utils/format-duration';
import { getSuggestionKey, type SuggestionItem } from '@/utils/suggestion-item';
import { countPeriodDays, formatTravelPeriod } from '@/utils/travel-period';

import { EmptyState } from '../ui/EmptyState';
import { SuggestionCard } from './SuggestionCard';
import { SuggestionSources } from './SuggestionSources';
import { MODE_LABELS } from './SuggestModeField';

/* Props */
export interface SuggestionsResultsProps {
  /** Vollständige Antwort. */
  data: SuggestResponse;
  /** Zeitraum und Typen zum Zeitpunkt der Anfrage. */
  snapshot: RequestSnapshot | null;
  /** „Anpassen“: zurück zum Start, die Eingaben bleiben. */
  onAdjust: () => void;
  /** Ausgeblendete Vorschläge erkennen. */
  isHidden: (item: SuggestionItem) => boolean;
  /** Aktionszeile je Karte. */
  renderActions: (item: SuggestionItem) => ReactNode;
}

/** Überschrift einer Gruppe mit Anzahl und Herkunft. */
function GroupHeading({ title, info }: { title: string; info: string }): ReactNode {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <h3 className="label-cap">{title}</h3>
      <p className="font-mono text-[12px] text-ink-mute">{info}</p>
    </div>
  );
}

/* Component */
export function SuggestionsResults({
  data,
  snapshot,
  onAdjust,
  isHidden,
  renderActions,
}: SuggestionsResultsProps) {
  /* Derived Values */
  const { mode, sources } = data;
  const existing = data.existing.filter((hit) => !isHidden(hit));
  const suggestions = data.suggestions.filter((suggestion) => !isHidden(suggestion));
  const isEmpty = existing.length === 0 && suggestions.length === 0;
  const hadResults = data.existing.length > 0 || data.suggestions.length > 0;

  /** Karte mit den Aktionen des Panels. */
  const renderCard = (item: SuggestionItem) => (
    <SuggestionCard key={getSuggestionKey(item)} item={item} actions={renderActions(item)} />
  );

  /* Render */
  return (
    <div className="flex flex-col gap-6">
      <section aria-label="Berücksichtigt" className="rounded-xl border border-line bg-paper p-4">
        <div className="flex items-center justify-between gap-4">
          <h3 className="label-cap">Berücksichtigt</h3>
          <button
            type="button"
            onClick={onAdjust}
            className="focus-ring cursor-pointer rounded text-[13px] font-medium text-coral hover:text-coral-deep hover:underline"
          >
            Anpassen
          </button>
        </div>
        <ul className="mt-2.5 flex flex-wrap items-center gap-1.5">
          <li className="rounded-full bg-ink px-2.5 py-1 font-mono text-[11.5px] text-white">
            Quelle: {MODE_LABELS[mode]}
          </li>
          {snapshot?.period && (
            <li className="rounded-full border border-line bg-white px-2.5 py-1 font-mono text-[11.5px] text-ink-soft">
              {formatTravelPeriod(snapshot.period)} ·{' '}
              {formatDuration(countPeriodDays(snapshot.period))}
            </li>
          )}
          {snapshot?.topTags.map((tag) => (
            <li key={tag} className="tag">
              {tag}
            </li>
          ))}
        </ul>
      </section>

      {isEmpty && (
        <EmptyState
          title={hadResults ? 'Alle Vorschläge ausgeblendet' : 'Keine weiteren Ziele gefunden'}
          description={
            hadResults
              ? 'Über „Neue Vorschläge“ bekommst du andere Ziele.'
              : 'Passe Datenquelle oder Wunsch an, um andere Vorschläge zu bekommen.'
          }
        />
      )}

      {existing.length > 0 && (
        <section aria-label="Aus dem Katalog" className="flex flex-col gap-3">
          <GroupHeading title="Aus dem Katalog" info={`${existing.length} Treffer · Datenbank`} />
          {existing.map(renderCard)}
        </section>
      )}

      {suggestions.length > 0 && (
        <section aria-label="Neue Ziele" className="flex flex-col gap-3">
          <GroupHeading
            title="Neue Ziele"
            info={`${suggestions.length === 1 ? '1 Vorschlag' : `${suggestions.length} Vorschläge`} · extern`}
          />
          {suggestions.map(renderCard)}
        </section>
      )}

      {/* Ohne neue Ziele gehören die Quellen zu nichts */}
      {suggestions.length > 0 && <SuggestionSources sources={sources} />}
    </div>
  );
}
