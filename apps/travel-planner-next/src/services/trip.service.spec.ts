/**
 * Tests für den Reiseplan-Service mit nachgebautem Drizzle-Client – ohne Datenbank.
 *
 * @remarks
 * Schwerpunkt ist die Eigentümerprüfung: Jede Abfrage filtert nach der `userId`,
 * und eine Reise lässt sich nur zu einem eigenen Wishlist-Eintrag anlegen.
 *
 * @workshop next
 * @exercise next/24.1 Suchkomponente automatisiert testen\Suchfunktion testen
 */

/* Imports */
import { beforeEach, vi } from 'vitest';

import type { TripFormValues } from '@/schemas/trip.schema';

import { trips } from '@/db/drizzle/schemas/trips';
import { wishlist } from '@/db/drizzle/schemas/wishlist';
import { db, mockResults, queries, resetDb, sqlOf } from '@/test/mock-db';

import {
  createTrip,
  deleteTrip,
  getTrip,
  getTrips,
  hasTripsForWishlistEntry,
  toTrip,
  updateTrip,
} from './trip.service';

/* Mocks */
vi.mock('server-only', () => ({}));
vi.mock('@/db/drizzle/client', () => import('@/test/mock-db'));

/* Constants */
const USER_ID = 7;

/** Zeile aus dem Join von `trips` und `wishlist`. */
const TRIP_ROW = {
  id: 21,
  userId: USER_ID,
  wishlistId: 11,
  title: 'Lissabon',
  country: 'Portugal',
  tags: ['Stadt'],
  imageUrl: 'https://example.com/lissabon.jpg',
  price: 749,
  duration: 4,
  durationMax: null,
  startDate: '2027-05-01',
  endDate: '2027-05-05',
  notes: null,
};

const FORM_VALUES: TripFormValues = {
  wishlistId: 11,
  startDate: '2027-05-01',
  endDate: '2027-05-05',
  notes: undefined,
};

beforeEach(() => {
  resetDb();
});

describe('toTrip', () => {
  it('lässt leere Höchstdauer und Notizen weg', () => {
    const trip = toTrip(TRIP_ROW);

    expect(trip).not.toHaveProperty('durationMax');
    expect(trip).not.toHaveProperty('notes');
  });

  it('lehnt ungültige Datumswerte ab', () => {
    expect(() => toTrip({ ...TRIP_ROW, startDate: '01.05.2027' })).toThrow();
  });
});

describe('getTrips', () => {
  it('lädt die Reisen des Benutzers mit den Kartendaten aus der Wishlist', async () => {
    mockResults([TRIP_ROW]);

    const result = await getTrips(USER_ID);

    expect(result).toHaveLength(1);
    expect(queries[0].from).toHaveBeenCalledWith(trips);
    expect(queries[0].innerJoin).toHaveBeenCalledWith(wishlist, expect.anything());
    expect(sqlOf(queries[0], 'innerJoin')).toEqual({
      sql: '"trips"."wishlist_id" = "wishlist"."id"',
      params: [],
    });
    expect(sqlOf(queries[0])).toEqual({ sql: '"trips"."user_id" = $1', params: [USER_ID] });
  });
});

describe('getTrip', () => {
  it('liefert null für fremde Reisen', async () => {
    mockResults([]);

    await expect(getTrip(21, 8)).resolves.toBeNull();
    expect(sqlOf(queries[0])).toEqual({
      sql: '("trips"."id" = $1 and "trips"."user_id" = $2)',
      params: [21, 8],
    });
  });
});

describe('hasTripsForWishlistEntry', () => {
  it.each([
    [2, true],
    [0, false],
  ])('meldet bei %i Reisen %s', async (count, expected) => {
    mockResults([{ count }]);

    await expect(hasTripsForWishlistEntry(11, USER_ID)).resolves.toBe(expected);
  });
});

describe('createTrip', () => {
  it('legt keine Reise zu einem fremden Wishlist-Eintrag an', async () => {
    // Eigentümerprüfung findet keinen Eintrag
    mockResults([]);

    await expect(createTrip(8, FORM_VALUES)).resolves.toBeNull();
    expect(sqlOf(queries[0])).toEqual({
      sql: '("wishlist"."id" = $1 and "wishlist"."user_id" = $2)',
      params: [11, 8],
    });
    expect(db.insert).not.toHaveBeenCalled();
  });

  it('legt die Reise an und liefert sie mit Kartendaten', async () => {
    // Eigentümerprüfung, Eintragen, Reise laden
    mockResults([{ id: 11 }], [{ id: 21 }], [{ ...TRIP_ROW, notes: 'Zug ab Porto' }]);

    const trip = await createTrip(USER_ID, { ...FORM_VALUES, notes: 'Zug ab Porto' });

    expect(trip).toMatchObject({ id: 21, notes: 'Zug ab Porto' });
    expect(db.insert).toHaveBeenCalledWith(trips);
    expect(queries[1].values).toHaveBeenCalledWith({
      userId: USER_ID,
      wishlistId: 11,
      startDate: '2027-05-01',
      endDate: '2027-05-05',
      notes: 'Zug ab Porto',
    });
  });
});

describe('updateTrip', () => {
  it('schreibt geleerte Notizen als null und ändert das Ziel nicht', async () => {
    mockResults([{ id: 21 }], [TRIP_ROW]);

    await expect(updateTrip(21, USER_ID, { ...FORM_VALUES, wishlistId: 12 })).resolves.toMatchObject(
      { id: 21, wishlistId: 11 },
    );
    expect(queries[0].set).toHaveBeenCalledWith({
      startDate: '2027-05-01',
      endDate: '2027-05-05',
      notes: null,
    });
  });

  it('liefert null für fremde Reisen, ohne sie zu laden', async () => {
    mockResults([]);

    await expect(updateTrip(21, 8, FORM_VALUES)).resolves.toBeNull();
    expect(db.select).not.toHaveBeenCalled();
  });
});

describe('deleteTrip', () => {
  it.each([
    [[{ id: 21 }], true],
    [[], false],
  ])('meldet bei %j gelöschten Zeilen %s', async (removed, expected) => {
    mockResults(removed);

    await expect(deleteTrip(21, USER_ID)).resolves.toBe(expected);
    expect(sqlOf(queries[0])).toEqual({
      sql: '("trips"."id" = $1 and "trips"."user_id" = $2)',
      params: [21, USER_ID],
    });
  });
});
