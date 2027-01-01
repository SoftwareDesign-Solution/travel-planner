/**
 * Tests für die Übernahme neuer Ziele ins Wishlist-Formular.
 *
 * @workshop nuxt
 * @exercise nuxt/25.1 Suchkomponente automatisiert testen\Suchfunktion testen
 */

/* Imports */
import type { NewSuggestion } from '#shared/schemas/suggestion.schema';

import { wishlistFormSchema } from '#shared/schemas/wishlist.schema';

import { getMissingFields, toSuggestionFormInput } from './suggestion-item';

/* Constants */
const SUGGESTION: NewSuggestion = {
  title: 'Valencia',
  country: 'Spanien',
  description: 'Altstadt, Strand und Stadt der Künste.',
  season: 'Frühling',
  tags: ['Städtereise', 'Strand'],
  price: 800,
  duration: 5,
  durationMax: 7,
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

describe('toSuggestionFormInput', () => {
  it('ergibt bei vollständigen Angaben ein gültiges Formular ohne Bild', () => {
    expect(wishlistFormSchema.parse(toSuggestionFormInput(SUGGESTION))).toEqual({
      title: 'Valencia',
      country: 'Spanien',
      description: 'Altstadt, Strand und Stadt der Künste.',
      season: 'Frühling',
      tags: ['Städtereise', 'Strand'],
      price: 800,
      duration: 5,
      durationMax: 7,
      imageUrl: '',
    });
  });

  it('lässt unbekannte Werte leer, das Formular verlangt sie auf Deutsch', () => {
    const input = toSuggestionFormInput({
      ...SUGGESTION,
      price: null,
      duration: null,
      season: null,
    });
    const messages = wishlistFormSchema
      .safeParse(input)
      .error?.issues.map(({ message }) => message);
    expect(messages).toEqual([
      'Bitte wähle eine Saison.',
      'Bitte gib einen Preis ein.',
      'Bitte gib die Dauer in ganzen Tagen ein.',
    ]);
  });

  it('übernimmt eine Höchstdauer nur, wenn sie über der Dauer liegt', () => {
    expect(toSuggestionFormInput({ ...SUGGESTION, durationMax: 5 }).durationMax).toBeUndefined();
  });
});

describe('Bild im Formular', () => {
  it('übernimmt die Bildadresse', () => {
    const imageUrl = 'https://upload.wikimedia.org/wikipedia/commons/a/ab/Porto.jpg';
    expect(toSuggestionFormInput({ ...SUGGESTION, imageUrl }).imageUrl).toBe(imageUrl);
    expect(toSuggestionFormInput({ ...SUGGESTION, imageUrl: null }).imageUrl).toBe('');
  });
});

describe('getMissingFields', () => {
  it('nennt leere Felder, auch aus den Details', () => {
    const suggestion = {
      ...SUGGESTION,
      price: null,
      tags: [],
      details: { ...SUGGESTION.details, language: 'Spanisch' },
    };
    expect(getMissingFields(suggestion)).toEqual([
      'tags',
      'price',
      'imageUrl',
      'flightTime',
      'monthlyRatings',
      'priceDescription',
      'costs',
      'coordinates',
      'highlights',
    ]);
  });
});
