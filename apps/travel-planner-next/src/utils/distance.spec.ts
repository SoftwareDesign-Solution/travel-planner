/**
 * Tests für `distance.ts`.
 *
 * @workshop next
 * @exercise next/24.1 Suchkomponente automatisiert testen\Suchfunktion testen
 */

import { getDistanceKm } from './distance';

describe('getDistanceKm', () => {
  const rome = { latitude: 41.9028, longitude: 12.4964 };

  it('berechnet die Luftlinie', () => {
    // Rom – Hamburg: rund 1300 km
    const distance = getDistanceKm(rome, { latitude: 53.55, longitude: 10 });
    expect(distance).toBeGreaterThan(1280);
    expect(distance).toBeLessThan(1330);
  });

  it('ist am selben Ort 0', () => {
    expect(getDistanceKm(rome, rome)).toBe(0);
  });
});
