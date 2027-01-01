/**
 * GET /api/trips/:id/calendar.ics – eine eigene Reise als Kalender-Datei.
 *
 * @remarks
 * Angemeldet wird die Route in `modules/trip-calendar/index.ts`
 * (`addServerHandler`), nicht über den Ordner `server/api/`. Sonst verhält sie
 * sich wie die übrigen Trip-Routen: ohne Sitzung `401`, fremde oder unbekannte
 * Reisen ergeben `404`.
 *
 * Den Datenzugriff übernimmt der Trip-Service der App. Das Modul gehört damit
 * fest zu dieser App; ein veröffentlichtes Modul bekäme die Daten von außen.
 *
 * @workshop nuxt
 * @exercise nuxt/19.2 Kalender-Export als Modul und UI-Komponenten als Layer bereitstellen\Kalender-Datei ausliefern
 */

/* Imports */
import { createError, defineHandler, getRouterParam, useRuntimeConfig } from 'nuxt/server';

import { getTrip } from '../../../../server/services/trip.service';
import { createCalendarFileName, createTripCalendar } from './create-trip-calendar';

/* Handler */
export default defineHandler(async (event) => {
  const { user } = await requireUserSession(event);
  const id = Number(getRouterParam(event, 'id'));

  const trip = Number.isInteger(id) ? await getTrip(id, user.id) : null;
  if (!trip) throw createError({ status: 404, message: 'Diese Reise gibt es nicht mehr.' });

  // Option aus der nuxt.config.ts, vom Modul in die runtimeConfig geschrieben
  const { productName } = useRuntimeConfig().tripCalendar;

  event.res.headers.set('Content-Type', 'text/calendar; charset=utf-8');
  event.res.headers.set(
    'Content-Disposition',
    `attachment; filename="${createCalendarFileName(trip)}"`,
  );
  return createTripCalendar(trip, { productName, createdAt: new Date() });
});
