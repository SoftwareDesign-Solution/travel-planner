/**
 * Destination-Service – liest Reiseziele über die Mock-API.
 *
 * @remarks
 * Einzelne benannte Funktionen statt eines Service-Objekts. Reiseziele sind
 * öffentlich und nur lesbar (`/destinations*: 444`), daher gibt es keine
 * schreibenden Funktionen. Fehler kommen bereits als `ApiError` aus dem `apiClient`.
 */

/* Imports */
import type { Destination } from '@/schemas/destination.schema';

import { apiClient, ApiError } from '@/services/api-client';
import { API_ENDPOINTS } from '@/services/endpoints';

/* Functions */

/**
 * Lädt alle Reiseziele.
 *
 * @returns Liste aller Reiseziele
 */
export async function getDestinations(): Promise<Destination[]> {
  const { data } = await apiClient.get<Destination[]>(API_ENDPOINTS.destinations.list);
  return data;
}

/**
 * Lädt ein einzelnes Reiseziel.
 *
 * @param id - ID des Reiseziels
 * @returns Das Reiseziel; bei unbekannter ID wirft der `apiClient` einen `ApiError` mit Status 404
 */
export async function getDestinationById(id: number): Promise<Destination> {
  const { data } = await apiClient.get<Destination>(API_ENDPOINTS.destinations.detail(id));
  return data;
}

/**
 * Lädt ein Reiseziel über seinen Slug (für die Detailseite).
 *
 * @param slug - URL-Kennung, z. B. „lissabon-pt“
 * @returns Das Reiseziel; ohne Treffer wird ein `ApiError` mit Status 404 geworfen
 */
export async function getDestinationBySlug(slug: string): Promise<Destination> {
  // json-server filtert über Query-Parameter und liefert immer eine Liste
  const { data } = await apiClient.get<Destination[]>(API_ENDPOINTS.destinations.list, {
    params: { slug },
  });

  const [destination] = data;
  if (!destination) {
    throw new ApiError('Der Eintrag wurde nicht gefunden.', 404);
  }

  return destination;
}
