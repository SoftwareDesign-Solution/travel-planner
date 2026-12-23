/**
 * Pinia-Colada-Query für die persönliche Wishlist.
 *
 * @remarks
 * Advanced-Variante zum Wishlist-Store: Katalog und Wishlist-Seite teilen sich
 * denselben Cache-Eintrag unter `['wishlist', userId]`. Der Benutzer steckt im
 * Key, damit nach einem Benutzerwechsel nie die Einträge des vorherigen Benutzers
 * erscheinen. Ohne Anmeldung ist die Query abgeschaltet (`enabled`). Die
 * Mutationen in `wishlist.mutations.ts` schreiben ihr Ergebnis direkt in diesen
 * Eintrag und lassen ihn danach neu laden.
 *
 * @workshop vue-advanced
 */

/* Imports */
import { useQuery } from '@pinia/colada';

import { useAuthStore } from '@/features/auth';

import { getWishlist } from '../services/wishlist.service';

/* Functions */

/**
 * Cache-Key der Wishlist eines Benutzers.
 *
 * @param userId - ID des angemeldeten Benutzers
 * @returns Key für `useQuery` und den Query-Cache (`setQueryData`, `invalidateQueries`)
 */
export function wishlistKey(userId: number) {
  return ['wishlist', userId] as const;
}

/* Queries */

/**
 * Query für die Wishlist des angemeldeten Benutzers.
 *
 * @returns Pinia-Colada-Query mit `data` (Einträge), `error`, `isPending`
 * (erstes Laden) und `refetch`
 */
export function useWishlistQuery() {
  const authStore = useAuthStore();

  return useQuery({
    // Key als Funktion: wechselt der Benutzer, lädt die Query für den neuen Key
    key: () => wishlistKey(authStore.currentUser?.id ?? 0),
    // Vorher: `authStore.currentUser!.id` – `enabled` verhindert den Aufruf ohne Anmeldung,
    // TypeScript weiß das aber nicht
    // query: () => getWishlist(authStore.currentUser!.id),
    query: () => {
      const user = authStore.currentUser;
      if (!user) throw new Error('Nicht angemeldet.');
      return getWishlist(user.id);
    },
    enabled: () => authStore.currentUser !== null,
  });
}
