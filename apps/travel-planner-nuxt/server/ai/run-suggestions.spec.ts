/**
 * Tests für den Ablauf einer Anfrage mit einem nachgebauten Provider.
 *
 * @workshop nuxt
 * @exercise nuxt/25.1 Suchkomponente automatisiert testen\Suchfunktion testen
 */

/* Imports */
import { afterEach, vi } from 'vitest';

import type { Assessment, NewSuggestion, SuggestEvent } from '#shared/schemas/suggestion.schema';

import type { ProviderEvent, SuggestContext, SuggestionProvider } from './providers/types';

import { PROVIDER_FAILED_MESSAGE, runSuggestions } from './run-suggestions';

/* Constants */
const ASSESSMENT: Assessment = { fit: 'gut', matches: [], warnings: [], reason: 'Passt.' };

const CONTEXT = {
  mode: 'hybrid',
  // Die Prüfung braucht nur ID, Titel und Land
  catalog: [
    { id: 1, title: 'Lissabon', country: 'Portugal' },
    { id: 2, title: 'Kyoto', country: 'Japan' },
  ],
  wishlist: [{ title: 'Kyoto', country: 'Japan', destinationId: 2 }],
  topTags: [],
  period: null,
} as unknown as SuggestContext;

const DIAGNOSTICS: ProviderEvent = {
  type: 'diagnostics',
  diagnostics: { evidence: 'mock', debug: { kind: 'mock' } },
};

/* Functions */

/** Provider, der die angegebenen Ergebnisse liefert und danach ggf. scheitert. */
function createProvider(events: ProviderEvent[], error?: Error): SuggestionProvider {
  return {
    name: 'mock',
    isAvailable: () => true,
    async *suggest() {
      yield* events;
      if (error) throw error;
    },
  };
}

/** Führt eine Anfrage aus und sammelt alle Ereignisse. */
async function collect(provider: SuggestionProvider, signal = new AbortController().signal) {
  const events: SuggestEvent[] = [];
  for await (const event of runSuggestions(provider, CONTEXT, { remainingToday: 5, signal })) {
    events.push(event);
  }
  return events;
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('runSuggestions', () => {
  it('liefert nur geprüfte Treffer und zum Schluss die ganze Antwort', async () => {
    const events = await collect(
      createProvider([
        DIAGNOSTICS,
        { type: 'existing', destinationId: 999, assessment: ASSESSMENT },
        { type: 'existing', destinationId: 2, assessment: ASSESSMENT },
        { type: 'existing', destinationId: 1, assessment: ASSESSMENT },
      ]),
    );

    expect(events.map((event) => event.type)).toEqual([
      'diagnostics',
      'diagnostics',
      'existing',
      'done',
    ]);
    const last = events[3];
    if (last?.type !== 'done') throw new Error('Antwort fehlt');
    expect(last.response.existing.map((hit) => hit.destination.title)).toEqual(['Lissabon']);
    expect(last.response).toMatchObject({ provider: 'mock', evidence: 'mock', remainingToday: 5 });
  });

  it('lässt die Wishlist bei fester Testantwort außer Acht', async () => {
    const provider = createProvider([
      DIAGNOSTICS,
      { type: 'existing', destinationId: 2, assessment: ASSESSMENT },
    ]);
    const events = await collect({ ...provider, ignoresWishlist: true });
    expect(events.map((event) => event.type)).toContain('existing');
  });

  it('meldet Fehler mit Diagnosedaten, aber ohne die Ursache zu verraten', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const events = await collect(
      createProvider([DIAGNOSTICS], new Error('Schlüssel abc ungültig')),
    );

    expect(events.at(-1)).toMatchObject({
      type: 'error',
      message: PROVIDER_FAILED_MESSAGE,
      diagnostics: { provider: 'mock', mode: 'hybrid', evidence: 'mock' },
    });
    expect(JSON.stringify(events)).not.toContain('abc');
    expect(log).toHaveBeenCalledOnce();
  });

  it('endet nach dem Abbrechen ohne Fehlermeldung', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const controller = new AbortController();
    controller.abort();
    const events = await collect(
      createProvider([DIAGNOSTICS], new Error('AbortError')),
      controller.signal,
    );

    expect(events.map((event) => event.type)).toEqual(['diagnostics']);
    expect(log).not.toHaveBeenCalled();
  });
});

describe('Fotos für neue Ziele', () => {
  const IMAGE_URL = 'https://upload.wikimedia.org/wikipedia/commons/a/ab/Porto.jpg';
  const PORTO: NewSuggestion = {
    ...ASSESSMENT,
    title: 'Porto',
    country: 'Portugal',
    description: 'Altstadt am Douro.',
    season: null,
    tags: [],
    price: null,
    duration: null,
    durationMax: null,
    imageUrl: null,
    slug: null,
    details: {
      flightTime: null,
      language: null,
      monthlyRatings: null,
      priceDescription: null,
      costs: [],
      coordinates: null,
      highlights: [],
    },
  };

  it('sucht nur für geprüfte neue Ziele, mit Namen, Lage und Suchbegriffen', async () => {
    const findImage = vi.fn(async () => IMAGE_URL);
    const near = { latitude: 41.15, longitude: -8.61 };
    const highlights = [{ title: 'Torre dos Clérigos', description: 'Turm.' }];
    const porto = { ...PORTO, details: { ...PORTO.details, coordinates: near, highlights } };
    const provider = createProvider([
      DIAGNOSTICS,
      // Kyoto ist gemerkt, Lissabon steht im Katalog: beide brauchen keine Suche
      { type: 'suggestion', suggestion: { ...PORTO, title: 'Kyoto', country: 'Japan' } },
      { type: 'suggestion', suggestion: { ...PORTO, title: 'Lissabon' } },
      { type: 'suggestion', suggestion: porto, imageQuery: 'Porto Ribeira' },
    ]);

    const events: SuggestEvent[] = [];
    const { signal } = new AbortController();
    const options = { remainingToday: 5, signal, findImage };
    for await (const event of runSuggestions(provider, CONTEXT, options)) events.push(event);

    expect(findImage.mock.calls).toEqual([
      [
        {
          places: ['Porto', 'Torre dos Clérigos'],
          near,
          queries: ['Porto Ribeira', 'Porto Portugal'],
        },
        signal,
      ],
    ]);
    expect(events).toContainEqual({
      type: 'suggestion',
      suggestion: { ...porto, imageUrl: IMAGE_URL },
    });
  });
});
