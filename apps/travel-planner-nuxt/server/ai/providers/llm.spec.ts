/**
 * Tests für den Provider `llm` mit simuliertem Modell – ohne Internet und ohne Kosten.
 *
 * @workshop nuxt
 * @exercise nuxt/25.1 Suchkomponente automatisiert testen\Suchfunktion testen
 */

/* Imports */
import { APICallError, simulateReadableStream } from 'ai';
import { MockLanguageModelV3 } from 'ai/test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { destinationSchema } from '#shared/schemas/destination.schema';

import type { LlmConfig } from '../llm/config';
import type { ProviderDiagnostics, ProviderEvent, SuggestContext } from './types';

import { createLlmProvider } from './llm';

/* Constants */
const SEED_FILE = join(import.meta.dirname, '../../db/seed/destinations.json');
const CATALOG = destinationSchema.array().parse(JSON.parse(readFileSync(SEED_FILE, 'utf8')));

const ASSESSMENT = { fit: 'gut', matches: ['Meer'], warnings: [], reason: 'Liegt am Meer.' };
const LISBON = { ...ASSESSMENT, destinationId: 1 };
const PORTO = {
  ...ASSESSMENT,
  title: 'Porto',
  country: 'Portugal',
  description: 'Altstadt am Douro.',
  season: 'Frühling',
  tags: ['Städtereise'],
  price: null,
  duration: 4,
  durationMax: null,
  imageUrl: null,
  slug: 'porto-pt',
  details: {
    flightTime: null,
    language: 'Portugiesisch',
    monthlyRatings: null,
    priceDescription: null,
    costs: [],
    coordinates: null,
    highlights: [],
  },
};

const USAGE = {
  inputTokens: { total: 900, noCache: 900, cacheRead: undefined, cacheWrite: undefined },
  outputTokens: { total: 120, text: 120, reasoning: undefined },
};

const CONTEXT: SuggestContext = {
  mode: 'hybrid',
  catalog: CATALOG,
  // Kyoto ist gemerkt
  wishlist: CATALOG.filter(({ id }) => id === 4).map((destination) => ({
    ...destination,
    id: 104,
    destinationId: destination.id,
    userId: 1,
  })),
  topTags: ['Kultur'],
  period: { startDate: '2026-12-21', endDate: '2027-01-04' },
  wish: 'gern am Wasser',
};

/* Functions */

type StreamResult = Awaited<ReturnType<MockLanguageModelV3['doStream']>>;
type Chunk = StreamResult['stream'] extends ReadableStream<infer T> ? T : never;

/** Modellantwort als Stream, in kleinen Stücken wie bei einem echten Modell. */
function streamOf(text: string, finishReason: 'stop' | 'length' = 'stop'): StreamResult {
  const deltas = text.match(/[\s\S]{1,20}/g) ?? [];
  const chunks: Chunk[] = [
    { type: 'text-start', id: '1' },
    ...deltas.map((delta) => ({ type: 'text-delta' as const, id: '1', delta })),
    { type: 'text-end', id: '1' },
    { type: 'finish', finishReason: { unified: finishReason, raw: undefined }, usage: USAGE },
  ];
  return { stream: simulateReadableStream({ chunks }) };
}

/** Führt den Provider mit einem simulierten Modell aus. */
async function run(
  model: MockLanguageModelV3,
  context: Partial<SuggestContext> = {},
  webSearch: LlmConfig['webSearch'] = null,
) {
  const provider = createLlmProvider(() => ({
    vendor: 'Test',
    modelId: 'test-modell',
    model,
    webSearch,
  }));

  const hits: Exclude<ProviderEvent, { type: 'diagnostics' }>[] = [];
  let diagnostics: Partial<ProviderDiagnostics> = {};
  let error: Error | undefined;
  try {
    const events = provider.suggest({ ...CONTEXT, ...context }, new AbortController().signal);
    for await (const event of events) {
      if (event.type === 'diagnostics') diagnostics = { ...diagnostics, ...event.diagnostics };
      else hits.push(event);
    }
  } catch (cause) {
    error = cause as Error;
  }
  return { hits, diagnostics, error };
}

/** Text der letzten Nachricht an das Modell. */
function getSentText(model: MockLanguageModelV3): string {
  return JSON.stringify(model.doStreamCalls[0]?.prompt.at(-1)?.content);
}

