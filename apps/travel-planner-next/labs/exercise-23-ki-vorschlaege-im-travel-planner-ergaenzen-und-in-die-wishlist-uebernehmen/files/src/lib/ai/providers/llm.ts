/** Provider `llm` – Vorschläge von einem Sprachmodell (Google oder OpenAI). */

/* Imports */
import { APICallError, type LanguageModelUsage, RetryError } from 'ai';

import { sourceSchema, type SuggestSource, type SuggestUsage } from '@/schemas/suggestion.schema';
import { estimateTokens } from '@/utils/estimate-tokens';

import type { ProviderDiagnostics, ProviderEvent, SuggestionProvider } from './types';

import type { createItemReader } from '../llm/complete-items';
import { type LlmConfig, readLlmConfig } from '../llm/config';
import { OUTPUT_SCHEMA_NAME, parseExistingItem, parseSuggestionItem } from '../llm/output-schema';
import { buildSuggestPrompt } from '../llm/prompt';

/* Constants */

/** Obergrenze je Aufruf; bei vielen Modellen zählt auch das „Nachdenken“ dazu. */
const MAX_OUTPUT_TOKENS = 6000;

/** Höchstdauer für alle Aufrufe zusammen; kürzer als die Wartezeit im Browser. */
const TIMEOUT_MS = 110_000;

/** Hinweise fürs Server-Log zu häufigen Statuscodes der Anbieter. */
const STATUS_HINTS: Record<number, string> = {
  400: 'Anfrage abgelehnt – API-Schlüssel, AI_MODEL und Websuche prüfen',
  401: 'API-Schlüssel ungültig',
  403: 'API-Schlüssel ohne Berechtigung für dieses Modell',
  404: 'Modell nicht gefunden – AI_MODEL prüfen',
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
      const research: string | null = null;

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
        // TODO 1: Websuche mit generateText, wenn webSearch gesetzt ist.
        //         Text in `research` merken, Verbrauch in `usage`, Quellen als Diagnosedaten senden.

        // TODO 2: Vorschläge mit streamText und Output.object abrufen.
        //         Fertige Einträge liefert createItemReader(), toEvents() macht daraus Ereignisse.

        console.log(callOptions.maxOutputTokens, webSearch !== null, usage.length);
        throw new Error('Das Sprachmodell ist noch nicht angebunden.');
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
