/**
 * Tests für die Übergänge des Seitenpanels.
 *
 * @workshop nuxt
 * @exercise nuxt/25.1 Suchkomponente automatisiert testen\Suchfunktion testen
 */

/* Imports */
import type { ExistingHit, SuggestResponse } from '#shared/schemas/suggestion.schema';

import {
  resolveClientSelection,
  type SuggestAction,
  suggestionsReducer,
  type SuggestState,
} from './suggestions-reducer';

/* Constants */
const HIT = { fit: 'gut', destination: { id: 1 } } as unknown as ExistingHit;
const RESPONSE = { provider: 'mock', existing: [HIT] } as unknown as SuggestResponse;
const RESULTS: SuggestState = { status: 'results', data: RESPONSE };

/* Functions */

/** Wendet mehrere Aktionen nacheinander an. */
function reduce(state: SuggestState, ...actions: SuggestAction[]): SuggestState {
  return actions.reduce(suggestionsReducer, state);
}

describe('suggestionsReducer', () => {
  it('sammelt Treffer beim Laden und zeigt am Ende die Ergebnisse', () => {
    const loading = reduce(
      { status: 'start' },
      { type: 'submitted' },
      { type: 'received', event: { type: 'diagnostics', diagnostics: { provider: 'mock' } } },
      { type: 'received', event: { type: 'existing', hit: HIT } },
    );
    expect(loading).toEqual({
      status: 'loading',
      partial: { provider: 'mock', existing: [HIT], suggestions: [] },
    });

    const event = { type: 'done', response: RESPONSE } as const;
    expect(reduce(loading, { type: 'received', event })).toEqual(RESULTS);
  });

  it('verwirft Teilergebnisse beim Abbrechen und ignoriert Nachzügler', () => {
    const state = reduce(
      { status: 'start' },
      { type: 'submitted' },
      { type: 'received', event: { type: 'existing', hit: HIT } },
      { type: 'reset' },
      { type: 'received', event: { type: 'existing', hit: HIT } },
    );
    expect(state).toEqual({ status: 'start' });
  });

  it('beginnt bei „Erneut versuchen“ und „Neue Vorschläge“ von vorn', () => {
    const loading = { status: 'loading', partial: { existing: [], suggestions: [] } };
    expect(reduce({ status: 'error', message: 'x' }, { type: 'submitted' })).toEqual(loading);
    expect(reduce(RESULTS, { type: 'submitted' })).toEqual(loading);
  });

  it('behält die Diagnosedaten bei einem Fehler im Stream', () => {
    const event = { type: 'error', message: 'x', diagnostics: { provider: 'llm' } } as const;
    expect(reduce({ status: 'start' }, { type: 'submitted' }, { type: 'received', event })).toEqual(
      { status: 'error', message: 'x', debug: { provider: 'llm' } },
    );
  });

  it('zeigt das Tageslimit direkt beim Öffnen, aber nicht statt vorhandener Ergebnisse', () => {
    const reached: SuggestAction = { type: 'limitChecked', isReached: true };
    const free: SuggestAction = { type: 'limitChecked', isReached: false };
    expect(reduce({ status: 'start' }, reached)).toEqual({ status: 'limit' });
    expect(reduce({ status: 'start' }, reached, free)).toEqual({ status: 'start' });
    expect(reduce(RESULTS, reached)).toBe(RESULTS);
  });
});

describe('resolveClientSelection', () => {
  const info = { availableProviders: ['mock', 'rules'], defaultProvider: 'rules' } as const;

  it('nimmt eine mögliche Auswahl an', () => {
    const selection = { provider: 'mock', mode: 'external' } as const;
    expect(
      resolveClientSelection({ ...info, availableProviders: ['mock', 'rules'] }, selection),
    ).toEqual(selection);
  });

  it('ersetzt nicht verfügbare Werte durch den Standard', () => {
    const available = { ...info, availableProviders: [...info.availableProviders] };
    expect(resolveClientSelection(available, {})).toEqual({ provider: 'rules', mode: 'database' });
    expect(resolveClientSelection(available, { provider: 'llm', mode: 'hybrid' })).toEqual({
      provider: 'rules',
      mode: 'database',
    });
  });
});