describe('llmProvider', () => {
  it('liefert Katalogtreffer und neue Ziele mit Diagnosedaten', async () => {
    const model = new MockLanguageModelV3({
      doStream: async () =>
        streamOf(
          JSON.stringify({ existing: [LISBON], suggestions: [{ ...PORTO, countryCode: 'PT' }] }),
        ),
    });
    const { hits, diagnostics, error } = await run(model);

    expect(error).toBeUndefined();
    expect(hits).toEqual([
      { type: 'existing', destinationId: 1, assessment: ASSESSMENT },
      { type: 'suggestion', suggestion: PORTO },
    ]);
    expect(diagnostics).toMatchObject({
      model: 'test-modell',
      evidence: 'llm',
      usage: [{ label: 'Vorschläge', inputTokens: 900, outputTokens: 120 }],
      debug: { kind: 'prompt', schema: 'SuggestResponse' },
    });
  });

  it('schickt gemerkte und gezeigte Ziele nicht im Katalog mit', async () => {
    const model = new MockLanguageModelV3({ doStream: async () => streamOf('{"existing":[]}') });
    const { diagnostics } = await run(model, {
      mode: 'database',
      exclude: { destinationIds: [2] },
    });

    const sent = getSentText(model);
    expect(sent).toContain('Lissabon');
    expect(sent).not.toMatch(/\\"id\\":(2|4),/);
    expect(diagnostics.debug).toMatchObject({ catalogCount: CATALOG.length - 2 });
    // Der Katalog steht nicht im Wortlaut in den Diagnosedaten
    expect(JSON.stringify(diagnostics)).not.toContain('monthlyRatings\\":');
  });

  it('recherchiert nur für neue Ziele und nennt Quellen einmal', async () => {
    const createModel = () =>
      new MockLanguageModelV3({
        doGenerate: async () => ({
          content: [
            { type: 'text', text: 'Porto: 3 h Flug.' },
            ...['https://porto.example', 'https://porto.example', 'javascript:alert(1)'].map(
              (url, index) => ({
                type: 'source' as const,
                sourceType: 'url' as const,
                id: String(index),
                url,
                title: 'Porto',
              }),
            ),
          ],
          finishReason: { unified: 'stop', raw: undefined },
          usage: USAGE,
          warnings: [],
        }),
        doStream: async () =>
          streamOf(JSON.stringify({ suggestions: [{ ...PORTO, countryCode: 'PT' }] })),
      });

    const external = createModel();
    const { diagnostics } = await run(external, { mode: 'external' }, { tools: {} });
    expect(diagnostics).toMatchObject({
      evidence: 'llm+web',
      research: 'Porto: 3 h Flug.',
      sources: [{ title: 'Porto', url: 'https://porto.example' }],
    });
    expect(diagnostics.usage?.map(({ label }) => label)).toEqual(['Web-Recherche', 'Vorschläge']);
    expect(getSentText(external)).toContain('3 h Flug');

    const database = createModel();
    await run(database, { mode: 'database' }, { tools: {} });
    expect(database.doGenerateCalls).toHaveLength(0);
  });

  it('lässt den letzten Eintrag weg, wenn die Antwort abgeschnitten ist', async () => {
    const text = JSON.stringify({ existing: [LISBON, { ...LISBON, destinationId: 3 }] });
    const model = new MockLanguageModelV3({
      doStream: async () => streamOf(text.slice(0, -10), 'length'),
    });
    const { hits, error } = await run(model, { mode: 'database' });
    expect(error).toBeUndefined();
    expect(hits).toMatchObject([{ destinationId: 1 }]);
  });

  it('meldet Fehler des Anbieters ohne dessen Text, der Prompt bleibt sichtbar', async () => {
    const model = new MockLanguageModelV3({
      doStream: async () => {
        throw new APICallError({
          message: 'Incorrect API key provided: sk-geheim',
          url: 'https://api.example',
          requestBodyValues: {},
          statusCode: 401,
        });
      },
    });
    const { diagnostics, error } = await run(model);
    expect(error?.message).toBe('Test antwortet mit Status 401 (API-Schlüssel ungültig)');
    expect(JSON.stringify([error, error?.cause])).not.toContain('sk-geheim');
    expect(diagnostics.debug?.kind).toBe('prompt');
  });

  it('meldet eine unlesbare Antwort als Fehler', async () => {
    const model = new MockLanguageModelV3({ doStream: async () => streamOf('Tut mir leid.') });
    const { hits, error } = await run(model);
    expect(hits).toEqual([]);
    expect(error).toBeDefined();
  });
});
