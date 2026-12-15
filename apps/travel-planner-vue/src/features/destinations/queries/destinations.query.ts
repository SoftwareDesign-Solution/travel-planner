/**
 * Pinia-Colada-Queries für Reiseziele.
 *
 * @remarks
 * Kapselt das Laden der Reiseziele für alle Komponenten: Wer
 * `useDestinationsQuery()` aufruft, teilt sich denselben Cache-Eintrag unter dem
 * Key `['destinations']` – die Daten werden nur einmal geladen, und beim
 * erneuten Öffnen der Seite sind sie sofort da. Das Laden selbst übernimmt der
 * Destination-Service; Fehler kommen als `ApiError` aus dem `apiClient`.
 *
 * @workshop vue-advanced
 */

/* Imports */
import { defineQuery } from '@pinia/colada';

import { getDestinations } from '@/features/destinations/services/destination.service';

/* Queries */

/**
 * Query für alle Reiseziele des Katalogs.
 *
 * @remarks
 * `defineQuery` statt `useQuery` direkt in der Seite: Die Query wird einmal
 * definiert und überall gleich verwendet (gleicher Key, gleiche Optionen).
 * Liefert u. a. `data`, `error`, `isPending` (erster Ladevorgang), `isLoading`
 * (jeder laufende Abruf) und `refetch` (neu laden, z. B. für „Erneut versuchen“).
 *
 * @example
 * ```ts
 * const { data: destinations, error, isPending, refetch } = useDestinationsQuery();
 * ```
 */
export const useDestinationsQuery = defineQuery({
  // Cache-Key: Mutationen können später über denselben Key invalidieren
  key: ['destinations'],
  // Ladefunktion aus dem Service; wird bei Bedarf von Pinia Colada aufgerufen
  query: getDestinations,
});
