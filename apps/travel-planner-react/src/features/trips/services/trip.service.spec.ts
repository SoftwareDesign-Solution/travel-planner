/**
 * Tests für den Trip-Service (Eigentümerprüfung und Kopie der Kartendaten).
 */

/* Imports */
import type { Wishlist } from '@/schemas/wishlist.schema';

import { createTripSchema } from '@/schemas/trip.schema';
import { apiClient, ApiError } from '@/services/api-client';

import {
  createTrip,
  getTrip,
  getTrips,
  hasTripsForWishlistEntry,
  toTrip,
  WISHLIST_ENTRY_NOT_FOUND,
} from './trip.service';

/* Constants */
const entry: Wishlist = {
  id: 3,
  userId: 7,
  destinationId: 1,
  slug: 'lissabon-pt',
  title: 'Lissabon',
  country: 'Portugal',
  description: 'Altstadt, Tram und Atlantik.',
  season: 'Frühling',
  tags: ['Städtereise'],
  price: 749,
  duration: 5,
  imageUrl: 'https://example.com/lissabon.jpg',
};

const values = { wishlistId: 3, startDate: '2027-04-12', endDate: '2027-04-17', notes: undefined };

describe('toTrip', () => {
  it('kopiert die Kartendaten und erfüllt das Schema für neue Reisen', () => {
    const trip = toTrip(entry, values);

    expect(trip).toMatchObject({ userId: 7, wishlistId: 3, title: 'Lissabon', price: 749 });
    expect(trip).not.toHaveProperty('description');
    expect(createTripSchema.safeParse(trip).success).toBe(true);
  });
});

describe('Trip-Service', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('liefert eine leere Liste, solange json-server-auth mit 403 antwortet', async () => {
    vi.spyOn(apiClient, 'get').mockRejectedValue(new ApiError('Verboten', 403));

    await expect(getTrips(7)).resolves.toEqual([]);
    await expect(hasTripsForWishlistEntry(3, 7)).resolves.toBe(false);
  });

  it('behandelt eine fremde Reise wie eine nicht vorhandene', async () => {
    vi.spyOn(apiClient, 'get').mockRejectedValue(new ApiError('Verboten', 403));

    await expect(getTrip(99)).resolves.toBeNull();
  });

  it('legt keine Reise an, wenn der Wishlist-Eintrag nicht dem Benutzer gehört', async () => {
    vi.spyOn(apiClient, 'get').mockRejectedValue(new ApiError('Verboten', 403));
    const post = vi.spyOn(apiClient, 'post');

    // Vorher: `.rejects.toThrow(WISHLIST_ENTRY_NOT_FOUND)` – Vitest 5 liest die Meldung der
    // eigenen Fehlerklasse dabei nicht (Meldung „''“); Meldung und Status direkt prüfen
    // await expect(createTrip(values)).rejects.toThrow(WISHLIST_ENTRY_NOT_FOUND);
    await expect(createTrip(values)).rejects.toMatchObject({
      message: WISHLIST_ENTRY_NOT_FOUND,
      status: 404,
    });
    expect(post).not.toHaveBeenCalled();
  });

  it('lädt den Wishlist-Eintrag selbst und legt die Reise mit dessen Kartendaten an', async () => {
    const get = vi.spyOn(apiClient, 'get').mockResolvedValue({ data: entry });
    const post = vi
      .spyOn(apiClient, 'post')
      .mockImplementation((_url, body) =>
        Promise.resolve({ data: { ...(body as object), id: 1 } }),
      );

    await expect(createTrip(values)).resolves.toMatchObject({ id: 1, title: 'Lissabon' });
    expect(get).toHaveBeenCalledWith('/wishlist/3');
    expect(post).toHaveBeenCalledWith('/trips', toTrip(entry, values));
  });
});
