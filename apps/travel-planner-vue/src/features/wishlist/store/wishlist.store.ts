/**
 * Wishlist-Store – Pinia-Zustand der persönlichen Wishlist.
 *
 * @remarks
 * Setup-Store (React: Wishlist-Slice mit Redux Toolkit). Lädt die Einträge des
 * angemeldeten Benutzers, merkt neue Reiseziele vor, legt eigene Einträge an
 * (Formular „Ziel hinzufügen“), bearbeitet sie und entfernt Einträge.
 * `pendingDestinationIds` bzw. `pendingRemoveIds` enthalten Reiseziele bzw.
 * Einträge, deren Anfrage gerade läuft, damit die Buttons währenddessen
 * gesperrt sind. Wechselt oder endet die Sitzung, setzt sich der
 * Store zurück, damit kein anderer Benutzer die Einträge sieht.
 */

/* Imports */
import { defineStore } from 'pinia';
import { ref, watch } from 'vue';

import type { Destination } from '@/schemas/destination.schema';
import type { Wishlist, WishlistFormValues } from '@/schemas/wishlist.schema';

// import { useAuthStore } from '@/features/auth/store/auth.store';
import { useAuthStore } from '@/features/auth';
import { hasTripsForWishlistEntry } from '@/features/trips';
import { ApiError, toApiError } from '@/services/api-client';

import {
  addToWishlist,
  createOwnWishlistEntry,
  getWishlist,
  removeFromWishlist,
  replaceWishlistEntry,
} from '../services/wishlist.service';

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
  /** Fehler beim Anlegen eines eigenen Eintrags (Formular „Ziel hinzufügen“). */
  const createError = ref<string | null>(null);
  /** Fehler beim Bearbeiten eines Eintrags. */
  const editError = ref<string | null>(null);
  /** Fehler beim Entfernen eines Eintrags. */
  const removeError = ref<string | null>(null);
  /** Wishlist-Einträge (eigene IDs), deren Entfernen gerade läuft. */
  const pendingRemoveIds = ref<number[]>([]);

  /* Getters */

  /** Ist das Reiseziel (Katalog-ID) schon gemerkt? */
  function isInWishlist(destinationId: number): boolean {
    return items.value.some((entry) => entry.destinationId === destinationId);
  }

  /** Läuft das Hinzufügen für dieses Reiseziel gerade? */
  function isAddPending(destinationId: number): boolean {
    return pendingDestinationIds.value.includes(destinationId);
  }

  /** Läuft das Entfernen für diesen Eintrag (Wishlist-ID) gerade? */
  function isRemovePending(id: number): boolean {
    return pendingRemoveIds.value.includes(id);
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
    // Doppelte Einträge verhindern: nicht starten, wenn das Reiseziel schon gemerkt
    // ist oder gerade gespeichert wird (z. B. Doppelklick; React: `condition` im Thunk)
    if (isInWishlist(destination.id) || isAddPending(destination.id)) return;

    addError.value = null;
    pendingDestinationIds.value.push(destination.id);
    try {
      const entry = await addToWishlist(destination, userId);
      // Der Service liefert einen schon vorhandenen Eintrag zurück (z. B. aus einem
      // zweiten Tab) – nur aufnehmen, wenn er noch nicht in der Liste steht
      if (!items.value.some((item) => item.id === entry.id)) {
        items.value.push(entry);
      }
    } catch (cause) {
      addError.value = toApiError(cause).message;
    } finally {
      pendingDestinationIds.value = pendingDestinationIds.value.filter(
        (id) => id !== destination.id,
      );
    }
  }

  /** Entfernt einen Eintrag aus der Wishlist (Wishlist-ID, nicht Katalog-ID). */
  /**
   * Legt einen eigenen Eintrag an (React: Thunk `createWishlistEntry`).
   *
   * @param values - Geprüfte Formularwerte
   * @param userId - ID des angemeldeten Benutzers
   * @returns `true`, wenn der Eintrag gespeichert wurde; sonst steht der Fehler in `createError`
   */
  async function createWishlistEntry(values: WishlistFormValues, userId: number): Promise<boolean> {
    createError.value = null;
    try {
      const entry = await createOwnWishlistEntry(values, userId);
      items.value.push(entry);
      return true;
    } catch (cause) {
      createError.value = toApiError(cause).message;
      return false;
    }
  }

  /** Fehler des Formulars „Ziel hinzufügen“ zurücksetzen, z. B. beim Schließen. */
  function clearCreateError() {
    createError.value = null;
  }

  /**
   * Speichert die Formularwerte eines vorhandenen Eintrags (React: Thunk `editWishlistEntry`).
   *
   * @remarks
   * Per `PUT` mit dem vollständigen Eintrag: Eine geleerte Höchstdauer
   * (`undefined`) fällt beim Senden weg und ist danach wirklich entfernt.
   *
   * @param entry - Vorhandener Eintrag
   * @param values - Geprüfte Formularwerte
   * @returns `true`, wenn gespeichert wurde; sonst steht der Fehler in `editError`
   */
  async function editWishlistEntry(entry: Wishlist, values: WishlistFormValues): Promise<boolean> {
    editError.value = null;
    try {
      const updated = await replaceWishlistEntry({ ...entry, ...values });
      items.value = items.value.map((item) => (item.id === updated.id ? updated : item));
      return true;
    } catch (cause) {
      editError.value = toApiError(cause).message;
      return false;
    }
  }

  /** Fehler des Bearbeiten-Dialogs zurücksetzen, z. B. beim Schließen. */
  function clearEditError() {
    editError.value = null;
  }

  async function removeWishlistEntry(id: number) {
    removeError.value = null;
    pendingRemoveIds.value.push(id);
    try {
      // Ab Phase 11: Einträge mit geplanten Reisen bleiben (wie in der Lösch-Mutation)
      const existing = items.value.find((item) => item.id === id);
      if (existing && (await hasTripsForWishlistEntry(id, existing.userId))) {
        throw new ApiError('Für dieses Ziel sind noch Reisen geplant.', 409);
      }
      await removeFromWishlist(id);
      items.value = items.value.filter((entry) => entry.id !== id);
    } catch (cause) {
      removeError.value = toApiError(cause).message;
    } finally {
      pendingRemoveIds.value = pendingRemoveIds.value.filter((pendingId) => pendingId !== id);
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
    createError.value = null;
    editError.value = null;
    removeError.value = null;
    pendingRemoveIds.value = [];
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
    createError,
    editError,
    removeError,
    pendingRemoveIds,
    isInWishlist,
    isAddPending,
    isRemovePending,
    fetchWishlist,
    addDestinationToWishlist,
    createWishlistEntry,
    editWishlistEntry,
    removeWishlistEntry,
    clearAddError,
    clearCreateError,
    clearEditError,
    reset,
  };
});
