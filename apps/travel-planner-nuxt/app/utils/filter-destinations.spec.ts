/**
 * Tests für filterDestinations und die einzelnen Filterfunktionen.
 *
 * @workshop nuxt
 * @exercise nuxt/25.1 Suchkomponente automatisiert testen\Suchfunktion testen
 */

/* Imports */
import { DEFAULT_DESTINATION_FILTER } from '#shared/schemas/destination-filter.schema';

import {
  collectTags,
  type FilterableDestination,
  filterDestinations,
  matchesSearch,
  matchesTags,
  sortDestinations,
} from './filter-destinations';

/* Constants */
const lissabon: FilterableDestination = {
  title: 'Lissabon',
  country: 'Portugal',
  description: 'Historische Straßenbahnen am Tejo.',
  season: 'Frühling',
  tags: ['Städtereise', 'Kultur', 'Meer'],
  price: 749,
};

const amalfi: FilterableDestination = {
  title: 'Amalfiküste',
  country: 'Italien',
  description: 'Küstenstraßen und Bergdörfer.',
  season: 'Sommer',
  tags: ['Strand', 'Roadtrip', 'Meer'],
  price: 1249,
};

const alpen: FilterableDestination = {
  title: 'Österreichische Alpen',
  country: 'Österreich',
  description: 'Berge und Seen.',
  season: 'Winter',
  tags: ['Natur', 'Kultur'],
  price: 999,
};

const all = [lissabon, amalfi, alpen];

describe('matchesSearch', () => {
  it('findet Treffer in Titel, Land und Beschreibung ohne Groß-/Kleinschreibung', () => {
    expect(matchesSearch(lissabon, 'LISS')).toBe(true);
    expect(matchesSearch(lissabon, 'portugal')).toBe(true);
    expect(matchesSearch(lissabon, 'tejo')).toBe(true);
    expect(matchesSearch(lissabon, 'Italien')).toBe(false);
  });

  it('passt bei leerem Suchtext immer', () => {
    expect(matchesSearch(lissabon, '   ')).toBe(true);
  });
});

describe('matchesTags', () => {
  it('verlangt alle gewählten Tags (UND)', () => {
    expect(matchesTags(lissabon, ['Kultur', 'Meer'])).toBe(true);
    expect(matchesTags(amalfi, ['Kultur', 'Meer'])).toBe(false);
  });
});

describe('sortDestinations', () => {
  it('sortiert nach Name mit deutschen Umlauten', () => {
    expect(sortDestinations(all, 'title', 'asc').map((d) => d.title)).toEqual([
      'Amalfiküste',
      'Lissabon',
      'Österreichische Alpen',
    ]);
  });

  it('sortiert nach Preis absteigend', () => {
    expect(sortDestinations(all, 'price', 'desc').map((d) => d.price)).toEqual([1249, 999, 749]);
  });

  it('verändert die Eingabeliste nicht', () => {
    const input = [...all];
    sortDestinations(input, 'price', 'asc');
    expect(input).toEqual(all);
  });
});

describe('filterDestinations', () => {
  it('liefert mit dem Standardfilter alle Einträge nach Name sortiert', () => {
    expect(filterDestinations(all, DEFAULT_DESTINATION_FILTER)).toHaveLength(3);
  });

  it('kombiniert Saison und Tags', () => {
    const result = filterDestinations(all, {
      ...DEFAULT_DESTINATION_FILTER,
      season: 'Frühling',
      tags: ['Meer'],
    });
    expect(result).toEqual([lissabon]);
  });
});

describe('collectTags', () => {
  it('sammelt Tags ohne Doppelte, alphabetisch', () => {
    expect(collectTags(all)).toEqual(['Kultur', 'Meer', 'Natur', 'Roadtrip', 'Städtereise', 'Strand']);
  });
});
