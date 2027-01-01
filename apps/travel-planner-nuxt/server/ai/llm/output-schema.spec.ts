/**
 * Tests für Form und Prüfung der strukturierten Ausgabe.
 *
 * @workshop nuxt
 * @exercise nuxt/25.1 Suchkomponente automatisiert testen\Suchfunktion testen
 */

/* Imports */
import { newSuggestionSchema } from '#shared/schemas/suggestion.schema';

import { getOutputSchema, parseExistingItem, parseSuggestionItem } from './output-schema';

/* Constants */
const ASSESSMENT = { fit: 'gut', matches: ['Meer'], warnings: [], reason: 'Liegt am Meer.' };

const SUGGESTION = {
  ...ASSESSMENT,
  title: 'Porto',
  country: 'Portugal',
  description: 'Altstadt am Douro.',
  season: 'Frühling',
  tags: ['Städtereise'],
  price: 499.6,
  duration: 4,
  durationMax: 6,
  details: {
    flightTime: 'ca. 3 h',
    language: 'Portugiesisch',
    monthlyRatings: [1, 2, 3, 4, 5, 5, 5, 5, 4, 3, 2, 1],
    priceDescription: null,
    costs: [],
    coordinates: { latitude: 41.16, longitude: -8.63 },
    highlights: [],
  },
};

describe('getOutputSchema', () => {
  it('enthält nur die Listen der Datenquelle', () => {
    expect(Object.keys(getOutputSchema('database').shape)).toEqual(['existing']);
    expect(Object.keys(getOutputSchema('external').shape)).toEqual(['suggestions']);
    expect(Object.keys(getOutputSchema('hybrid').shape)).toEqual(['existing', 'suggestions']);
  });
});

describe('parseExistingItem', () => {
  it('trennt ID und Einschätzung', () => {
    expect(parseExistingItem({ ...ASSESSMENT, destinationId: 3 })).toEqual({
      destinationId: 3,
      assessment: ASSESSMENT,
    });
  });

  it('kürzt zu lange Texte und Listen', () => {
    const hit = parseExistingItem({
      ...ASSESSMENT,
      destinationId: 3,
      matches: ['a', 'b', 'c', 'd'],
      reason: 'x'.repeat(400),
    });
    expect(hit?.assessment.matches).toEqual(['a', 'b', 'c']);
    expect(hit?.assessment.reason).toHaveLength(280);
  });

  it('verwirft Einträge ohne ID oder Einschätzung', () => {
    expect(parseExistingItem(ASSESSMENT)).toBeNull();
    expect(parseExistingItem({ destinationId: 3 })).toBeNull();
    expect(parseExistingItem({ ...ASSESSMENT, destinationId: 3, fit: 'super' })).toBeNull();
  });
});

describe('parseSuggestionItem', () => {
  it('übernimmt gültige Angaben und rundet den Preis', () => {
    expect(parseSuggestionItem({ ...SUGGESTION, countryCode: 'pt' })?.suggestion).toEqual({
      ...SUGGESTION,
      price: 500,
      imageUrl: null,
      slug: 'porto-pt',
    });
  });

  it('nimmt den Suchbegriff für das Foto, aber nie eine Bildadresse des Modells', () => {
    const imageUrl = 'https://upload.wikimedia.org/wikipedia/commons/a/ab/Erfunden.jpg';
    const parsed = parseSuggestionItem({ ...SUGGESTION, imageQuery: 'Porto Ribeira', imageUrl });
    expect(parsed?.imageQuery).toBe('Porto Ribeira');
    expect(parsed?.suggestion.imageUrl).toBeNull();
    expect(parsed?.suggestion).not.toHaveProperty('imageQuery');
  });

  it('macht unbrauchbare Angaben zu null statt das Ziel zu verwerfen', () => {
    const suggestion = parseSuggestionItem({
      ...SUGGESTION,
      season: 'ganzjährig',
      price: 0,
      durationMax: 4,
      details: {
        ...SUGGESTION.details,
        flightTime: ' ',
        monthlyRatings: [5, 5],
        coordinates: { latitude: 200, longitude: 0 },
      },
    })?.suggestion;
    expect(suggestion).toMatchObject({
      season: null,
      price: null,
      durationMax: null,
      details: { flightTime: null, monthlyRatings: null, coordinates: null },
    });
    expect(newSuggestionSchema.safeParse(suggestion).success).toBe(true);
  });

  it('verwirft Ziele ohne Titel oder Land', () => {
    expect(parseSuggestionItem({ ...SUGGESTION, title: '' })).toBeNull();
    expect(parseSuggestionItem({ ...SUGGESTION, country: undefined })).toBeNull();
  });
});
