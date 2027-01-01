// @vitest-environment node
/**
 * Tests für Statuscodes, Tageslimit und Streaming des Endpunkts.
 *
 * @remarks
 * Sitzung und Datenbank sind ersetzt, der Provider `llm` ist nachgebaut – es gibt
 * keine echten Modellaufrufe. `mock` und `rules` laufen über ihre echte Auswahl.
 *
 * @workshop next
 * @exercise next/24.1 Suchkomponente automatisiert testen\Suchfunktion testen
 */

/* Imports */
import { afterEach, beforeEach, vi } from 'vitest';

import type { ProviderEvent } from '@/lib/ai/providers/types';
import type { NewSuggestion } from '@/schemas/suggestion.schema';

import * as providers from '@/lib/ai/providers';
import { getCurrentUser } from '@/lib/session';
import { suggestErrorSchema, suggestEventSchema } from '@/schemas/suggestion.schema';
import {
  completeRequest,
  getRemainingRequests,
  releaseRequest,
  reserveRequest,
} from '@/services/suggestion-request.service';

import { GET, POST } from './route';

/* Mocks */
vi.mock('server-only', () => ({}));
vi.mock('@/lib/session', () => ({ getCurrentUser: vi.fn() }));
vi.mock('@/services/suggestion-request.service', () => ({
  completeRequest: vi.fn(),
  getRemainingRequests: vi.fn(),
  releaseRequest: vi.fn(),
  reserveRequest: vi.fn(),
}));
vi.mock('@/services/suggestion.service', () => ({
  getSuggestData: vi.fn(async () => ({ catalog: [], wishlist: [], topTags: [], period: null })),
  getSuggestInfo: vi.fn(async () => ({ defaultProvider: 'rules' })),
}));

/* Constants */
const USER = { id: 7, firstName: 'Erika', lastName: 'Mustermann', email: 'erika@example.com' };

/* Functions */

/** Schickt eine Anfrage an den Handler. */
function post(body: unknown, signal?: AbortSignal) {
  return POST(
    new Request('http://localhost/api/suggestions', {
      method: 'POST',
      body: typeof body === 'string' ? body : JSON.stringify(body),
      signal,
    }),
  );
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

/** Liest alle Zeilen des Streams und prüft sie gegen das Schema. */
async function readEvents(response: Response) {
  const lines = (await response.text()).trim().split('\n');
  return lines.map((line) => suggestEventSchema.parse(JSON.parse(line)));
}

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

beforeEach(() => {
  vi.mocked(getCurrentUser).mockResolvedValue(USER);
  vi.mocked(getRemainingRequests).mockResolvedValue(5);
  vi.mocked(reserveRequest).mockResolvedValue({ id: 42, remainingToday: 3 });
});

afterEach(() => {
  vi.clearAllMocks();
  vi.restoreAllMocks();
});

describe('/api/suggestions', () => {
  it('verlangt eine Anmeldung', async () => {
    vi.mocked(getCurrentUser).mockResolvedValue(null);
    expect((await GET()).status).toBe(401);
    expect((await post({})).status).toBe(401);
  });

  it('lehnt ungültige Anfragen ab', async () => {
    const tooLong = await post({ wish: 'x'.repeat(301) });
    expect(tooLong.status).toBe(400);
    expect(suggestErrorSchema.parse(await tooLong.json()).message).toContain('300 Zeichen');

    const noJson = await post('kein JSON');
    expect(noJson.status).toBe(400);
    expect(await noJson.json()).toEqual({
      code: 'INVALID_REQUEST',
      message: 'Die Anfrage ist ungültig.',
    });
  });

  it('lehnt unmögliche Kombinationen ab', async () => {
    const response = await post({ provider: 'rules', mode: 'external' });
    expect(response.status).toBe(400);
    expect(suggestErrorSchema.parse(await response.json()).code).toBe('INVALID_SELECTION');
  });

  it('streamt die Testantwort, ohne das Tageslimit anzurechnen', async () => {
    const response = await post({ provider: 'mock' });
    expect(response.status).toBe(200);
    expect(response.headers.get('Content-Type')).toContain('application/x-ndjson');

    const events = await readEvents(response);
    // Der Katalog ist hier leer, übrig bleibt das neue Ziel
    expect(events.map((event) => event.type)).toEqual([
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
    const events = await readEvents(await post({}));

    expect(reserveRequest).toHaveBeenCalledWith(USER.id, { provider: 'llm', mode: 'hybrid' });
    expect(events.at(-1)).toMatchObject({ type: 'done', response: { remainingToday: 3 } });
    expect(completeRequest).toHaveBeenCalledWith(42, expect.any(Number));
    expect(releaseRequest).not.toHaveBeenCalled();
  });

  it('meldet das erreichte Tageslimit, ohne das Modell aufzurufen', async () => {
    vi.mocked(reserveRequest).mockResolvedValue(null);
    const suggest = vi.fn();
    useLlm(suggest);

    const response = await post({});
    expect(response.status).toBe(429);
    expect(suggestErrorSchema.parse(await response.json())).toMatchObject({
      code: 'LIMIT',
      diagnostics: { provider: 'llm', remainingToday: 0 },
    });
    expect(suggest).not.toHaveBeenCalled();
  });

  it('antwortet mit 502 und rechnet nichts an, wenn schon der Start scheitert', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    useLlm(async function* () {
      yield DIAGNOSTICS;
      throw new Error('Anbieter nicht erreichbar');
    });

    const response = await post({});
    expect(response.status).toBe(502);
    expect(suggestErrorSchema.parse(await response.json())).toMatchObject({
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

    const response = await post({});
    await response.body?.cancel();
    expect(providerSignal?.aborted).toBe(true);
    // Das Modell hat schon gearbeitet: Die Anfrage zählt
    expect(releaseRequest).not.toHaveBeenCalled();
  });
});
