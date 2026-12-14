/**
 * Tests für die reinen Hilfsfunktionen des Wishlist-Service.
 */

/* Imports */
import type { Destination } from '@/schemas/destination.schema';

import { createWishlistSchema } from '@/schemas/wishlist.schema';

import { toWishlistEntry } from './wishlist.service';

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
