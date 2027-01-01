/**
 * Tests für die Slug-Regeln aus dem Destination-Schema.
 *
 * @workshop nuxt
 * @exercise nuxt/25.1 Suchkomponente automatisiert testen\Suchfunktion testen
 */

/* Imports */
import { SLUG_PATTERN } from './destination.schema';

describe('SLUG_PATTERN', () => {
  it.each(['lissabon-pt', 'amalfikueste-it', 'new-york-city-us', 'reykjavik-suedisland-is'])(
    'akzeptiert %s',
    (slug) => {
      expect(SLUG_PATTERN.test(slug)).toBe(true);
    },
  );

  it.each([
    ['Großbuchstaben', 'Lissabon-pt'],
    ['Umlaut', 'amalfiküste-it'],
    ['Leerzeichen', 'new york-us'],
    ['doppelter Bindestrich', 'new--york-us'],
    ['fehlender Ländercode', 'lissabon'],
    ['Bindestrich am Ende', 'lissabon-pt-'],
  ])('lehnt %s ab (%s)', (_, slug) => {
    expect(SLUG_PATTERN.test(slug)).toBe(false);
  });
});
