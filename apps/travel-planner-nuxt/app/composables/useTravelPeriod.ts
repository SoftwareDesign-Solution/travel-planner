/**
 * useTravelPeriod – Reisezeitraum des angemeldeten Benutzers.
 *
 * @remarks
 * Wie `useTrips`: fester Key, damit `refreshNuxtData('travel-period')` nach dem Speichern
 * alle Stellen aktualisiert, und `useRequestFetch` für das Sitzungs-Cookie beim
 * Server-Rendern. Der Zeitraum gilt für die KI-Vorschläge.
 *
 * @returns Zeitraum (`null`, wenn keiner festgelegt ist oder ohne Anmeldung), Status und `refresh`
 *
 * @workshop nuxt
 * @exercise nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen
 */

/* Imports */
import type { TravelPeriod } from '#shared/schemas/travel-period.schema';

export function useTravelPeriod() {
  const { loggedIn } = useUserSession();
  const requestFetch = useRequestFetch();

  return useAsyncData<TravelPeriod | null>(
    'travel-period',
    async () => (loggedIn.value ? (await requestFetch('/api/travel-period')).period : null),
    { default: () => null, watch: [loggedIn] },
  );
}
