/**
 * Tests für die Suchparameter der Wishlist.
 *
 * @workshop nuxt
 * @exercise nuxt/25.1 Suchkomponente automatisiert testen\Suchfunktion testen
 */

/* Imports */
import { DEFAULT_DESTINATION_FILTER } from './destination-filter.schema';
import { WISHLIST_SEARCH_MAX_LENGTH, wishlistSearchSchema } from './wishlist-search.schema';

describe('wishlistSearchSchema', () => {
  it('liefert ohne Parameter den Ausgangszustand', () => {
    expect(wishlistSearchSchema.parse({})).toEqual(DEFAULT_DESTINATION_FILTER);
  });

  it('wandelt alle Parameter in einen Filter um', () => {
    expect(
      wishlistSearchSchema.parse({
        search: ' see ',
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

  it('wandelt die Suchparameter in einen Filter um', () => {
    // Arrange: Eingabe vorbereiten
    const query = { search: ' see ', tags: 'Strand,Kultur' };

    // Act: zu testende Funktion ausführen
    const filter = wishlistSearchSchema.parse(query);

    // Assert: Ergebnis mit der Erwartung vergleichen
    expect(filter.search).toBe('see');
    expect(filter.tags).toEqual(['Strand', 'Kultur']);
  });

  it.each([
    ['unbekannte Saison', { season: 'Regenzeit' }],
    ['unbekanntes Sortierfeld', { sort: 'rating' }],
    ['zu langer Suchtext', { search: 'a'.repeat(WISHLIST_SEARCH_MAX_LENGTH + 1) }],
    ['doppelter Parameter', { search: ['see', 'berg'] }],
  ])('lehnt %s ab', (_, query) => {
    expect(wishlistSearchSchema.safeParse(query).success).toBe(false);
  });
});
