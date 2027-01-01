/**
 * Einstellungen des Sprachmodells aus der Umgebung.
 *
 * @remarks
 * Das AI SDK gibt allen Anbietern dieselbe Schnittstelle. Anbieterabhängig sind nur
 * das Modell, der Name des Schlüssels und das Werkzeug für die Websuche – alles
 * steht hier. Den API-Schlüssel liest das SDK selbst; hier wird nur geprüft, ob er
 * da ist, und er verlässt diese Datei nicht.
 *
 * @workshop next
 * @exercise next/23 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen
 */

import type { LanguageModel, ToolChoice, ToolSet } from 'ai';

/* Imports */
import { google } from '@ai-sdk/google';
import { openai } from '@ai-sdk/openai';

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
  /** Modellname aus `AI_MODEL`. */
  modelId: string;
  model: LanguageModel;
  /** `null`, wenn die Websuche ausgeschaltet ist. */
  webSearch: WebSearch | null;
}

interface Vendor {
  label: string;
  apiKeyName: string;
  createModel: (modelId: string) => LanguageModel;
  createWebSearch: () => WebSearch;
}

/* Constants */
const VENDORS: Record<string, Vendor | undefined> = {
  google: {
    label: 'Google',
    apiKeyName: 'GOOGLE_GENERATIVE_AI_API_KEY',
    createModel: (modelId) => google(modelId),
    // Gemini entscheidet selbst, ob es sucht; erzwingen lässt sich das nicht
    createWebSearch: () => ({ tools: { google_search: google.tools.googleSearch({}) } }),
  },
  openai: {
    label: 'OpenAI',
    apiKeyName: 'OPENAI_API_KEY',
    createModel: (modelId) => openai(modelId),
    createWebSearch: () => ({
      tools: { web_search: openai.tools.webSearch({}) },
      toolChoice: { type: 'tool', toolName: 'web_search' },
    }),
  },
};

/* Functions */

/**
 * Liest Anbieter, Modell und Websuche aus der Umgebung.
 *
 * @remarks
 * Bei jeder Anfrage neu, damit Tests und geänderte Einstellungen sofort wirken.
 *
 * @returns Einstellungen; `null`, wenn Anbieter, Modell oder API-Schlüssel fehlen
 */
export function readLlmConfig(): LlmConfig | null {
  const vendor = VENDORS[process.env.AI_VENDOR || 'google'];
  const modelId = process.env.AI_MODEL;
  if (!vendor || !modelId || !process.env[vendor.apiKeyName]) return null;

  return {
    vendor: vendor.label,
    modelId,
    model: vendor.createModel(modelId),
    webSearch: process.env.AI_WEB_SEARCH === 'false' ? null : vendor.createWebSearch(),
  };
}
