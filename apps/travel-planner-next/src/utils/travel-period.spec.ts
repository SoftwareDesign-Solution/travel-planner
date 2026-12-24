/**
 * Tests für Länge, Monate und Formatierung des Reisezeitraums.
 */

/* Imports */
import {
  countPeriodDays,
  formatTravelPeriod,
  formatTravelPeriodWithMonths,
  getPeriodMonths,
} from './travel-period';

/* Constants */
const NEW_YEAR = { startDate: '2026-12-21', endDate: '2027-01-04' };

describe('countPeriodDays', () => {
  it('zählt die Tage ohne den Abreisetag', () => {
    expect(countPeriodDays(NEW_YEAR)).toBe(14);
  });
});

describe('getPeriodMonths', () => {
  it('liefert einen einzelnen Monat', () => {
    expect(getPeriodMonths({ startDate: '2027-04-12', endDate: '2027-04-17' })).toEqual([3]);
  });

  it('läuft über den Jahreswechsel', () => {
    expect(getPeriodMonths(NEW_YEAR)).toEqual([11, 0]);
  });

  it('nennt auch die Monate dazwischen', () => {
    expect(getPeriodMonths({ startDate: '2027-05-30', endDate: '2027-08-02' })).toEqual([
      4, 5, 6, 7,
    ]);
  });

  it('nennt jeden Monat höchstens einmal', () => {
    const months = getPeriodMonths({ startDate: '2027-03-01', endDate: '2028-06-01' });
    expect(months).toHaveLength(12);
    expect(new Set(months).size).toBe(12);
  });
});

describe('formatTravelPeriod', () => {
  it('zeigt Tag und Monat zweistellig', () => {
    expect(formatTravelPeriod(NEW_YEAR)).toBe('21.12.–04.01.');
  });
});

describe('formatTravelPeriodWithMonths', () => {
  it('nennt die Monate mit kurzem Namen', () => {
    expect(formatTravelPeriodWithMonths(NEW_YEAR)).toBe('21. Dez – 04. Jan');
  });
});
