/**
 * Provider `llm` – Vorschläge von einem Sprachmodell (Google oder OpenAI).
 *
 * @remarks
 * Ablauf:
 * 1. Bei neuen Zielen optional Web-Recherche: freier Text mit Quellen.
 * 2. Strukturierte Antwort als Stream; jeder fertige Treffer geht sofort weiter.
 *
 * Verlassen kann man sich auf die Antwort nicht. Die Form prüft `output-schema.ts`,
 * den Inhalt (vorhandene IDs, Dubletten, Ausschlüsse) danach `check-suggestion.ts`.
 *
 * Fehlermeldungen der Anbieter werden nicht übernommen, sie können Teile des
 * API-Schlüssels oder des Prompts enthalten. Ins Server-Log kommt nur der Statuscode.
 *
 * @workshop nuxt
 * @exercise nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen
 */

/* Imports */
import {
  APICallError,
  generateText,
  type LanguageModelUsage,
  NoOutputGeneratedError,
  Output,
  RetryError,
  streamText,
} from 'ai';

import { sourceSchema, type SuggestSource, type SuggestUsage } from '#shared/schemas/suggestion.schema';
import { estimateTokens } from '#shared/utils/estimate-tokens';

import type { ProviderDiagnostics, ProviderEvent, SuggestionProvider } from './types';

import { createItemReader, type PartialOutput } from '../llm/complete-items';
import { type LlmConfig, readLlmConfig } from '../llm/config';
import {
  getOutputSchema,
  OUTPUT_SCHEMA_NAME,
  parseExistingItem,
  parseSuggestionItem,
} from '../llm/output-schema';
import { buildResearchPrompt, buildSuggestPrompt } from '../llm/prompt';

/* Constants */

/** Obergrenze je Aufruf; bei vielen Modellen zählt auch das „Nachdenken“ dazu. */
const MAX_OUTPUT_TOKENS = 6000;

/** Höchstdauer für alle Aufrufe zusammen; kürzer als die Wartezeit im Browser. */
const TIMEOUT_MS = 110_000;

/** Hinweise fürs Server-Log zu häufigen Statuscodes der Anbieter. */
const STATUS_HINTS: Record<number, string> = {
  400: 'Anfrage abgelehnt – API-Schlüssel, NUXT_AI_MODEL und Websuche prüfen',
  401: 'API-Schlüssel ungültig',
  403: 'API-Schlüssel ohne Berechtigung für dieses Modell',
  404: 'Modell nicht gefunden – NUXT_AI_MODEL prüfen',
  429: 'Kontingent oder Anfragelimit des Anbieters erreicht',
  503: 'Modell überlastet',
};

/* Functions */

/** Ersetzt den Fehler des Anbieters durch einen ohne Interna. */
function toSafeError(error: unknown, vendor: string): Error {
  const cause = RetryError.isInstance(error) ? error.lastError : error;
  if (APICallError.isInstance(cause) && cause.statusCode) {
    const hint = STATUS_HINTS[cause.statusCode] ?? 'unerwarteter Fehler';
    return new Error(`${vendor} antwortet mit Status ${cause.statusCode} (${hint})`);
  }
  return new Error(`Aufruf bei ${vendor} fehlgeschlagen (${getErrorName(cause)})`);
}

/** Art des Fehlers, z. B. „TimeoutError“. */
function getErrorName(error: unknown): string {
  return error instanceof Error ? error.name : 'unbekannt';
}

/** Verbrauch eines Aufrufs. */
function toUsage(label: string, usage: LanguageModelUsage): SuggestUsage {
  return {
    label,
    inputTokens: usage.inputTokens ?? null,
    outputTokens: usage.outputTokens ?? null,
  };
}

/** Quellen der Websuche, jede Adresse nur einmal. */
function toSources(sources: { sourceType: string; url?: string; title?: string }[]) {
  const byUrl = new Map<string, SuggestSource>();
  for (const { url, title } of sources) {
    // Lässt nur Webadressen durch, denn die Quellen werden zu Links
    const { data } = sourceSchema.safeParse({ title: title || url, url });
    if (data && !byUrl.has(data.url)) byUrl.set(data.url, data);
  }
  return [...byUrl.values()];
}

/**
 * Erstellt den Provider.
 *
 * @param readConfig - Liest die Einstellungen; Tests übergeben ein simuliertes Modell
 * @returns Provider `llm`
 */
