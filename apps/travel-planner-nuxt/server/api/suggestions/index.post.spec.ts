/**
 * Tests für Statuscodes, Tageslimit und Streaming von POST /api/suggestions.
 *
 * @remarks
 * Sitzung und Datenbank sind ersetzt, der Provider `llm` ist nachgebaut – es gibt
 * keine echten Modellaufrufe. `mock` und `rules` laufen über ihre echte Auswahl.
 *
 * @workshop nuxt
 * @exercise nuxt/25.1 Suchkomponente automatisiert testen\Suchfunktion testen
 */

/* Imports */
import type { NewSuggestion } from '#shared/schemas/suggestion.schema';

import { suggestErrorSchema } from '#shared/schemas/suggestion.schema';
import { readEvents } from '#shared/utils/ndjson';

import type { ProviderEvent } from '../../ai/providers/types';

import * as providers from '../../ai/providers';
import {
  completeRequest,
  getRemainingRequests,
  releaseRequest,
  reserveRequest,
} from '../../services/suggestion-request.service';
import { type FakeEvent, fakeEvent, signOut, TEST_USER } from '../../test/nitro-stubs';
import handler from './index.post';

/* Mocks */
vi.mock('../../services/suggestion-request.service', () => ({
  completeRequest: vi.fn(),
  getRemainingRequests: vi.fn(),
  releaseRequest: vi.fn(),
  reserveRequest: vi.fn(),
}));
vi.mock('../../services/suggestion.service', () => ({
  getSuggestData: vi.fn(async () => ({ catalog: [], wishlist: [], topTags: [], period: null })),
}));

// Keine echte Bildsuche
vi.mock('../../services/wikimedia.service', () => ({ findDestinationImage: async () => null }));

/* Constants */
const DIAGNOSTICS: ProviderEvent = {
  type: 'diagnostics',
  diagnostics: { evidence: 'llm', debug: { kind: 'mock' } },
};

const PORTO: NewSuggestion = {
  title: 'Porto',
  country: 'Portugal',
  description: 'Historische Altstadt am Douro.',
  season: null,
  tags: [],
  price: null,
  duration: null,
  durationMax: null,
  imageUrl: null,
  slug: null,
  fit: 'gut',
  matches: [],
  warnings: [],
  reason: 'Passt.',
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

/* Functions */

/** Schickt eine Anfrage an die Route; das Event zeigt danach Statuscode und Header. */
async function post(body: unknown): Promise<{ event: FakeEvent; response: unknown }> {
  const event = fakeEvent({ body });
  return { event, response: await handler(event as never) };
}

/** Ersetzt die Auswahl durch einen nachgebauten Provider `llm`. */
function useLlm(suggest: (signal: AbortSignal) => AsyncIterable<ProviderEvent>) {
  vi.spyOn(providers, 'resolveSelection').mockReturnValue({
    provider: {
      name: 'llm',
      isAvailable: () => true,
      suggest: (_context, signal) => suggest(signal),
    },
    mode: 'hybrid',
  });
}

/** Liest alle Ereignisse des Streams, wie später der Browser. */
async function readAll(response: unknown) {
  const events = [];
  for await (const event of readEvents(response as ReadableStream<Uint8Array<ArrayBuffer>>)) {
    events.push(event);
  }
  return events;
}

beforeEach(() => {
  vi.stubGlobal('useRuntimeConfig', () => ({ ai: {} }));
  vi.mocked(getRemainingRequests).mockResolvedValue(5);
  vi.mocked(reserveRequest).mockResolvedValue({ id: 42, remainingToday: 3 });
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('POST /api/suggestions', () => {
  it('verlangt eine Anmeldung (401)', async () => {
    signOut();
    const { event, response } = await post({});
    expect(event.status).toBe(401);
    expect(suggestErrorSchema.parse(response).code).toBe('UNAUTHORIZED');
  });

  it('lehnt ungültige Anfragen ab (400)', async () => {
    const tooLong = await post({ wish: 'x'.repeat(301) });
    expect(tooLong.event.status).toBe(400);
    expect(suggestErrorSchema.parse(tooLong.response).message).toContain('300 Zeichen');

    const noObject = await post('kein JSON');
    expect(noObject.event.status).toBe(400);
    expect(noObject.response).toEqual({
      code: 'INVALID_REQUEST',
      message: 'Die Anfrage ist ungültig.',
    });
  });

  it('lehnt unmögliche Kombinationen ab (400)', async () => {
    const { event, response } = await post({ provider: 'rules', mode: 'external' });
    expect(event.status).toBe(400);
    expect(suggestErrorSchema.parse(response).code).toBe('INVALID_SELECTION');
  });

  it('streamt die Testantwort, ohne das Tageslimit anzurechnen', async () => {
    const { event, response } = await post({ provider: 'mock' });
    expect(event.headers?.['Content-Type']).toContain('application/x-ndjson');

    // Der Katalog ist hier leer, übrig bleibt das neue Ziel
    expect((await readAll(response)).map(({ type }) => type)).toEqual([
      'diagnostics',
      'diagnostics',
      'suggestion',
      'done',
    ]);
    expect(reserveRequest).not.toHaveBeenCalled();
  });

  it('trägt Anfragen an das Sprachmodell ein und ergänzt die Dauer', async () => {
    useLlm(async function* () {
      yield DIAGNOSTICS;
    });
    const events = await readAll((await post({})).response);

    expect(reserveRequest).toHaveBeenCalledWith(TEST_USER.id, { provider: 'llm', mode: 'hybrid' });
    expect(events.at(-1)).toMatchObject({ type: 'done', response: { remainingToday: 3 } });
    expect(completeRequest).toHaveBeenCalledWith(42, expect.any(Number));
    expect(releaseRequest).not.toHaveBeenCalled();
  });

  it('meldet das erreichte Tageslimit, ohne das Modell aufzurufen (429)', async () => {
    vi.mocked(reserveRequest).mockResolvedValue(null);
    const suggest = vi.fn();
    useLlm(suggest);

    const { event, response } = await post({});
    expect(event.status).toBe(429);
    expect(suggestErrorSchema.parse(response)).toMatchObject({
      code: 'LIMIT',
      diagnostics: { provider: 'llm', remainingToday: 0 },
    });
    expect(suggest).not.toHaveBeenCalled();
  });

  it('rechnet nichts an, wenn schon der Start scheitert (502)', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    useLlm(async function* () {
      yield DIAGNOSTICS;
      throw new Error('Anbieter nicht erreichbar');
    });

    const { event, response } = await post({});
    expect(event.status).toBe(502);
    expect(suggestErrorSchema.parse(response)).toMatchObject({
      code: 'PROVIDER_FAILED',
      diagnostics: { evidence: 'llm', remainingToday: 4 },
    });
    expect(releaseRequest).toHaveBeenCalledWith(42);
  });

  it('bricht den Provider ab, wenn der Browser die Verbindung schließt', async () => {
    let providerSignal: AbortSignal | undefined;
    useLlm(async function* (signal) {
      providerSignal = signal;
      yield DIAGNOSTICS;
      yield { type: 'suggestion', suggestion: PORTO };
      await new Promise((resolve) => signal.addEventListener('abort', resolve));
    });

    const { event } = await post({});
    expect(providerSignal?.aborted).toBe(false);
    event.disconnect?.();
    expect(providerSignal?.aborted).toBe(true);
    // Das Modell hat schon gearbeitet: Die Anfrage zählt
    expect(releaseRequest).not.toHaveBeenCalled();
  });
});
