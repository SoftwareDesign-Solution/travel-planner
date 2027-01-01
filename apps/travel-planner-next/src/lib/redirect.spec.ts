/**
 * Tests für das Umleitungsziel nach dem Login.
 *
 * @workshop next
 * @exercise next/24.1 Suchkomponente automatisiert testen\Suchfunktion testen
 */

/* Imports */
import { DEFAULT_REDIRECT, getRedirectTarget } from './redirect';

describe('getRedirectTarget', () => {
  it('übernimmt interne Pfade', () => {
    expect(getRedirectTarget('/wishlist')).toBe('/wishlist');
    expect(getRedirectTarget('/destinations?season=Sommer')).toBe('/destinations?season=Sommer');
  });

  it('verhindert Umleitungen auf fremde Seiten', () => {
    for (const value of ['https://example.com', '//example.com', '/\\example.com', 'wishlist']) {
      expect(getRedirectTarget(value)).toBe(DEFAULT_REDIRECT);
    }
  });

  it('nimmt ohne Angabe den Katalog', () => {
    expect(getRedirectTarget(undefined)).toBe(DEFAULT_REDIRECT);
    expect(getRedirectTarget(null)).toBe(DEFAULT_REDIRECT);
  });
});
