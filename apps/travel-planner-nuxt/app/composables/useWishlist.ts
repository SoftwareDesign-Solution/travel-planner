/**
 * useWishlist – die Wishlist, geteilt zwischen allen Seiten.
 *
 * @remarks
 * Der feste Key `'wishlist'` sorgt dafür, dass Katalog, Detailseite und Wishlist-Seite
 * dieselben Daten verwenden. `refresh()` oder `refreshNuxtData('wishlist')` an einer
 * Stelle aktualisiert alle.
 *
 * @workshop nuxt
 * @exercise nuxt/13.1 Wishlist nach Änderungen aktualisieren\Wishlist gemeinsam nutzen
 */

/**
 * @returns Wishlist (leer ohne Daten), Status und `refresh`
 */
export function useWishlist() {
  /** @exercise-begin nuxt/17.1 Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen\Wishlist absichern */
  /** @solution-start */
  const { loggedIn } = useUserSession();
  // Schickt beim Server-Rendern das Sitzungs-Cookie der Anfrage mit; $fetch täte das nicht
  const requestFetch = useRequestFetch();

  return useAsyncData(
    'wishlist',
    () => (loggedIn.value ? requestFetch('/api/wishlist') : Promise.resolve([])),
    // Nach dem An- und Abmelden neu laden
    { default: () => [], watch: [loggedIn] },
  );
  /** @solution-end */
  /** @exercise-starter
  return useAsyncData('wishlist', () => $fetch('/api/wishlist'), { default: () => [] });
  */
  /** @exercise-end */
}
