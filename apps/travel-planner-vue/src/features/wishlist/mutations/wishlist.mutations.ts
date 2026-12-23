/**
 * Pinia-Colada-Mutations für die Wishlist (Hinzufügen, Entfernen).
 *
 * @remarks
 * Kapseln die Anfragen an den Wishlist-Service mit `useMutation`: Fehlerzustand
 * (`error`) liefert Pinia Colada. Nach Erfolg schreibt die Mutation das Ergebnis
 * sofort in den Cache der Wishlist-Query (`setQueryData`, Karten zeigen den neuen
 * Stand ohne Warten) und lässt den Eintrag danach neu laden (`invalidateQueries`),
 * damit Cache und Server übereinstimmen. Basics-Variante: die Aktionen
 * `addDestinationToWishlist` und `removeWishlistEntry` des Wishlist-Stores.
 *
 * Ab Phase 11 lässt sich ein Eintrag mit geplanten Reisen nicht löschen: Die
 * Lösch-Mutation fragt vorher die Reisen ab und merkt sich in `failedId`, zu
 * welchem Eintrag der Fehler gehört (Meldung in der Karte).
 *
 * Eine Mutation hat nur einen Ladezustand (`isLoading`), es können aber mehrere
 * Karten gleichzeitig speichern. Deshalb merkt sich jede Composable die IDs, für
 * die gerade eine Anfrage läuft (`onMutate`/`onSettled`), und bietet `isPending(id)`.
 *
 * @workshop vue-advanced
 */

/* Imports */
import { useMutation, useQueryCache } from '@pinia/colada';
import { ref } from 'vue';

import type { Destination } from '@/schemas/destination.schema';
import type { Wishlist, WishlistFormValues } from '@/schemas/wishlist.schema';

import { hasTripsForWishlistEntry } from '@/features/trips';
import { ApiError } from '@/services/api-client';

import { wishlistKey } from '../queries/wishlist.query';
import {
  addToWishlist,
  createOwnWishlistEntry,
  removeFromWishlist,
  replaceWishlistEntry,
} from '../services/wishlist.service';

/* Interfaces / Types */

/** Variablen der Mutation „Zur Wishlist“. */
export interface AddToWishlistVariables {
  /** Reiseziel aus dem Katalog. */
  destination: Destination;
  /** ID des angemeldeten Benutzers. */
  userId: number;
}

/** Variablen der Mutation „Ziel hinzufügen“. */
export interface CreateWishlistEntryVariables {
  /** Geprüfte Formularwerte. */
  values: WishlistFormValues;
  /** ID des angemeldeten Benutzers. */
  userId: number;
}

/** Variablen der Mutation „Bearbeiten“. */
export interface EditWishlistEntryVariables {
  /** Vorhandener Eintrag (enthält auch die `userId` für den Cache-Key). */
  entry: Wishlist;
  /** Geprüfte Formularwerte. */
  values: WishlistFormValues;
}

/** Variablen der Mutation „Löschen“. */
export interface RemoveFromWishlistVariables {
  /** ID des Wishlist-Eintrags (nicht die Katalog-ID). */
  id: number;
  /** ID des angemeldeten Benutzers, für den Cache-Key. */
  userId: number;
}

/* Constants */

/** Meldung, wenn für einen Eintrag noch Reisen geplant sind. */
export const WISHLIST_ENTRY_HAS_TRIPS = 'Für dieses Ziel sind noch Reisen geplant.';

/* Mutations */

/**
 * Mutation „Zur Wishlist“.
 *
 * @returns Pinia-Colada-Mutation; `mutate({ destination, userId })` merkt das
 * Reiseziel, `isPending(destinationId)` meldet laufende Anfragen je Reiseziel
 */
export function useAddToWishlistMutation() {
  const queryCache = useQueryCache();
  /** Katalog-IDs, deren Hinzufügen gerade läuft. */
  const pendingIds = ref<number[]>([]);

  const mutation = useMutation({
    mutation: ({ destination, userId }: AddToWishlistVariables) =>
      addToWishlist(destination, userId),
    onMutate: ({ destination }) => {
      pendingIds.value = [...pendingIds.value, destination.id];
    },
    onSuccess: (entry, { userId }) => {
      // Der Service liefert bei einem Duplikat den vorhandenen Eintrag – nur einmal aufnehmen
      queryCache.setQueryData<Wishlist[]>(wishlistKey(userId), (items = []) =>
        items.some((item) => item.id === entry.id) ? items : [...items, entry],
      );
    },
    onSettled: (_data, _error, { destination, userId }) => {
      pendingIds.value = pendingIds.value.filter((id) => id !== destination.id);
      void queryCache.invalidateQueries({ key: wishlistKey(userId) });
    },
  });

  /** Läuft das Hinzufügen für dieses Reiseziel (Katalog-ID) gerade? */
  function isPending(destinationId: number): boolean {
    return pendingIds.value.includes(destinationId);
  }

  return { ...mutation, isPending };
}

