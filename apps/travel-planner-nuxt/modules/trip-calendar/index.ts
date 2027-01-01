/**
 * Modul `trip-calendar` – geplante Reisen als Kalender-Datei (`.ics`) herunterladen.
 *
 * @remarks
 * Lokales Modul: Nuxt registriert alles unter `modules/` automatisch, ein Eintrag
 * in `modules: […]` der `nuxt.config.ts` ist nicht nötig.
 *
 * Diese Datei läuft nur beim Start bzw. Bauen von Nuxt, nie im Browser oder in
 * einer Anfrage. Sie meldet an, was die App bekommt; der Code dafür liegt in `runtime/`:
 *
 * - Server-Route `GET /api/trips/:id/calendar.ics`
 * - Composable `useTripCalendarLink` (automatisch importiert)
 * - Komponente `TripCalendarButton` (automatisch importiert)
 *
 * Die Optionen gibt es nur hier. Damit die Server-Route sie zur Laufzeit lesen
 * kann, reicht das Modul sie über `runtimeConfig` weiter.
 *
 * @example
 * ```ts
 * // nuxt.config.ts
 * export default defineNuxtConfig({
 *   tripCalendar: { productName: 'Travel Planner' },
 * });
 * ```
 *
 * @workshop nuxt
 * @exercise nuxt/19.1 Kalender-Export als Modul und UI-Komponenten als Layer bereitstellen\Modul anlegen
 */

/* Imports */
/** @exercise-begin nuxt/19.2 Kalender-Export als Modul und UI-Komponenten als Layer bereitstellen\Kalender-Datei ausliefern */
/** @solution-start */
import {
  addComponent,
  addImports,
  addServerHandler,
  createResolver,
  defineNuxtModule,
} from 'nuxt/kit';
/** @solution-end */
/** @exercise-starter
import { defineNuxtModule } from 'nuxt/kit';
*/
/** @exercise-end */

/* Interfaces / Types */

/** Optionen des Moduls, in der `nuxt.config.ts` unter `tripCalendar`. */
export interface ModuleOptions {
  /** Name der App; steht als Absender (`PRODID`) in der Kalender-Datei. */
  productName: string;
}

/* Modul */

export default defineNuxtModule<ModuleOptions>({
  meta: {
    name: 'trip-calendar',
    configKey: 'tripCalendar',
  },
  defaults: {
    productName: 'Travel Planner',
  },
  setup(options, nuxt) {
    /** @exercise-begin nuxt/19.2 Kalender-Export als Modul und UI-Komponenten als Layer bereitstellen\Kalender-Datei ausliefern */
    /** @solution-start */
    // Pfade relativ zu dieser Datei, nicht zum Ordner der App
    const { resolve } = createResolver(import.meta.url);

    /** @solution-end */
    /** @exercise-end */
    // Nur auf dem Server lesbar; überschreibbar mit NUXT_TRIP_CALENDAR_PRODUCT_NAME
    nuxt.options.runtimeConfig.tripCalendar = { productName: options.productName };
    /** @exercise-begin nuxt/19.2 Kalender-Export als Modul und UI-Komponenten als Layer bereitstellen\Kalender-Datei ausliefern */
    /** @solution-start */

    addServerHandler({
      route: '/api/trips/:id/calendar.ics',
      method: 'get',
      handler: resolve('./runtime/server/calendar.get'),
    });

    addImports({
      name: 'useTripCalendarLink',
      from: resolve('./runtime/composables/useTripCalendarLink'),
    });

    addComponent({
      name: 'TripCalendarButton',
      filePath: resolve('./runtime/components/TripCalendarButton.vue'),
    });
    /** @solution-end */
    /** @exercise-end */
  },
});
