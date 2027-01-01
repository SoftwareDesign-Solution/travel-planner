/**
 * SuggestModeField – Auswahl der Datenquelle für die KI-Vorschläge.
 *
 * @remarks
 * Echte Radiobuttons in Karten: Pfeiltasten und Screenreader funktionieren ohne
 * eigenen Code. Was der Provider nicht kann, ist gesperrt – `rules` kennt nur den
 * Katalog.
 *
 * @workshop next
 * @exercise next/23 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen
 */

/* Imports */
import type { SuggestSelection } from '@/hooks/suggestions-reducer';
import type { SuggestMode } from '@/schemas/suggestion.schema';

import { PROVIDER_MODES, SUGGEST_MODES } from '@/schemas/suggestion.schema';

/* Constants */

/** Beschriftung je Datenquelle, auch für die Ergebnisansicht. */
export const MODE_LABELS: Record<SuggestMode, string> = {
  database: 'Datenbank',
  external: 'Extern',
  hybrid: 'Hybrid',
};

const MODE_DESCRIPTIONS: Record<SuggestMode, string> = {
  database: 'Nur Ziele aus dem Katalog. Funktioniert auch ohne KI.',
  external: 'Nur neue Ziele von der KI. Angaben sind Schätzungen.',
  hybrid: 'Katalog und neue Ziele, getrennt gruppiert.',
};

/* Props */
export interface SuggestModeFieldProps {
  /** Aktuelle Auswahl; `null`, solange die Angaben des Servers laden. */
  selection: Required<SuggestSelection> | null;
  /** Wird mit der neuen Datenquelle aufgerufen. */
  onChange: (mode: SuggestMode) => void;
}

/* Component */
export function SuggestModeField({ selection, onChange }: SuggestModeFieldProps) {
  /* Derived Values */
  const availableModes = selection ? PROVIDER_MODES[selection.provider] : [];

  /* Render */
  return (
    <fieldset>
      <legend className="label-cap mb-2">Datenquelle</legend>
      <div className="flex flex-col gap-2">
        {SUGGEST_MODES.map((mode) => {
          const isAvailable = availableModes.includes(mode);
          return (
            <label
              key={mode}
              className="flex cursor-pointer gap-3 rounded-xl border border-line bg-white px-4 py-3 has-checked:border-teal has-checked:bg-teal-soft has-checked:ring-1 has-checked:ring-teal has-disabled:cursor-default has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-teal"
            >
              <input
                type="radio"
                name="suggest-mode"
                value={mode}
                checked={selection?.mode === mode}
                onChange={() => onChange(mode)}
                disabled={!isAvailable}
                className="mt-1 size-3.5 shrink-0 accent-teal outline-none"
              />
              <span className={selection && !isAvailable ? 'opacity-55' : ''}>
                <span className="flex items-center gap-2 text-[15px] font-semibold">
                  {MODE_LABELS[mode]}
                  {mode === availableModes[0] && (
                    <span className="rounded bg-teal px-1.5 py-0.5 font-mono text-[10.5px] font-normal text-white">
                      Standard
                    </span>
                  )}
                  {selection && !isAvailable && (
                    <span className="rounded bg-shell px-1.5 py-0.5 font-mono text-[10.5px] font-normal text-ink-soft">
                      Braucht KI
                    </span>
                  )}
                </span>
                <span className="mt-0.5 block text-[13.5px] text-ink-soft">
                  {MODE_DESCRIPTIONS[mode]}
                </span>
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
