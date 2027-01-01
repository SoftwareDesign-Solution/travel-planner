/**
 * Provider `mock` – feste Testantwort ohne Berechnung und ohne KI.
 *
 * @remarks
 * Liefert immer Lissabon und die Amalfiküste aus dem Katalog und Porto als neues
 * Ziel, egal wie die Anfrage lautet. Damit lassen sich Oberfläche und E2E-Tests
 * ohne Internet und ohne Kosten entwickeln. Porto enthält absichtlich viele Lücken.
 *
 * Die Antwort hängt nicht von der Wishlist ab (`ignoresWishlist`): Ist Lissabon schon
 * gemerkt, kommt es trotzdem. Die gewählte Datenquelle gilt auch hier.
 *
 * Nuxt: Kopie aus Next.js, die Pause kommt aus `NUXT_AI_MOCK_DELAY_MS`.
 *
 * @workshop nuxt
 * @exercise nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen
 */

/* Imports */
import { setTimeout as wait } from 'node:timers/promises';

import type { Assessment, NewSuggestion } from '#shared/schemas/suggestion.schema';

import type { SuggestionProvider } from './types';

/* Constants */

/** Treffer aus dem Katalog mit fester Einschätzung. */
const EXISTING: { destinationId: number; assessment: Assessment }[] = [
  {
    destinationId: 1,
    assessment: {
      fit: 'sehr gut',
      matches: ['Städtereise', 'Kultur'],
      warnings: [],
      reason: 'Statischer Mock-Treffer, unabhängig von der Anfrage.',
    },
  },
  {
    destinationId: 2,
    assessment: {
      fit: 'mit Abstrichen',
      matches: ['Kulinarik'],
      warnings: ['Dez/Jan: schlechte Reisezeit'],
      reason: 'Statischer Mock-Treffer, unabhängig von der Anfrage.',
    },
  },
];

/** Neues Ziel, bei dem fast alles unbekannt ist. */
const PORTO: NewSuggestion = {
  title: 'Porto',
  slug: 'porto-pt',
  country: 'Portugal',
  description: 'Historische Altstadt am Douro.',
  season: 'Frühling',
  tags: ['Kultur', 'Städtereise'],
  price: null,
  duration: 4,
  durationMax: null,
  imageUrl:
    'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/21/Rabelo_boats_and_Ribeira_seen_from_Cais_de_Gaia%2C_20250605_1623_9879.jpg/960px-Rabelo_boats_and_Ribeira_seen_from_Cais_de_Gaia%2C_20250605_1623_9879.jpg',
  fit: 'gut',
  matches: ['Städtereise', 'Kultur'],
  warnings: [],
  reason: 'Statischer Mock-Vorschlag.',
  details: {
    flightTime: null,
    language: 'Portugiesisch',
    monthlyRatings: null,
    priceDescription: null,
    costs: [],
    coordinates: { latitude: 41.1579, longitude: -8.6291 },
    highlights: [],
  },
};

/* Provider */
export const mockProvider: SuggestionProvider = {
  name: 'mock',
  ignoresWishlist: true,
  isAvailable: () => true,

  async *suggest(_context, signal) {
    // Ohne Pause ist die Antwort sofort da; mit Pause lässt sich die Lade-Ansicht ansehen
    const delay = Number(useRuntimeConfig().ai.mockDelayMs) || 0;
    const pause = () => (delay > 0 ? wait(delay, undefined, { signal }) : undefined);

    yield { type: 'diagnostics', diagnostics: { evidence: 'mock', debug: { kind: 'mock' } } };
    for (const hit of EXISTING) {
      await pause();
      yield { type: 'existing', ...hit };
    }
    await pause();
    yield { type: 'suggestion', suggestion: PORTO };
  },
};
