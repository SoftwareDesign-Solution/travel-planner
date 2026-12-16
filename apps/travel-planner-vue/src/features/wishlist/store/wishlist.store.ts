/**
 * Wishlist-Store – Pinia-Zustand der persönlichen Wishlist.
 *
 * @remarks
 * Setup-Store (React: Wishlist-Slice mit Redux Toolkit). Lädt die Einträge des
 * angemeldeten Benutzers und merkt neue Reiseziele vor. `pendingDestinationIds`
 * enthält Reiseziele, deren Hinzufügen gerade läuft, damit der Button
 * währenddessen gesperrt ist. Wechselt oder endet die Sitzung, setzt sich der
 * Store zurück, damit kein anderer Benutzer die Einträge sieht.
 */

/* Imports */
import { defineStore } from 'pinia';
import { ref, watch } from 'vue';

import type { Destination } from '@/schemas/destination.schema';
import type { Wishlist } from '@/schemas/wishlist.schema';

// import { useAuthStore } from '@/features/auth/store/auth.store';
import { useAuthStore } from '@/features/auth';
import { toApiError } from '@/services/api-client';

import { addToWishlist, getWishlist } from '../services/wishlist.service';

/* Interfaces / Types */

/** Ladestatus der Wishlist. */
export type WishlistStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

/* Store */

/** Persönliche Wishlist; in Komponenten über `useWishlistStore()` nutzbar. */
export const useWishlistStore = defineStore('wishlist', () => {
  /* Composables */
  const authStore = useAuthStore();

  /* State */
  const items = ref<Wishlist[]>([]);
  const status = ref<WishlistStatus>('idle');
  /** Fehler beim Laden der Wishlist. */
  const error = ref<string | null>(null);
  /** Fehler beim Merken eines Reiseziels (getrennt, damit er keinen Ladefehler vortäuscht). */
  const addError = ref<string | null>(null);
  /** Reiseziele (Katalog-IDs), deren Hinzufügen gerade läuft. */
  const pendingDestinationIds = ref<number[]>([]);

  /* Getters */

  /** Ist das Reiseziel (Katalog-ID) schon gemerkt? */
  function isInWishlist(destinationId: number): boolean {
    return items.value.some((entry) => entry.destinationId === destinationId);
  }

  /** Läuft das Hinzufügen für dieses Reiseziel gerade? */
  function isAddPending(destinationId: number): boolean {
    return pendingDestinationIds.value.includes(destinationId);
  }

  /* Actions */

  /** Lädt die Wishlist des angemeldeten Benutzers. */
  async function fetchWishlist(userId: number) {
    status.value = 'loading';
    error.value = null;
    try {
      items.value = await getWishlist(userId);
      status.value = 'succeeded';
    } catch (cause) {
      status.value = 'failed';
      error.value = toApiError(cause).message;
    }
  }

  /** Merkt ein Reiseziel in der Wishlist. */
  async function addDestinationToWishlist(destination: Destination, userId: number) {
    addError.value = null;
    pendingDestinationIds.value.push(destination.id);
    try {
      items.value.push(await addToWishlist(destination, userId));
    } catch (cause) {
      addError.value = toApiError(cause).message;
    } finally {
      pendingDestinationIds.value = pendingDestinationIds.value.filter(
        (id) => id !== destination.id,
      );
    }
  }

  /** Entfernt die Fehlermeldung vom Merken. */
  function clearAddError() {
    addError.value = null;
  }

  /** Setzt den Store auf den Anfangszustand (Setup-Stores haben kein `$reset`). */
  function reset() {
    items.value = [];
    status.value = 'idle';
    error.value = null;
    addError.value = null;
    pendingDestinationIds.value = [];
  }

  /* Watchers */
  // Abmelden oder Benutzerwechsel: alles verwerfen (React: `loggedOut` im Slice)
  watch(
    () => authStore.currentUser?.id,
    () => reset(),
  );

  return {
    items,
    status,
    error,
    addError,
    pendingDestinationIds,
    isInWishlist,
    isAddPending,
    fetchWishlist,
    addDestinationToWishlist,
    clearAddError,
    reset,
  };
});
