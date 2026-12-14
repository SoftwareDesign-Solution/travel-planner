/**
 * Tests für den Duplikat-Schutz im Wishlist-Slice.
 */

/* Imports */
import { configureStore } from '@reduxjs/toolkit';

import type { Destination } from '@/schemas/destination.schema';

import { rootReducer } from '@/app/store';
import { apiClient } from '@/services/api-client';

import { toWishlistEntry } from '../services/wishlist.service';
import {
  addDestinationToWishlist,
  editWishlistEntry,
  fetchWishlist,
  selectWishlistItems,
} from './wishlist.slice';

/* Constants */
const destination = { id: 4, title: 'Kyoto' } as Destination;

describe('addDestinationToWishlist', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('startet nicht, wenn das Reiseziel schon in der Wishlist ist', async () => {
    const store = configureStore({ reducer: rootReducer });
    const entry = { ...toWishlistEntry(destination, 7), id: 42 };
    store.dispatch(fetchWishlist.fulfilled([entry], 'test', 7));
    const post = vi.spyOn(apiClient, 'post');

    const result = await store.dispatch(addDestinationToWishlist({ destination, userId: 7 }));

    // Von `condition` abgebrochen: abgelehnt, ohne Anfrage an den Server
    expect(addDestinationToWishlist.rejected.match(result)).toBe(true);
    expect(post).not.toHaveBeenCalled();
    expect(selectWishlistItems(store.getState())).toHaveLength(1);
  });

  it('nimmt einen vom Server gelieferten, schon bekannten Eintrag nicht doppelt auf', () => {
    const store = configureStore({ reducer: rootReducer });
    const entry = { ...toWishlistEntry(destination, 7), id: 42 };
    store.dispatch(fetchWishlist.fulfilled([entry], 'test', 7));

    store.dispatch(
      addDestinationToWishlist.fulfilled(entry, 'test', { destination, userId: 7 }),
    );

    expect(selectWishlistItems(store.getState())).toHaveLength(1);
  });
});

describe('editWishlistEntry', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('ersetzt den Eintrag per PUT und entfernt eine geleerte Höchstdauer', async () => {
    const store = configureStore({ reducer: rootReducer });
    // Eigener Eintrag mit allen Pflichtfeldern (ohne slug und details)
    const entry = {
      id: 42,
      userId: 7,
      title: 'Gardasee',
      country: 'Italien',
      description: 'Segeln, Radfahren und Eis.',
      season: 'Sommer' as const,
      tags: ['See'],
      price: 690,
      duration: 7,
      durationMax: 10,
      imageUrl: 'https://example.com/garda.jpg',
    };
    store.dispatch(fetchWishlist.fulfilled([entry], 'test', 7));
    const put = vi
      .spyOn(apiClient, 'put')
      // Server-Antwort wie json-server: der gesendete Body als JSON
      .mockImplementation(async (_url, body) => ({ data: JSON.parse(JSON.stringify(body)) }));

    const { id: _id, userId: _userId, ...values } = entry;
    await store.dispatch(
      editWishlistEntry({ entry, values: { ...values, price: 999, durationMax: undefined } }),
    );

    // JSON.stringify lässt `undefined` weg – genau das passiert beim Senden
    const sent = JSON.parse(JSON.stringify(put.mock.calls[0]?.[1]));
    expect(sent).not.toHaveProperty('durationMax');
    const [saved] = selectWishlistItems(store.getState());
    expect(saved?.price).toBe(999);
    expect(saved).not.toHaveProperty('durationMax');
  });
});
