/**
 * Tests zu `format-price`.
 *
 * @workshop nuxt
 * @exercise nuxt/25.1 Suchkomponente automatisiert testen\Suchfunktion testen
 */

import { formatPrice } from './format-price';

describe('formatPrice', () => {
  it('formatiert ganze Euro mit Tausenderpunkt', () => {
    expect(formatPrice(1249)).toBe('1.249 €');
  });

  it('gibt Startpreise mit „ab“ aus', () => {
    expect(formatPrice(749, { from: true })).toBe('ab 749 €');
  });
});
