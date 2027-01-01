/**
 * Einstellungen des Sprachmodells aus der Umgebung.
 *
 * @remarks
 * Das AI SDK gibt allen Anbietern dieselbe Schnittstelle. Anbieterabhängig sind nur
 * das Modell, der Name des Schlüssels und das Werkzeug für die Websuche – alles
 * steht hier. Der API-Schlüssel verlässt diese Datei nur in Richtung SDK.
 *
 * Nuxt: Alle Werte kommen aus `runtimeConfig`, auch der Schlüssel. Das SDK sucht ihn
 * sonst unter `GOOGLE_GENERATIVE_AI_API_KEY`, in Nuxt beginnen die Namen mit `NUXT_`.
 * Next.js: `process.env`, den Schlüssel liest dort das SDK selbst.
 *
 * @workshop nuxt
 * @exercise nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen
 */

/* Imports */
import type { LanguageModel, ToolChoice, ToolSet } from 'ai';

import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { createOpenAI } from '@ai-sdk/openai';

/* Interfaces / Types */

/** Werkzeug für die Websuche; der Anbieter führt sie selbst aus. */
export interface WebSearch {
  tools: ToolSet;
  toolChoice?: ToolChoice<ToolSet>;
}

/** Alles, was der Provider `llm` für seine Aufrufe braucht. */
export interface LlmConfig {
  /** Anzeigename des Anbieters für das Server-Log. */
  vendor: string;
  /** Modellname aus `NUXT_AI_MODEL`. */
  modelId: string;
  model: LanguageModel;
  /** `null`, wenn die Websuche ausgeschaltet ist. */
  webSearch: WebSearch | null;
}

/** Zugang zu einem Anbieter mit fertigem API-Schlüssel. */
interface VendorClient {
  createModel: (modelId: string) => LanguageModel;
  createWebSearch: () => WebSearch;
}

interface Vendor {
  label: string;
  /** Feld in `runtimeConfig` mit dem API-Schlüssel. */
  apiKeyName: 'googleGenerativeAiApiKey' | 'openaiApiKey';
  createClient: (apiKey: string) => VendorClient;
}

/* Constants */
const VENDORS: Record<string, Vendor | undefined> = {
  google: {
    label: 'Google',
    apiKeyName: 'googleGenerativeAiApiKey',
    createClient: (apiKey) => {
      const google = createGoogleGenerativeAI({ apiKey });
      return {
        createModel: (modelId) => google(modelId),
        // Gemini entscheidet selbst, ob es sucht; erzwingen lässt sich das nicht
        createWebSearch: () => ({ tools: { google_search: google.tools.googleSearch({}) } }),
      };
    },
  },
  openai: {
    label: 'OpenAI',
    apiKeyName: 'openaiApiKey',
    createClient: (apiKey) => {
      const openai = createOpenAI({ apiKey });
      return {
        createModel: (modelId) => openai(modelId),
        createWebSearch: () => ({
          tools: { web_search: openai.tools.webSearch({}) },
          toolChoice: { type: 'tool', toolName: 'web_search' },
        }),
      };
    },
  },
};

/* Functions */

/**
 * Liest Anbieter, Modell und Websuche aus der Umgebung.
 *
 * @returns Einstellungen; `null`, wenn Anbieter, Modell oder API-Schlüssel fehlen
 */
export function readLlmConfig(): LlmConfig | null {
  const config = useRuntimeConfig();
  const { vendor: vendorName, model: modelId, webSearch } = config.ai;
  const vendor = VENDORS[vendorName || 'google'];
  const apiKey = vendor && config[vendor.apiKeyName];
  if (!vendor || !modelId || !apiKey) return null;

  const client = vendor.createClient(apiKey);
  return {
    vendor: vendor.label,
    modelId,
    model: client.createModel(modelId),
    // Nuxt wandelt „false“ aus der Umgebung schon in einen Wahrheitswert um
    webSearch: webSearch ? client.createWebSearch() : null,
  };
}
