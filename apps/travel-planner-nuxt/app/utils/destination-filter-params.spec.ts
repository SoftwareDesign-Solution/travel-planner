/**
 * Tests für die Umwandlung zwischen Filter und Suchparametern.
 *
 * @workshop nuxt
 * @exercise nuxt/25.1 Suchkomponente automatisiert testen\Suchfunktion testen
 */

/* Imports */
import { DEFAULT_DESTINATION_FILTER } from '#shared/schemas/destination-filter.schema';

import { parseFilterParams, toFilterParams } from './destination-filter-params';

describe('parseFilterParams', () => {
  it('liefert ohne Parameter den Ausgangszustand', () => {
    expect(parseFilterParams({})).toEqual(DEFAULT_DESTINATION_FILTER);
  });

  it('liest alle Werte', () => {
    expect(
      parseFilterParams({
        search: 'see',
        season: 'Sommer',
        tags: 'Strand, Kultur,Strand',
        sort: 'price',
        dir: 'desc',
      }),
    ).toEqual({
      search: 'see',
      season: 'Sommer',
      tags: ['Strand', 'Kultur'],
      sortField: 'price',
      sortDirection: 'desc',
    });
  });

  it('ignoriert ungültige Werte', () => {
    expect(parseFilterParams({ season: 'Regenzeit', sort: 'rating', dir: 'up', tags: ',' })).toEqual(
      DEFAULT_DESTINATION_FILTER,
    );
  });

  it('nimmt bei mehrfachen Parametern den ersten', () => {
    expect(parseFilterParams({ season: ['Winter', 'Sommer'] }).season).toBe('Winter');
  });
});

describe('toFilterParams', () => {
  it('lässt Werte des Ausgangszustands weg', () => {
    expect(toFilterParams(DEFAULT_DESTINATION_FILTER).toString()).toBe('');
  });

  it('schreibt geänderte Werte und lässt sich wieder einlesen', () => {
    const filter = {
      search: ' see ',
      season: 'Herbst' as const,
      tags: ['Strand', 'Kultur'],
      sortField: 'price' as const,
      sortDirection: 'desc' as const,
    };
    const params = toFilterParams(filter);

    expect(params.toString()).toBe('search=see&season=Herbst&tags=Strand%2CKultur&sort=price&dir=desc');
    expect(parseFilterParams(Object.fromEntries(params))).toEqual({ ...filter, search: 'see' });
  });
});
