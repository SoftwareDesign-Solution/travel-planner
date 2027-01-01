/**
 * Tests für formatCoordinates.
 *
 * @workshop nuxt
 * @exercise nuxt/25.1 Suchkomponente automatisiert testen\Suchfunktion testen
 */

/* Imports */
import { formatCoordinates } from './format-coordinates';

describe('formatCoordinates', () => {
  it('nutzt N und E für positive Werte', () => {
    expect(formatCoordinates({ latitude: 35.0116, longitude: 135.7681 })).toBe(
      '35.0116° N, 135.7681° E',
    );
  });

  it('nutzt S und W für negative Werte', () => {
    expect(formatCoordinates({ latitude: -33.9249, longitude: -9.1393 })).toBe(
      '33.9249° S, 9.1393° W',
    );
  });
});
