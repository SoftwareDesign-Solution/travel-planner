/**
 * Zustände und Übergänge des Seitenpanels „KI-Vorschläge“.
 *
 * @remarks
 * Ein Zustand als Discriminated Union: Unmögliche Kombinationen wie „lädt und hat
 * einen Fehler“ gibt es nicht, und TypeScript kennt in jeder Ansicht genau die
 * Daten, die dort vorhanden sind. Alle Übergänge aus `docs/mockup/ki-5-ablauf.png`
 * stehen hier an einer Stelle; Netzwerk und `localStorage` gehören in das Composable
 * `useSuggestions`.
 *
 * Kopie von `hooks/suggestions-reducer.ts` aus travel-planner-next: Eine reine Funktion
 * braucht kein React. Vue hat kein `useReducer`, das Composable wendet sie selbst an.
 *
 * @workshop nuxt
 * @exercise nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen
 */

/* Imports */
import type {
  SuggestDiagnostics,
  SuggestEvent,
  SuggestInfo,
  SuggestMode,
  SuggestProvider,
  SuggestResponse,
} from '#shared/schemas/suggestion.schema';

import { PROVIDER_MODES } from '#shared/schemas/suggestion.schema';

/* Interfaces / Types */

/** Antwort, soweit sie schon angekommen ist. */
export type PartialSuggestResponse = SuggestDiagnostics &
  Pick<SuggestResponse, 'existing' | 'suggestions'>;

export type SuggestState =
  | { status: 'start' }
  | { status: 'loading'; partial: PartialSuggestResponse }
  | { status: 'results'; data: SuggestResponse }
  | { status: 'error'; message: string; debug?: SuggestDiagnostics }
  | { status: 'limit' };

export type SuggestAction =
  /** Limit nach dem Öffnen oder nach einem Wechsel des Providers bekannt. */
  | { type: 'limitChecked'; isReached: boolean }
  /** Anfrage gestartet („Vorschläge holen“, „Neue Vorschläge“, „Erneut versuchen“). */
  | { type: 'submitted' }
  /** Ereignis aus dem Stream. */
  | { type: 'received'; event: SuggestEvent }
  /** Anfrage gescheitert, bevor oder während Ereignisse kamen. */
  | { type: 'failed'; message: string; debug?: SuggestDiagnostics }
  /** Server meldet das erreichte Tageslimit (429). */
  | { type: 'limitReached' }
  /** Zurück zum Start: „Abbrechen“ oder „Anpassen“. */
  | { type: 'reset' };

/** Auswahl aus Panel und Entwickleransicht; fehlende Werte ergänzt der Standard. */
export interface SuggestSelection {
  provider?: SuggestProvider;
  mode?: SuggestMode;
}

/* Constants */
export const INITIAL_SUGGEST_STATE: SuggestState = { status: 'start' };

/* Functions */

/** Ereignis aus dem Stream in den Ladezustand übernehmen. */
function receive(partial: PartialSuggestResponse, event: SuggestEvent): SuggestState {
  switch (event.type) {
    case 'diagnostics':
      return { status: 'loading', partial: { ...partial, ...event.diagnostics } };
    case 'existing':
      return {
        status: 'loading',
        partial: { ...partial, existing: [...partial.existing, event.hit] },
      };
    case 'suggestion':
      return {
        status: 'loading',
        partial: { ...partial, suggestions: [...partial.suggestions, event.suggestion] },
      };
    case 'done':
      return { status: 'results', data: event.response };
    case 'error':
      return { status: 'error', message: event.message, debug: event.diagnostics };
  }
}

/**
 * Berechnet den nächsten Zustand.
 *
 * @param state - Aktueller Zustand
 * @param action - Was passiert ist
 * @returns Neuer Zustand; derselbe, wenn die Aktion gerade nicht passt
 */
export function suggestionsReducer(state: SuggestState, action: SuggestAction): SuggestState {
  switch (action.type) {
    case 'limitChecked':
      // Vorhandene Ergebnisse und laufende Anfragen bleiben sichtbar
      if (state.status === 'start' && action.isReached) return { status: 'limit' };
      if (state.status === 'limit' && !action.isReached) return { status: 'start' };
      return state;
    case 'submitted':
      return { status: 'loading', partial: { existing: [], suggestions: [] } };
    case 'received':
      // Nachzügler einer abgebrochenen Anfrage ignorieren
      return state.status === 'loading' ? receive(state.partial, action.event) : state;
    case 'failed':
      return { status: 'error', message: action.message, debug: action.debug };
    case 'limitReached':
      return { status: 'limit' };
    case 'reset':
      return { status: 'start' };
  }
}

/**
 * Bestimmt, was mit der aktuellen Auswahl wirklich angefragt wird.
 *
 * @remarks
 * Eine gemerkte Auswahl kann inzwischen unmöglich sein, z. B. `llm` ohne
 * API-Schlüssel oder „Hybrid“ beim Provider `rules`. Dann gilt der Standard.
 *
 * @param info - Angaben des Servers zu den verfügbaren Providern
 * @param selection - Gemerkte Auswahl
 * @returns Provider und Datenquelle für die nächste Anfrage
 */
export function resolveClientSelection(
  info: Pick<SuggestInfo, 'availableProviders' | 'defaultProvider'>,
  selection: SuggestSelection,
): Required<SuggestSelection> {
  const provider =
    selection.provider && info.availableProviders.includes(selection.provider)
      ? selection.provider
      : info.defaultProvider;
  const modes = PROVIDER_MODES[provider];
  const mode = selection.mode && modes.includes(selection.mode) ? selection.mode : modes[0];
  return { provider, mode };
}
