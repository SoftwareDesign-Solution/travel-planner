/**
 * MSW-Handler für Storybook – simulieren die Mock-API im Browser.
 *
 * @remarks
 * Die URLs entstehen aus `API_BASE_URL` und `API_ENDPOINTS` wie im `apiClient`,
 * damit Handler und App nicht auseinanderlaufen. Stories ergänzen oder
 * überschreiben diese Handler in `beforeEach` per `msw.use(...)`
 * (z. B. für Fehler oder lange Ladezeiten).
 *
 * @workshop storybook-react
 * @chapter storybook-react mocks/msw
 */

/* Imports */
import { http, HttpResponse } from 'msw';

import { API_BASE_URL } from '@/services/api-client';
import { API_ENDPOINTS } from '@/services/endpoints';

import { mockDestinations } from './destinations';

/* Constants */

/** Vollständige URL der Reiseziel-Liste, z. B. `http://localhost:3001/destinations`. */
export const destinationsUrl = `${API_BASE_URL}${API_ENDPOINTS.destinations.list}`;

/* Handlers */

/** Erfolgreicher Abruf aller Reiseziele. */
export const destinationHandlers = [
  http.get(destinationsUrl, () => HttpResponse.json(mockDestinations)),
];
