/**
 * PUT /api/trips/:id – Zeitraum und Notizen einer eigenen Reise ändern.
 *
 * @remarks
 * Das bisherige Startdatum liest die Route aus der Datenbank, nie aus dem Body:
 * Nur so bleibt die Regel „Startdatum in der Vergangenheit“ für geänderte
 * Startdaten sicher, während laufende Reisen bearbeitbar bleiben. Fremde oder
 * unbekannte Reisen ergeben `404`.
 *
 * @workshop nuxt
 * @exercise nuxt/17.2 Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen\Reisen speichern
 */

/* Imports */
import { createError, defineHandler, getRouterParam } from 'nuxt/server';

import { createTripFormSchema } from '#shared/schemas/trip.schema';
import { toIsoDate } from '#shared/utils/iso-date';

import { getTrip, updateTrip } from '../../services/trip.service';

/* Constants */
const NOT_FOUND = 'Diese Reise gibt es nicht mehr.';

/* Handler */
export default defineHandler(async (event) => {
  const { user } = await requireUserSession(event);
  const id = Number(getRouterParam(event, 'id'));

  const existing = Number.isInteger(id) ? await getTrip(id, user.id) : null;
  if (!existing) throw createError({ status: 404, message: NOT_FOUND });

  const values = await readValidatedForm(
    event,
    createTripFormSchema({ today: toIsoDate(new Date()), originalStartDate: existing.startDate }),
  );

  const trip = await updateTrip(id, user.id, values);
  if (!trip) throw createError({ status: 404, message: NOT_FOUND });
  return trip;
});
