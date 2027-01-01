/**
 * Tests für die Prüfung der Treffer.
 *
 * @workshop nuxt
 * @exercise nuxt/25.1 Suchkomponente automatisiert testen\Suchfunktion testen
 */

/* Imports */
import type { Destination } from '#shared/schemas/destination.schema';
import type { Assessment, NewSuggestion } from '#shared/schemas/suggestion.schema';

import { type CheckContext, createSuggestionChecker, normalizeName } from './check-suggestion';

/* Constants */
const ASSESSMENT: Assessment = { fit: 'gut', matches: ['Kultur'], warnings: [], reason: 'Passt.' };

/* Functions */

/** Reiseziel mit Platzhaltern für alles, was die Prüfung nicht braucht. */
function destination(id: number, title: string, country: string): Destination {
  return {
    id,
    slug: `ziel-${id}-xx`,
    title,
    country,
    description: 'Beschreibung',
    season: 'Frühling',
    tags: ['Kultur'],
    price: 500,
    duration: 5,
    imageUrl: 'https://example.com/bild.jpg',
    details: {
      flightTime: 'ca. 3 h',
      language: 'Sprache',
      monthlyRatings: Array.from({ length: 12 }, () => 3),
      priceDescription: 'Flug und Unterkunft',
      costs: [],
      coordinates: { latitude: 0, longitude: 0 },
      highlights: [],
      similarDestinationIds: [],
    },
  };
}

/** Neues Ziel der KI, bei dem fast alles unbekannt ist. */
function suggestion(title: string, country: string): NewSuggestion {
  return {
    ...ASSESSMENT,
    title,
    country,
    description: 'Beschreibung',
    season: null,
    tags: [],
    price: null,
    duration: null,
    durationMax: null,
    imageUrl: null,
    slug: null,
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
}

const CATALOG = [
  destination(1, 'Lissabon', 'Portugal'),
  destination(2, 'Amalfiküste', 'Italien'),
  destination(3, 'Reykjavík', 'Island'),
  destination(4, 'Kyoto', 'Japan'),
  destination(5, 'Bali', 'Indonesien'),
];

/** Prüfung mit leerer Wishlist, sofern nichts anderes angegeben ist. */
function createChecker(context: Partial<CheckContext> = {}) {
  return createSuggestionChecker({ mode: 'hybrid', catalog: CATALOG, wishlist: [], ...context });
}

describe('normalizeName', () => {
  it('ignoriert Schreibweise, Akzente und Satzzeichen', () => {
    expect(normalizeName('  Reykjavík ')).toBe('reykjavik');
    expect(normalizeName('Rio de Janeiro')).toBe(normalizeName('rio-de-janeiro'));
  });
});

describe('checkExisting', () => {
  it('ergänzt den Datensatz aus dem Katalog', () => {
    expect(createChecker().checkExisting(1, ASSESSMENT)).toEqual({
      ...ASSESSMENT,
      destination: CATALOG[0],
    });
  });

  it('verwirft erfundene IDs', () => {
    expect(createChecker().checkExisting(999, ASSESSMENT)).toBeNull();
  });

  it('verwirft gemerkte und bereits gezeigte Ziele', () => {
    const checker = createChecker({
      // Titel der Kopie geändert: Der Verweis auf den Katalog zählt trotzdem
      wishlist: [{ title: 'Meine Lissabon-Reise', country: 'Portugal', destinationId: 1 }],
      exclude: { destinationIds: [2] },
    });
    expect(checker.checkExisting(1, ASSESSMENT)).toBeNull();
    expect(checker.checkExisting(2, ASSESSMENT)).toBeNull();
    expect(checker.checkExisting(3, ASSESSMENT)).not.toBeNull();
  });

  it('erkennt ein selbst angelegtes Ziel mit gleichem Namen', () => {
    const checker = createChecker({ wishlist: [{ title: 'kyoto', country: 'Japan' }] });
    expect(checker.checkExisting(4, ASSESSMENT)).toBeNull();
  });

  it('lässt jedes Ziel nur einmal und höchstens drei Ziele durch', () => {
    const checker = createChecker();
    const hits = [1, 1, 2, 3, 4].map((id) => checker.checkExisting(id, ASSESSMENT));
    expect(hits.map((hit) => hit?.destination.id ?? null)).toEqual([1, null, 2, 3, null]);
  });

  it('liefert bei „external“ keine Katalogtreffer', () => {
    expect(createChecker({ mode: 'external' }).checkExisting(1, ASSESSMENT)).toBeNull();
  });
});

describe('checkSuggestion', () => {
  it('lässt ein neues Ziel durch', () => {
    const porto = suggestion('Porto', 'Portugal');
    expect(createChecker().checkSuggestion(porto)).toEqual({
      type: 'suggestion',
      suggestion: porto,
    });
  });

  it('macht ein Ziel aus dem Katalog zum Katalogtreffer', () => {
    const checker = createChecker();
    expect(checker.checkSuggestion(suggestion('REYKJAVIK', 'Island'))).toEqual({
      type: 'existing',
      hit: { ...ASSESSMENT, destination: CATALOG[2] },
    });
    // … und danach nicht noch einmal
    expect(checker.checkExisting(3, ASSESSMENT)).toBeNull();
  });

  it('unterscheidet gleiche Namen in verschiedenen Ländern', () => {
    const result = createChecker().checkSuggestion(suggestion('Lissabon', 'USA'));
    expect(result?.type).toBe('suggestion');
  });

  it('verwirft gemerkte, gezeigte und doppelte Ziele', () => {
    const checker = createChecker({
      wishlist: [{ title: 'Porto', country: 'Portugal' }],
      exclude: { titles: ['Valencia'] },
    });
    expect(checker.checkSuggestion(suggestion('Porto', 'Portugal'))).toBeNull();
    expect(checker.checkSuggestion(suggestion('Valencia', 'Spanien'))).toBeNull();
    expect(checker.checkSuggestion(suggestion('Sevilla', 'Spanien'))).not.toBeNull();
    expect(checker.checkSuggestion(suggestion('Sevilla', 'Spanien'))).toBeNull();
  });

  it('beachtet die Datenquelle', () => {
    const database = createChecker({ mode: 'database' });
    expect(database.checkSuggestion(suggestion('Porto', 'Portugal'))).toBeNull();
    expect(database.checkSuggestion(suggestion('Bali', 'Indonesien'))?.type).toBe('existing');

    const external = createChecker({ mode: 'external' });
    expect(external.checkSuggestion(suggestion('Porto', 'Portugal'))?.type).toBe('suggestion');
    expect(external.checkSuggestion(suggestion('Bali', 'Indonesien'))).toBeNull();
  });
});
