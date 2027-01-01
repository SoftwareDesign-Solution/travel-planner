/**
 * SuggestDevOverview – Tab „Übersicht“ der Entwickleransicht.
 *
 * @remarks
 * Umschalter für die nächste Anfrage, Kennzahlen der letzten, die Begründung je
 * Treffer und die Lücken in neuen Zielen. Feldnamen stehen absichtlich so da wie im
 * Schema, damit man sie im Code wiederfindet.
 *
 * @workshop next
 * @exercise next/23 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen
 */

/* Imports */
import type { SuggestSelection } from '@/hooks/suggestions-reducer';
import type {
  SuggestInfo,
  SuggestMode,
  SuggestProvider,
  SuggestResponse,
} from '@/schemas/suggestion.schema';

import { PROVIDER_MODES, SUGGEST_MODES, SUGGEST_PROVIDERS } from '@/schemas/suggestion.schema';
import { getMissingFields } from '@/utils/suggestion-item';

import { SegmentedField } from '../ui/SegmentedField';

/* Props */
export interface SuggestDevOverviewProps {
  /** Letzte Antwort, soweit bekannt; `null` vor der ersten Anfrage. */
  data: Partial<SuggestResponse> | null;
  info: SuggestInfo | null;
  /** Auswahl für die nächste Anfrage. */
  selection: Required<SuggestSelection> | null;
  onModeChange: (mode: SuggestMode) => void;
  onProviderChange: (provider: SuggestProvider) => void;
}

/* Functions */

/** Verbrauch je Schritt, z. B. „Katalogsuche: 2910 → 412“. */
function formatUsage(usage: SuggestResponse['usage'] = []): string {
  if (usage.length === 0) return '–';
  return usage
    .map(
      ({ label, inputTokens, outputTokens }) =>
        `${label}: ${inputTokens ?? '?'} → ${outputTokens ?? '?'}`,
    )
    .join(', ');
}

/* Component */
export function SuggestDevOverview({
  data,
  info,
  selection,
  onModeChange,
  onProviderChange,
}: SuggestDevOverviewProps) {
  /* Derived Values */
  const existing = data?.existing ?? [];
  const suggestions = data?.suggestions ?? [];
  const reasons = [
    ...existing.map(({ destination, reason }) => ({
      name: `#${destination.id} ${destination.slug}`,
      reason,
    })),
    ...suggestions.map(({ title, reason }) => ({ name: `new: ${title}`, reason })),
  ];
  const metrics = data && {
    provider: data.provider,
    model: data.model,
    mode: data.mode,
    durationMs: data.durationMs,
    evidence: data.evidence,
    research: data.research && `${data.research.length} Zeichen`,
    existing: existing.length,
    suggestions: suggestions.length,
    sources: data.sources?.length,
  };

  /* Render */
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <SegmentedField
          label="Datenquelle"
          options={SUGGEST_MODES}
          value={selection?.mode}
          isAvailable={(mode) =>
            selection !== null && PROVIDER_MODES[selection.provider].includes(mode)
          }
          onChange={onModeChange}
        />
        <SegmentedField
          label="Provider"
          options={SUGGEST_PROVIDERS}
          value={selection?.provider}
          isAvailable={(provider) => info?.availableProviders.includes(provider) ?? false}
          onChange={onProviderChange}
        />
        <p className="text-paper/60">
          Gilt ab der nächsten Anfrage.
          {selection?.provider === 'rules' && ' „rules“ berücksichtigt den Wunsch nicht.'}
        </p>
      </div>

      {metrics && (
        <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 sm:grid-cols-3">
          {Object.entries(metrics).map(([name, value]) => (
            <div key={name} className="min-w-0">
              <dt className="text-paper/60">{name}</dt>
              <dd className="break-words">
                {/* `undefined`: noch nicht angekommen; `null`: vom Provider so geliefert */}
                {value ?? <span className="text-paper/55">{value === null ? 'null' : '…'}</span>}
              </dd>
            </div>
          ))}
          <div className="col-span-full">
            <dt className="text-paper/60">usage (Eingabe → Ausgabe in Tokens)</dt>
            <dd>{formatUsage(data.usage)}</dd>
          </div>
        </dl>
      )}

      {reasons.length > 0 && (
        <div>
          <h4 className="text-paper/60">reason je Treffer</h4>
          <ul className="mt-1.5 flex flex-col gap-1">
            {reasons.map(({ name, reason }) => (
              <li key={name} className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-3">
                <span className="truncate">{name}</span>
                <span className="truncate text-paper/75" title={reason}>
                  {reason}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {suggestions.length > 0 && (
        <div className="rounded-lg border border-paper/25 p-3">
          <h4 className="text-paper/60">Lücken in neuen Zielen</h4>
          <ul className="mt-1 flex flex-col gap-1">
            {suggestions.map((suggestion) => (
              <li key={`${suggestion.title}-${suggestion.country}`}>
                {suggestion.title}: {getMissingFields(suggestion).join(', ') || 'keine'}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
