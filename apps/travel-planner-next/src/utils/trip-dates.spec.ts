/**
 * Tests für Nächte, Status und Formatierung von Reisezeiträumen.
 *
 * @workshop next
 * @exercise next/24.1 Suchkomponente automatisiert testen\Suchfunktion testen
 */

/* Imports */
import {
  countNights,
  findNextTrip,
  formatTripMonth,
  formatTripRange,
  formatTripStatus,
  getDurationFit,
  getTripStatus,
  splitTrips,
} from './trip-dates';

/* Constants */
const TODAY = '2026-12-14';

describe('countNights', () => {
  it('zählt die Nächte zwischen Start und Ende', () => {
    expect(countNights('2027-04-12', '2027-04-17')).toBe(5);
  });

  it('bleibt über die Zeitumstellung genau', () => {
    expect(countNights('2027-03-27', '2027-03-29')).toBe(2);
  });
});

describe('getTripStatus', () => {
  it('erkennt kommende, laufende und vergangene Reisen', () => {
    expect(getTripStatus({ startDate: '2027-01-06', endDate: '2027-01-11' }, TODAY)).toEqual({
      kind: 'upcoming',
      daysUntilStart: 23,
    });
    expect(getTripStatus({ startDate: '2026-12-12', endDate: '2026-12-16' }, TODAY)).toEqual({
      kind: 'running',
    });
    expect(getTripStatus({ startDate: '2026-12-10', endDate: TODAY }, TODAY).kind).toBe('running');
    expect(getTripStatus({ startDate: '2026-09-03', endDate: '2026-09-12' }, TODAY).kind).toBe(
      'past',
    );
  });
});

describe('splitTrips und findNextTrip', () => {
  const trips = [
    { id: 1, startDate: '2026-05-15', endDate: '2026-05-23' },
    { id: 2, startDate: '2027-04-12', endDate: '2027-04-17' },
    { id: 3, startDate: '2026-12-12', endDate: '2026-12-16' },
    { id: 4, startDate: '2026-09-03', endDate: '2026-09-12' },
  ];

  it('sortiert kommende aufsteigend und vergangene absteigend', () => {
    const { upcoming, past } = splitTrips(trips, TODAY);
    expect(upcoming.map((trip) => trip.id)).toEqual([3, 2]);
    expect(past.map((trip) => trip.id)).toEqual([4, 1]);
  });

  it('liefert die laufende bzw. nächste Reise', () => {
    expect(findNextTrip(trips, TODAY)?.id).toBe(3);
    expect(findNextTrip([trips[0]], TODAY)).toBeUndefined();
  });
});

describe('getDurationFit', () => {
  it('vergleicht mit Dauer und Höchstdauer', () => {
    expect(getDurationFit(5, 5)).toBe('fits');
    expect(getDurationFit(8, 7, 10)).toBe('fits');
    expect(getDurationFit(3, 5)).toBe('shorter');
    expect(getDurationFit(11, 7, 10)).toBe('longer');
  });
});

describe('Formatierung', () => {
  it('formatiert Zeiträume im selben Monat, über Monate und über Jahre', () => {
    expect(formatTripRange('2026-12-12', '2026-12-16')).toBe('12.–16. Dezember 2026');
    expect(formatTripRange('2027-04-28', '2027-05-03')).toBe('28. April – 3. Mai 2027');
    expect(formatTripRange('2026-12-28', '2027-01-03')).toBe('28. Dezember 2026 – 3. Januar 2027');
  });

  it('formatiert Monat und Status', () => {
    expect(formatTripMonth('2027-04-12')).toBe('April 2027');
    expect(formatTripStatus({ kind: 'upcoming', daysUntilStart: 23 })).toBe('in 23 Tagen');
    expect(formatTripStatus({ kind: 'upcoming', daysUntilStart: 1 })).toBe('morgen');
    expect(formatTripStatus({ kind: 'running' })).toBe('läuft gerade');
    expect(formatTripStatus({ kind: 'past' })).toBe('vorbei');
  });
});
