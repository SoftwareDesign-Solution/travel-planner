/**
 * Auswahl des Providers über die Umgebung und die Entwickleransicht.
 *
 * @remarks
 * Der Standard kommt aus `NUXT_AI_PROVIDER` (`runtimeConfig.ai.provider`). Die Entwickleransicht kann Provider und
 * Datenquelle je Anfrage ändern; ob die Kombination möglich ist, prüft der Server
 * in {@link resolveSelection} – die gesperrten Buttons im Browser sind nur Komfort.
 *
 * Nuxt: Kopie aus Next.js; `runtimeConfig` ersetzt `process.env`.
 *
 * @workshop nuxt
 * @exercise nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen
 */

/* Imports */

import {
  PROVIDER_MODES,
  type SuggestMode,
  type SuggestProvider,
  suggestProviderSchema,
  type SuggestRequest,
} from '#shared/schemas/suggestion.schema';

import type { SuggestionProvider } from './types';

import { llmProvider } from './llm';
import { mockProvider } from './mock';
import { rulesProvider } from './rules';

/* Constants */

/** Alle Provider; `llm` ist nur mit Modell und API-Schlüssel verfügbar. */
const providers: Record<SuggestProvider, SuggestionProvider> = {
  mock: mockProvider,
  rules: rulesProvider,
  llm: llmProvider,
};

/* Interfaces / Types */

/** Geprüfte Auswahl oder Meldung, warum sie nicht möglich ist. */
export type SelectionResult =
  | { provider: SuggestionProvider; mode: SuggestMode }
  | { error: string };

/* Functions */

/**
 * Provider, die gerade arbeiten können.
 *
 * @returns Namen in der Reihenfolge der Entwickleransicht
 */
export function getAvailableProviders(): SuggestProvider[] {
  return suggestProviderSchema.options.filter((name) => providers[name].isAvailable());
}

/**
 * Standard-Provider dieser Umgebung.
 *
 * @remarks
 * `NUXT_AI_PROVIDER`, sofern verfügbar; sonst `llm`, wenn ein API-Schlüssel da ist, und
 * andernfalls `rules`. So läuft die App auch ohne jede Einstellung.
 *
 * @returns Name eines verfügbaren Providers
 */
export function getDefaultProvider(): SuggestProvider {
  const available = getAvailableProviders();
  const configured = suggestProviderSchema.safeParse(useRuntimeConfig().ai.provider);
  if (configured.success && available.includes(configured.data)) return configured.data;
  return available.includes('llm') ? 'llm' : 'rules';
}

/**
 * Bestimmt Provider und Datenquelle für eine Anfrage.
 *
 * @param request - Auswahl aus der Anfrage; fehlende Angaben ergänzt der Standard
 * @returns Provider und Datenquelle oder eine Meldung für Status 400
 */
export function resolveSelection(
  request: Pick<SuggestRequest, 'provider' | 'mode'>,
): SelectionResult {
  const name = request.provider ?? getDefaultProvider();
  const provider = providers[name];
  if (!provider.isAvailable()) {
    return { error: `Der Provider „${name}“ ist hier nicht verfügbar.` };
  }

  const modes = PROVIDER_MODES[name];
  const mode = request.mode ?? modes[0];
  if (!modes.includes(mode)) {
    return { error: `Der Provider „${name}“ unterstützt die Datenquelle „${mode}“ nicht.` };
  }
  return { provider, mode };
}
