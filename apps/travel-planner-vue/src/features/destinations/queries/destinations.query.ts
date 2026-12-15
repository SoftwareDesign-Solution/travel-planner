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
import { defineQuery, useQuery } from '@pinia/colada';
import { type MaybeRefOrGetter, toValue } from 'vue';

import {
  getDestinationBySlug,
  getDestinations,
} from '@/features/destinations/services/destination.service';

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

/**
 * Query für ein einzelnes Reiseziel über seinen Slug (Detailseite).
 *
 * @remarks
 * Kein `defineQuery`, weil der Slug von außen kommt: Der Key ist eine Funktion,
 * damit die Query bei einem anderen Slug (z. B. über „Ähnliche Ziele“) automatisch
 * neu lädt. Unter `['destinations', slug]` liegt jedes Reiseziel im selben Cache
 * wie die Liste, Mutationen können also beide über `['destinations']` invalidieren.
 *
 * @param slug - Slug als Wert, Ref oder Getter, z. B. `() => route.params.slug`
 *
 * @example
 * ```ts
 * const route = useRoute();
 * const { data: destination, error, isPending } = useDestinationBySlugQuery(
 *   () => String(route.params.slug),
 * );
 * ```
 */
export function useDestinationBySlugQuery(slug: MaybeRefOrGetter<string>) {
  return useQuery({
    key: () => ['destinations', toValue(slug)],
    query: () => getDestinationBySlug(toValue(slug)),
  });
}
