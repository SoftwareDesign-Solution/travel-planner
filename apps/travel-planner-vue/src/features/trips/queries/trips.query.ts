/**
 * Pinia-Colada-Query für die geplanten Reisen.
 *
 * @remarks
 * Aufbau wie `wishlist.query.ts`: Seite „Meine Reisen“ und Wishlist teilen sich
 * denselben Cache-Eintrag unter `['trips', userId]`. Der Benutzer steckt im Key,
 * damit nach einem Benutzerwechsel nie die Reisen des vorherigen Benutzers
 * erscheinen. Ohne Anmeldung ist die Query abgeschaltet (`enabled`).
 *
 * @workshop vue-advanced
 */

/* Imports */
import { useQuery } from '@pinia/colada';

import { useAuthStore } from '@/features/auth';

import { getTrips } from '../services/trip.service';

/* Functions */

/**
 * Cache-Key der Reisen eines Benutzers.
 *
 * @param userId - ID des angemeldeten Benutzers
 * @returns Key für `useQuery` und den Query-Cache (`setQueryData`, `invalidateQueries`)
 */
export function tripsKey(userId: number) {
  return ['trips', userId] as const;
}

/* Queries */

/**
 * Query für die Reisen des angemeldeten Benutzers.
 *
 * @returns Pinia-Colada-Query mit `data` (Reisen), `error`, `isPending` (erstes
 * Laden) und `refetch`
 */
export function useTripsQuery() {
  const authStore = useAuthStore();

  return useQuery({
    key: () => tripsKey(authStore.currentUser?.id ?? 0),
    // Vorher: `authStore.currentUser!.id` – `enabled` verhindert den Aufruf ohne Anmeldung,
    // TypeScript weiß das aber nicht
    // query: () => getTrips(authStore.currentUser!.id),
    query: () => {
      const user = authStore.currentUser;
      if (!user) throw new Error('Nicht angemeldet.');
      return getTrips(user.id);
    },
    enabled: () => authStore.currentUser !== null,
  });
}
