/**
 * Tests für die Schemas der KI-Vorschläge.
 *
 * @workshop next
 * @exercise next/24.1 Suchkomponente automatisiert testen\Suchfunktion testen
 */

/* Imports */
import {
  newSuggestionSchema,
  sourceSchema,
  suggestRequestSchema,
  WISH_MAX_LENGTH,
} from './suggestion.schema';

describe('suggestRequestSchema', () => {
  it('kommt ohne Angaben aus', () => {
    expect(suggestRequestSchema.parse({})).toEqual({});
  });

  it('behandelt einen leeren Wunsch wie keinen', () => {
    expect(suggestRequestSchema.parse({ wish: '   ' }).wish).toBeUndefined();
    expect(suggestRequestSchema.parse({ wish: ' Gern warm. ' }).wish).toBe('Gern warm.');
  });

  it('lehnt zu lange Wünsche und unbekannte Werte ab', () => {
    expect(suggestRequestSchema.safeParse({ wish: 'x'.repeat(WISH_MAX_LENGTH + 1) }).success).toBe(
      false,
    );
    expect(suggestRequestSchema.safeParse({ mode: 'internal' }).success).toBe(false);
    expect(suggestRequestSchema.safeParse({ provider: 'google' }).success).toBe(false);
  });
});

describe('newSuggestionSchema', () => {
  /** Neues Ziel, bei dem fast alles unbekannt ist (Testantwort „Porto“). */
  const porto = {
    title: 'Porto',
    country: 'Portugal',
    description: 'Historische Altstadt am Douro.',
    season: 'Frühling',
    tags: ['Kultur', 'Städtereise'],
    price: null,
    duration: 4,
    durationMax: null,
    imageUrl: null,
    slug: null,
    fit: 'gut',
    matches: ['Kultur'],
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

  it('akzeptiert unbekannte Werte als null', () => {
    expect(newSuggestionSchema.safeParse(porto).success).toBe(true);
    expect(newSuggestionSchema.safeParse({ ...porto, season: null, duration: null }).success).toBe(
      true,
    );
  });

  it('verlangt unbekannte Werte ausdrücklich, statt fehlende Felder zu erlauben', () => {
    const { price: _price, ...withoutPrice } = porto;
    expect(newSuggestionSchema.safeParse(withoutPrice).success).toBe(false);
  });
});

describe('sourceSchema', () => {
  it('lässt nur Webadressen zu', () => {
    const title = 'Porto';
    expect(sourceSchema.safeParse({ title, url: 'https://visitporto.travel' }).success).toBe(true);
    expect(sourceSchema.safeParse({ title, url: 'javascript:alert(1)' }).success).toBe(false);
  });
});
