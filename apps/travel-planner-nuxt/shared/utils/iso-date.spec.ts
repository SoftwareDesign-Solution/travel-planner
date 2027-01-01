/**
 * Tests für die Umwandlung in den lokalen Kalendertag und das Zählen von Tagen.
 *
 * @workshop nuxt
 * @exercise nuxt/25.1 Suchkomponente automatisiert testen\Suchfunktion testen
 */

/* Imports */
import { daysBetween, toIsoDate } from './iso-date';

describe('toIsoDate', () => {
  it('liefert den Kalendertag mit führenden Nullen', () => {
    expect(toIsoDate(new Date(2027, 0, 5))).toBe('2027-01-05');
  });

  it('nutzt die lokale Zeitzone statt UTC (kurz nach Mitternacht)', () => {
    expect(toIsoDate(new Date(2027, 3, 12, 0, 15))).toBe('2027-04-12');
  });
});

describe('daysBetween', () => {
  it('zählt über Monats- und Jahreswechsel', () => {
    expect(daysBetween('2026-12-21', '2027-01-04')).toBe(14);
    expect(daysBetween('2027-04-17', '2027-04-12')).toBe(-5);
  });

  it('bleibt bei der Zeitumstellung richtig (28.03.2027)', () => {
    expect(daysBetween('2027-03-27', '2027-03-29')).toBe(2);
  });
});
