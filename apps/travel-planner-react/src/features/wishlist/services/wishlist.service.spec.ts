/**
 * Tests für den Wishlist-Service (Hilfsfunktionen und Duplikat-Schutz).
 */

/* Imports */
import type { Destination } from '@/schemas/destination.schema';

import { createWishlistSchema } from '@/schemas/wishlist.schema';

import { apiClient } from '@/services/api-client';

import { addToWishlist, toWishlistEntry } from './wishlist.service';

/* Constants */
const destination: Destination = {
  id: 4,
  slug: 'kyoto-jp',
  title: 'Kyoto',
  description: 'Alte Tempel und Teehäuser.',
  country: 'Japan',
  season: 'Frühling',
  tags: ['Kultur'],
  price: 2399,
  duration: 7,
  durationMax: 10,
  imageUrl: 'https://example.com/kyoto.jpg',
  details: {
    flightTime: 'ca. 13 h',
    language: 'Japanisch',
    monthlyRatings: [2, 3, 5, 5, 4, 2, 2, 2, 3, 5, 5, 3],
    priceDescription: 'Flug und Unterkunft',
    costs: [],
    coordinates: { latitude: 35.0116, longitude: 135.7681 },
    highlights: [],
    similarDestinationIds: [],
  },
};

describe('toWishlistEntry', () => {
  it('kopiert das Reiseziel ohne id und setzt destinationId und userId', () => {
    const entry = toWishlistEntry(destination, 7);

    expect(entry).not.toHaveProperty('id');
    expect(entry.destinationId).toBe(4);
    expect(entry.userId).toBe(7);
    expect(entry.title).toBe('Kyoto');
  });

  it('erfüllt das Schema für neue Wishlist-Einträge', () => {
    expect(createWishlistSchema.safeParse(toWishlistEntry(destination, 7)).success).toBe(true);
  });
});

describe('addToWishlist', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('legt keinen zweiten Eintrag an, wenn das Reiseziel schon gemerkt ist', async () => {
    const existing = { ...toWishlistEntry(destination, 7), id: 42 };
    vi.spyOn(apiClient, 'get').mockResolvedValue({ data: [existing] });
    const post = vi.spyOn(apiClient, 'post');

    await expect(addToWishlist(destination, 7)).resolves.toEqual(existing);
    expect(post).not.toHaveBeenCalled();
  });

  it('legt einen neuen Eintrag an, wenn das Reiseziel noch fehlt', async () => {
    const created = { ...toWishlistEntry(destination, 7), id: 43 };
    vi.spyOn(apiClient, 'get').mockResolvedValue({ data: [] });
    const post = vi.spyOn(apiClient, 'post').mockResolvedValue({ data: created });

    await expect(addToWishlist(destination, 7)).resolves.toEqual(created);
    expect(post).toHaveBeenCalledOnce();
  });
});
