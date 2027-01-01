/**
 * useTrips – die Reisen des angemeldeten Benutzers, geteilt zwischen den Seiten.
 *
 * @remarks
 * Wie `useWishlist`: `useAsyncData` mit dem festen Key `'trips'`, damit
 * „Meine Reisen“ und die Wishlist (Hinweis „Geplant: …“) dieselben Daten nutzen;
 * `refreshNuxtData('trips')` aktualisiert beide. `useRequestFetch` schickt beim
 * Server-Rendern das Sitzungs-Cookie mit. Ohne Anmeldung wird nichts geladen.
 *
 * @returns Reisen (leer ohne Anmeldung), Status und `refresh`
 *
 * @workshop nuxt
 * @exercise nuxt/17.3 Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen\Reisen planen und anzeigen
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
