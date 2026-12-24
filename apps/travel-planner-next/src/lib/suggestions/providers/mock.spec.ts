/**
 * Tests für die feste Testantwort.
 */

/* Imports */
import { afterEach, vi } from 'vitest';

import { assessmentSchema, newSuggestionSchema } from '@/schemas/suggestion.schema';

import type { ProviderEvent, SuggestContext } from '../provider';

import { mockProvider } from './mock';

/* Constants */
const CONTEXT: SuggestContext = {
  mode: 'hybrid',
  catalog: [],
  wishlist: [],
  topTags: [],
  period: null,
};

/* Functions */

/** Sammelt alle Ergebnisse des Providers. */
async function collect(signal = new AbortController().signal): Promise<ProviderEvent[]> {
  const events: ProviderEvent[] = [];
  for await (const event of mockProvider.suggest(CONTEXT, signal)) events.push(event);
  return events;
}

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('mockProvider', () => {
  it('liefert Lissabon, Amalfiküste und Porto', async () => {
    const events = await collect();
    expect(events.flatMap((e) => (e.type === 'existing' ? e.destinationId : []))).toEqual([1, 2]);
    expect(events.flatMap((e) => (e.type === 'suggestion' ? e.suggestion.title : []))).toEqual([
      'Porto',
    ]);
  });

  it('entspricht den Schemas der Antwort', async () => {
    for (const event of await collect()) {
      if (event.type === 'existing') assessmentSchema.parse(event.assessment);
      if (event.type === 'suggestion') newSuggestionSchema.parse(event.suggestion);
    }
  });

  it('lässt sich während der Pause abbrechen', async () => {
    vi.stubEnv('AI_MOCK_DELAY_MS', '60000');
    const controller = new AbortController();
    const result = collect(controller.signal);
    controller.abort();
    await expect(result).rejects.toThrow();
  });
});
