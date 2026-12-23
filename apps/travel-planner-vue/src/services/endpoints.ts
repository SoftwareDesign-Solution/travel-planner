/**
 * API_ENDPOINTS – zentrale Pfade der Mock-API für alle Feature-Services.
 *
 * @remarks
 * Pfade sind relativ zur Basis-URL des `apiClient` (`api-client.ts`). Services bauen keine
 * URLs selbst zusammen, sondern nutzen ausschließlich diese Konstanten. Die
 * Auth-Pfade stellt json-server-auth bereit; sie werden ab Phase 8 genutzt.
 */

/* Constants */

/** Endpunkte der Mock-API (json-server-auth). */
export const API_ENDPOINTS = {
  destinations: {
    /** Liste aller Reiseziele (öffentlich lesbar). */
    list: '/destinations',
    /** Einzelnes Reiseziel. */
    detail: (id: number) => `/destinations/${id}`,
  },
  wishlist: {
    /** Wishlist-Einträge (nur mit Login). */
    list: '/wishlist',
    /** Einzelner Wishlist-Eintrag. */
    detail: (id: number) => `/wishlist/${id}`,
  },
  trips: {
    /** Geplante Reisen (nur mit Login). */
    list: '/trips',
    /** Einzelne Reise. */
    detail: (id: number) => `/trips/${id}`,
  },
  auth: {
    /** Anmeldung, liefert `accessToken` und `user`. */
    login: '/login',
    /** Registrierung, liefert `accessToken` und `user`. */
    register: '/register',
  },
} as const;