/**
 * Mutation „Ziel hinzufügen“: legt einen eigenen Eintrag ohne Katalog-Bezug an.
 *
 * @returns Pinia-Colada-Mutation; `mutateAsync({ values, userId })` speichert den
 * Eintrag, `error` enthält einen Fehler vom Server, `reset()` setzt ihn zurück
 */
export function useCreateWishlistEntryMutation() {
  const queryCache = useQueryCache();

  return useMutation({
    mutation: ({ values, userId }: CreateWishlistEntryVariables) =>
      createOwnWishlistEntry(values, userId),
    onSuccess: (entry, { userId }) => {
      // Neuen Eintrag sofort in die geladene Wishlist übernehmen
      queryCache.setQueryData<Wishlist[]>(wishlistKey(userId), (items = []) => [...items, entry]);
    },
    onSettled: (_data, _error, { userId }) => {
      void queryCache.invalidateQueries({ key: wishlistKey(userId) });
    },
  });
}

/**
 * Mutation „Bearbeiten“: speichert die Formularwerte eines vorhandenen Eintrags.
 *
 * @remarks
 * Per `PUT` mit dem vollständigen Eintrag (`replaceWishlistEntry`), damit eine
 * geleerte Höchstdauer wirklich entfällt (siehe WORKSHOP-THEMEN „PATCH oder PUT“).
 *
 * @returns Pinia-Colada-Mutation; `mutateAsync({ entry, values })` speichert,
 * `error` enthält einen Fehler vom Server, `reset()` setzt ihn zurück
 */
export function useEditWishlistEntryMutation() {
  const queryCache = useQueryCache();

  return useMutation({
    mutation: ({ entry, values }: EditWishlistEntryVariables) =>
      replaceWishlistEntry({ ...entry, ...values }),
    onSuccess: (updated) => {
      // Geänderten Eintrag sofort in der geladenen Wishlist ersetzen
      queryCache.setQueryData<Wishlist[]>(wishlistKey(updated.userId), (items = []) =>
        items.map((item) => (item.id === updated.id ? updated : item)),
      );
    },
    onSettled: (_data, _error, { entry }) => {
      void queryCache.invalidateQueries({ key: wishlistKey(entry.userId) });
    },
  });
}

/**
 * Mutation „Löschen“ eines Wishlist-Eintrags.
 *
 * @returns Pinia-Colada-Mutation; `mutate({ id, userId })` entfernt den Eintrag,
 * `isPending(id)` meldet laufende Anfragen je Eintrag, `failedId` den Eintrag
 * zum letzten Fehler
 */
export function useRemoveFromWishlistMutation() {
  const queryCache = useQueryCache();
  /** Wishlist-IDs, deren Entfernen gerade läuft. */
  const pendingIds = ref<number[]>([]);
  /** Eintrag, zu dem der letzte Fehler gehört (Meldung in der Karte). */
  const failedId = ref<number | null>(null);

  const mutation = useMutation({
    // Vor Phase 11: direkt löschen
    // mutation: ({ id }: RemoveFromWishlistVariables) => removeFromWishlist(id),
    // Ab Phase 11: Einträge mit geplanten Reisen bleiben (wie 409 in Next.js/Nuxt)
    mutation: async ({ id, userId }: RemoveFromWishlistVariables) => {
      if (await hasTripsForWishlistEntry(id, userId)) {
        throw new ApiError(WISHLIST_ENTRY_HAS_TRIPS, 409);
      }
      await removeFromWishlist(id);
    },
    onMutate: ({ id }) => {
      failedId.value = null;
      pendingIds.value = [...pendingIds.value, id];
    },
    onError: (_error, { id }) => {
      failedId.value = id;
    },
    onSuccess: (_data, { id, userId }) => {
      queryCache.setQueryData<Wishlist[]>(wishlistKey(userId), (items = []) =>
        items.filter((item) => item.id !== id),
      );
    },
    onSettled: (_data, _error, { id, userId }) => {
      pendingIds.value = pendingIds.value.filter((pendingId) => pendingId !== id);
      void queryCache.invalidateQueries({ key: wishlistKey(userId) });
    },
  });

  /** Läuft das Entfernen für diesen Eintrag (Wishlist-ID) gerade? */
  function isPending(id: number): boolean {
    return pendingIds.value.includes(id);
  }

  return { ...mutation, isPending, failedId };
}
