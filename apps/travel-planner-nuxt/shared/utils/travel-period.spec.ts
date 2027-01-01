/**
 * Tests für Länge, Monate und Formatierung des Reisezeitraums.
 *
 * @workshop nuxt
 * @exercise nuxt/25.1 Suchkomponente automatisiert testen\Suchfunktion testen
 */

/* Imports */
import {
  countPeriodDays,
  formatMonths,
  formatTravelPeriod,
  formatTravelPeriodWithMonths,
  getActivePeriod,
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

describe('getActivePeriod', () => {
  it('liefert laufende und kommende Zeiträume, aber keine vergangenen', () => {
    expect(getActivePeriod(NEW_YEAR, '2026-12-14')).toBe(NEW_YEAR);
    expect(getActivePeriod(NEW_YEAR, NEW_YEAR.endDate)).toBe(NEW_YEAR);
    expect(getActivePeriod(NEW_YEAR, '2027-01-05')).toBeNull();
    expect(getActivePeriod(null, '2026-12-14')).toBeNull();
  });
});

describe('formatMonths', () => {
  it('nennt ein, zwei oder mehrere Monate', () => {
    expect(formatMonths([11])).toBe('Dez');
    expect(formatMonths([11, 0])).toBe('Dez/Jan');
    expect(formatMonths([4, 5, 6, 7])).toBe('Mai–Aug');
  });
});
