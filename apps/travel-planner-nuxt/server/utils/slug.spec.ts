/**
 * Tests für die Slugs neuer Ziele.
 *
 * @workshop nuxt
 * @exercise nuxt/25.1 Suchkomponente automatisiert testen\Suchfunktion testen
 */

/* Imports */
import { SLUG_PATTERN } from '#shared/schemas/destination.schema';

import { createSlug } from './slug';

describe('createSlug', () => {
  it('folgt den Regeln des Katalogs', () => {
    expect(createSlug('Rom', 'IT')).toBe('rom-it');
    expect(createSlug('München', 'de')).toBe('muenchen-de');
    expect(createSlug('Reykjavík & Südküste (Island)', 'is')).toBe(
      'reykjavik-suedkueste-island-is',
    );
    expect(createSlug('Córdoba', 'es')).toMatch(SLUG_PATTERN);
  });

  it('kommt ohne brauchbaren Ländercode oder Namen aus', () => {
    expect(createSlug('Rom', 'Italien')).toBe('rom-zz');
    expect(createSlug('東京', 'jp')).toBeNull();
  });
});
