/**
 * Tests für die Umwandlung in den lokalen Kalendertag.
 *
 * @workshop next
 * @exercise next/24.1 Suchkomponente automatisiert testen\Suchfunktion testen
 */

/* Imports */
import { toIsoDate } from './iso-date';

describe('toIsoDate', () => {
  it('liefert den Kalendertag mit führenden Nullen', () => {
    expect(toIsoDate(new Date(2027, 0, 5))).toBe('2027-01-05');
  });

  it('nutzt die lokale Zeitzone statt UTC (kurz nach Mitternacht)', () => {
    expect(toIsoDate(new Date(2027, 3, 12, 0, 15))).toBe('2027-04-12');
  });
});
