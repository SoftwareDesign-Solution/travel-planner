/**
 * useRecentlyViewed – zuletzt geöffnete Reiseziele, geteilt zwischen den Seiten.
 *
 * @remarks
 * Die Detailseite meldet das geöffnete Reiseziel, der Katalog zeigt die
 * letzten drei. Das neueste steht vorn, jedes Reiseziel kommt nur einmal vor.
 *
 * @returns Liste der Reiseziele und `addRecentlyViewed`
 */

/* Imports */
import type { Destination } from '#shared/schemas/destination.schema';

/* State */

/** Zuletzt geöffnete Reiseziele, das neueste zuerst. */
const recentlyViewed = ref<Destination[]>([]);

/* Composable */
export function useRecentlyViewed() {
  /** Setzt ein Reiseziel an den Anfang der Liste. */
  function addRecentlyViewed(destination: Destination) {
    const others = recentlyViewed.value.filter((entry) => entry.id !== destination.id);
    recentlyViewed.value = [destination, ...others].slice(0, 3);
  }

  return { recentlyViewed, addRecentlyViewed };
}
