/**
 * Tests für die häufigsten Typen der Wishlist.
 *
 * @workshop nuxt
 * @exercise nuxt/25.1 Suchkomponente automatisiert testen\Suchfunktion testen
 */

/* Imports */
import { getTopTags } from './top-tags';

describe('getTopTags', () => {
  it('nennt den häufigsten Typ zuerst, bei Gleichstand den zuletzt gemerkten', () => {
    const wishlist = [
      { tags: ['Kultur', 'Tempel'] },
      { tags: ['Natur', 'Wandern'] },
      { tags: ['Städtereise', 'Kultur'] },
    ];
    expect(getTopTags(wishlist)).toEqual(['Kultur', 'Städtereise']);
  });

  it('kommt mit einer leeren Wishlist zurecht', () => {
    expect(getTopTags([])).toEqual([]);
  });
});
