/**
 * useWishlist – die Wishlist des angemeldeten Benutzers, geteilt zwischen den Seiten.
 *
 * @remarks
 * `useAsyncData` mit dem festen Key `'wishlist'`: Katalog und Wishlist-Seite
 * teilen sich dieselben Daten, `refresh()` an einer Stelle aktualisiert beide
 * (Vue: Pinia-Colada-Query mit Key `['wishlist']`).
 *
 * `useRequestFetch` schickt beim Server-Rendern das Sitzungs-Cookie der
 * Anfrage mit – ein einfaches `$fetch` täte das auf dem Server nicht. Ohne
 * Anmeldung wird nichts geladen (die Route antwortete sonst mit `401`), und
 * `watch` lädt nach Anmelden bzw. Abmelden neu.
 *
 * @returns Wishlist (leer ohne Anmeldung), Status und `refresh`
 */
export function useWishlist() {
  const { loggedIn } = useUserSession();
  const requestFetch = useRequestFetch();

  return useAsyncData(
    'wishlist',
    () => (loggedIn.value ? requestFetch('/api/wishlist') : Promise.resolve([])),
    { default: () => [], watch: [loggedIn] },
  );
}
