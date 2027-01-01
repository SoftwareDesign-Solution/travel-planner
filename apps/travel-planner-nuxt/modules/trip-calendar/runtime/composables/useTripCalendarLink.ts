/**
 * useTripCalendarLink – Adresse der Kalender-Datei zu einer Reise.
 *
 * @remarks
 * Das Modul `trip-calendar` meldet das Composable mit `addImports` an; in
 * Komponenten steht es ohne Import bereit. So kennt nur das Modul die Adresse
 * seiner Server-Route.
 *
 * Nimmt einen Wert, ein Ref oder einen Getter entgegen. Bei Props einen Getter
 * übergeben (`() => props.trip`), sonst geht die Reaktivität verloren.
 *
 * @workshop nuxt
 * @exercise nuxt/19.2 Kalender-Export als Modul und UI-Komponenten als Layer bereitstellen\Kalender-Datei ausliefern
 */

/* Imports */
import { computed, type MaybeRefOrGetter, toValue } from 'vue';

import type { Trip } from '#shared/schemas/trip.schema';

/* Composable */

/**
 * @param trip - Reise (nur die ID wird gebraucht)
 * @returns Adresse, z. B. `/api/trips/5/calendar.ics`
 */
export function useTripCalendarLink(trip: MaybeRefOrGetter<Pick<Trip, 'id'>>) {
  return computed(() => `/api/trips/${toValue(trip).id}/calendar.ics`);
}
