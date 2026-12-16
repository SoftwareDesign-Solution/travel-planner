/**
 * Tests für den Duplikat-Schutz im Wishlist-Store.
 */

/* Imports */
import { createPinia, setActivePinia } from 'pinia';

import type { Destination } from '@/schemas/destination.schema';

import { addToWishlist, toWishlistEntry } from '../services/wishlist.service';
import { useWishlistStore } from './wishlist.store';

// Nur den Serveraufruf ersetzen, die Hilfsfunktionen bleiben echt
vi.mock('../services/wishlist.service', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../services/wishlist.service')>()),
  addToWishlist: vi.fn(),
}));

/* Constants */
const destination = { id: 4, title: 'Kyoto' } as Destination;
const entry = { ...toWishlistEntry(destination, 7), id: 42 };

describe('addDestinationToWishlist', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    vi.mocked(addToWishlist).mockReset();
  });

  it('startet nicht, wenn das Reiseziel schon in der Wishlist ist', async () => {
    const store = useWishlistStore();
    store.items = [entry];

    await store.addDestinationToWishlist(destination, 7);

    expect(addToWishlist).not.toHaveBeenCalled();
    expect(store.items).toHaveLength(1);
  });

  it('startet bei einem Doppelklick nur eine Anfrage', async () => {
    const store = useWishlistStore();
    vi.mocked(addToWishlist).mockResolvedValue(entry);

    await Promise.all([
      store.addDestinationToWishlist(destination, 7),
      store.addDestinationToWishlist(destination, 7),
    ]);

    expect(addToWishlist).toHaveBeenCalledOnce();
    expect(store.items).toEqual([entry]);
  });

  it('nimmt einen vom Server gelieferten, schon bekannten Eintrag nicht doppelt auf', async () => {
    const store = useWishlistStore();
    // Gleicher Eintrag (id 42), lokal aber noch ohne Katalog-Bezug, z. B. aus einem zweiten Tab
    const known = { ...entry, destinationId: undefined };
    store.items = [known];
    vi.mocked(addToWishlist).mockResolvedValue(entry);

    await store.addDestinationToWishlist(destination, 7);

    expect(addToWishlist).toHaveBeenCalledOnce();
    expect(store.items).toHaveLength(1);
  });
});
