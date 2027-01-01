/**
 * Tests für den Reisezeitraum-Service mit nachgebautem Drizzle-Client – ohne Datenbank.
 *
 * @workshop next
 * @exercise next/24.1 Suchkomponente automatisiert testen\Suchfunktion testen
 */

/* Imports */
import { beforeEach, vi } from 'vitest';

import { users } from '@/db/drizzle/schemas/users';
import { db, mockResults, queries, resetDb, sqlOf } from '@/test/mock-db';

import { getTravelPeriod, saveTravelPeriod } from './travel-period.service';

/* Mocks */
vi.mock('server-only', () => ({}));
vi.mock('@/db/drizzle/client', () => import('@/test/mock-db'));

/* Constants */
const USER_ID = 7;
const PERIOD = { startDate: '2027-05-01', endDate: '2027-05-14' };

beforeEach(() => {
  resetDb();
});

describe('getTravelPeriod', () => {
  it('liest den Zeitraum aus der Zeile des Benutzers', async () => {
    mockResults([PERIOD]);

    await expect(getTravelPeriod(USER_ID)).resolves.toEqual(PERIOD);
    expect(queries[0].from).toHaveBeenCalledWith(users);
    expect(sqlOf(queries[0])).toEqual({ sql: '"users"."id" = $1', params: [USER_ID] });
  });

  it.each([
    ['ohne Benutzer', []],
    ['ohne Zeitraum', [{ startDate: null, endDate: null }]],
    ['mit halbem Zeitraum', [{ startDate: '2027-05-01', endDate: null }]],
  ])('liefert null %s', async (_, rows) => {
    mockResults(rows);

    await expect(getTravelPeriod(USER_ID)).resolves.toBeNull();
  });
});

describe('saveTravelPeriod', () => {
  it('speichert beide Tage', async () => {
    await saveTravelPeriod(USER_ID, PERIOD);

    expect(db.update).toHaveBeenCalledWith(users);
    expect(queries[0].set).toHaveBeenCalledWith({
      travelStartDate: '2027-05-01',
      travelEndDate: '2027-05-14',
    });
    expect(sqlOf(queries[0])).toEqual({ sql: '"users"."id" = $1', params: [USER_ID] });
  });

  it('entfernt den Zeitraum mit null', async () => {
    await saveTravelPeriod(USER_ID, null);

    expect(queries[0].set).toHaveBeenCalledWith({ travelStartDate: null, travelEndDate: null });
  });
});
