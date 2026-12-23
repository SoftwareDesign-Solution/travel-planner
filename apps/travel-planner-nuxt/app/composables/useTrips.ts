/**
 * useTrips – die Reisen des angemeldeten Benutzers, geteilt zwischen den Seiten.
 *
 * @remarks
 * Wie `useWishlist`: `useAsyncData` mit dem festen Key `'trips'`, damit
 * „Meine Reisen“ und die Wishlist (Hinweis „Geplant: …“) dieselben Daten nutzen;
 * `refreshNuxtData('trips')` aktualisiert beide. `useRequestFetch` schickt beim
 * Server-Rendern das Sitzungs-Cookie mit. Ohne Anmeldung wird nichts geladen.
 *
 * Vue-App zum Vergleich: Pinia-Colada-Query `useTripsQuery`.
 *
 * @returns Reisen (leer ohne Anmeldung), Status und `refresh`
 */
export function useTrips() {
  const { loggedIn } = useUserSession();
  const requestFetch = useRequestFetch();

  return useAsyncData(
    'trips',
    () => (loggedIn.value ? requestFetch('/api/trips') : Promise.resolve([])),
    { default: () => [], watch: [loggedIn] },
  );
}
