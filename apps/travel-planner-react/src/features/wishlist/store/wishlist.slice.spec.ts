/**
 * Tests für den Duplikat-Schutz im Wishlist-Slice.
 */

/* Imports */
import { configureStore } from '@reduxjs/toolkit';

import type { Destination } from '@/schemas/destination.schema';

import { rootReducer } from '@/app/store';
import { apiClient } from '@/services/api-client';

import { toWishlistEntry } from '../services/wishlist.service';
import { addDestinationToWishlist, fetchWishlist, selectWishlistItems } from './wishlist.slice';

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
