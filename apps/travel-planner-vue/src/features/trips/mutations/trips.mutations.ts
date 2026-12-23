/**
 * Pinia-Colada-Mutations für die Reisen (Planen, Bearbeiten, Löschen).
 *
 * @remarks
 * Aufbau wie `wishlist.mutations.ts`: Nach Erfolg schreibt die Mutation das
 * Ergebnis sofort in den Cache der Trips-Query (`setQueryData`) und lässt ihn
 * danach neu laden (`invalidateQueries`). Beim Löschen merkt sich die Composable
 * die IDs laufender Anfragen und bietet `isPending(id)`.
 *
 * @workshop vue-advanced
 */

/* Imports */
import { useMutation, useQueryCache } from '@pinia/colada';
import { ref } from 'vue';

import type { Trip, TripFormValues } from '@/schemas/trip.schema';

import { tripsKey } from '../queries/trips.query';
import { createTrip, deleteTrip, updateTrip } from '../services/trip.service';

/* Interfaces / Types */

/** Variablen der Mutation „Reise bearbeiten“. */
export interface EditTripVariables {
  /** Vorhandene Reise (enthält auch die `userId` für den Cache-Key). */
  trip: Trip;
  /** Geprüfte Formularwerte. */
  values: TripFormValues;
}

/** Variablen der Mutation „Reise löschen“. */
export interface RemoveTripVariables {
  /** ID der Reise. */
  id: number;
  /** ID des angemeldeten Benutzers, für den Cache-Key. */
  userId: number;
}

/* Mutations */

/**
 * Mutation „Reise planen“.
 *
 * @remarks
 * Der Service prüft vorher, dass der Wishlist-Eintrag dem Benutzer gehört.
 *
 * @returns Pinia-Colada-Mutation; `mutateAsync(values)` legt die Reise an,
 * `error` enthält einen Fehler vom Server, `reset()` setzt ihn zurück
 */
export function usePlanTripMutation() {
  const queryCache = useQueryCache();

  return useMutation({
    mutation: (values: TripFormValues) => createTrip(values),
    onSuccess: (trip) => {
      queryCache.setQueryData<Trip[]>(tripsKey(trip.userId), (items = []) => [...items, trip]);
    },
    onSettled: (trip) => {
      if (trip) void queryCache.invalidateQueries({ key: tripsKey(trip.userId) });
    },
  });
}

/**
 * Mutation „Reise bearbeiten“: speichert Zeitraum und Notizen.
 *
 * @returns Pinia-Colada-Mutation; `mutateAsync({ trip, values })` speichert,
 * `error` enthält einen Fehler vom Server, `reset()` setzt ihn zurück
 */
export function useEditTripMutation() {
  const queryCache = useQueryCache();

  return useMutation({
    mutation: ({ trip, values }: EditTripVariables) => updateTrip(trip, values),
    onSuccess: (updated) => {
      queryCache.setQueryData<Trip[]>(tripsKey(updated.userId), (items = []) =>
        items.map((item) => (item.id === updated.id ? updated : item)),
      );
    },
    onSettled: (_data, _error, { trip }) => {
      void queryCache.invalidateQueries({ key: tripsKey(trip.userId) });
    },
  });
}

/**
 * Mutation „Reise löschen“; das Ziel bleibt in der Wishlist.
 *
 * @returns Pinia-Colada-Mutation; `mutate({ id, userId })` löscht,
 * `isPending(id)` meldet laufende Anfragen je Reise
 */
export function useRemoveTripMutation() {
  const queryCache = useQueryCache();
  /** Reisen, deren Löschen gerade läuft. */
  const pendingIds = ref<number[]>([]);

  const mutation = useMutation({
    mutation: ({ id }: RemoveTripVariables) => deleteTrip(id),
    onMutate: ({ id }) => {
      pendingIds.value = [...pendingIds.value, id];
    },
    onSuccess: (_data, { id, userId }) => {
      queryCache.setQueryData<Trip[]>(tripsKey(userId), (items = []) =>
        items.filter((item) => item.id !== id),
      );
    },
    onSettled: (_data, _error, { id, userId }) => {
      pendingIds.value = pendingIds.value.filter((pendingId) => pendingId !== id);
      void queryCache.invalidateQueries({ key: tripsKey(userId) });
    },
  });

  /** Läuft das Löschen für diese Reise gerade? */
  function isPending(id: number): boolean {
    return pendingIds.value.includes(id);
  }

  return { ...mutation, isPending };
}
