/**
 * Tests für die Umwandlung in den lokalen Kalendertag.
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