export function createLlmProvider(
  readConfig: () => LlmConfig | null = readLlmConfig,
): SuggestionProvider {
  return {
    name: 'llm',
    isAvailable: () => readConfig() !== null,

    async *suggest(context, signal): AsyncGenerator<ProviderEvent> {
      const config = readConfig();
      if (!config) throw new Error('Sprachmodell nicht eingerichtet');
      const { vendor, model, modelId } = config;

      const { mode } = context;
      const webSearch = mode === 'database' ? null : config.webSearch;
      const { system, user, catalogExcerpt, catalogCount } = buildSuggestPrompt(context);
      const catalogTokens = estimateTokens(catalogExcerpt);
      const usage: SuggestUsage[] = [];
      let research: string | null = null;

      const timeout = AbortSignal.timeout(TIMEOUT_MS);
      const callOptions = {
        model,
        maxOutputTokens: MAX_OUTPUT_TOKENS,
        maxRetries: 1,
        abortSignal: AbortSignal.any([signal, timeout]),
      };

      /** Diagnosedaten mit dem Prompt; nach der Recherche ist er länger. */
      const describePrompt = (): Pick<ProviderDiagnostics, 'debug'> => ({
        debug: {
          kind: 'prompt',
          model: modelId,
          maxTokens: MAX_OUTPUT_TOKENS,
          schema: OUTPUT_SCHEMA_NAME,
          system,
          user,
          catalogCount,
          catalogExcerptTokens: catalogTokens,
          inputTokensEstimate:
            estimateTokens(system) +
            estimateTokens(user) +
            catalogTokens +
            estimateTokens(research ?? ''),
        },
      });

      // Vor dem ersten Aufruf, damit der Prompt auch im Fehlerfall zu sehen ist
      yield {
        type: 'diagnostics',
        diagnostics: { model: modelId, evidence: 'llm', ...describePrompt() },
      };

      try {
        if (webSearch) {
          const researchPrompt = buildResearchPrompt(context);
          const result = await generateText({
            ...callOptions,
            ...webSearch,
            instructions: researchPrompt.system,
            prompt: researchPrompt.prompt,
          });
          const sources = toSources(result.sources);
          research = result.text || null;
          usage.push(toUsage('Web-Recherche', result.usage));
          yield {
            type: 'diagnostics',
            diagnostics: {
              // Ohne Quellen hat das Modell nicht gesucht, sondern aus dem Gedächtnis geantwortet
              evidence: sources.length > 0 ? 'llm+web' : 'llm',
              research,
              sources,
              usage: [...usage],
              ...describePrompt(),
            },
          };
        }

        // `streamText` wirft nicht, sondern meldet Fehler hier; ohne `onError` landen sie im Log
        let streamError: unknown;
        const result = streamText({
          ...callOptions,
          instructions: system,
          prompt: [
            user,
            `Katalog: ${catalogExcerpt}`,
            ...(research ? [`Recherche:\n${research}`] : []),
          ].join('\n\n'),
          output: Output.object({ schema: getOutputSchema(mode), name: OUTPUT_SCHEMA_NAME }),
          onError: ({ error }) => {
            streamError = error;
          },
        });

        const readItems = createItemReader();
        let output: PartialOutput | null = null;
        for await (const partial of result.partialOutputStream) {
          output = partial as PartialOutput;
          yield* toEvents(readItems(output));
        }
        if (streamError) throw streamError;
        // Ein abgebrochener Stream endet ohne Fehler
        callOptions.abortSignal.throwIfAborted();
        if (!output) throw new NoOutputGeneratedError({ message: 'Antwort ohne Inhalt' });

        // Am Token-Limit abgeschnitten: Der letzte Eintrag ist unvollständig und entfällt
        const isComplete = (await result.finishReason) !== 'length';
        if (isComplete) yield* toEvents(readItems(output, true));

        usage.push(toUsage('Vorschläge', await result.usage));
        yield { type: 'diagnostics', diagnostics: { usage: [...usage] } };
      } catch (error) {
        throw toSafeError(error, vendor);
      }
    },
  };
}

/** Wandelt fertige Einträge des Modells in Ereignisse um; unbrauchbare entfallen. */
function* toEvents(
  items: ReturnType<ReturnType<typeof createItemReader>>,
): Generator<ProviderEvent> {
  for (const { list, value } of items) {
    if (list === 'existing') {
      const hit = parseExistingItem(value);
      if (hit) yield { type: 'existing', ...hit };
    } else {
      const parsed = parseSuggestionItem(value);
      if (parsed) yield { type: 'suggestion', ...parsed };
    }
  }
}

/* Provider */
export const llmProvider = createLlmProvider();
