/**
 * DELETE /api/trips/:id – eine eigene Reise löschen; das Ziel bleibt in der Wishlist.
 *
 * @remarks
 * Gelöscht wird nur, wenn die Reise dem angemeldeten Benutzer gehört; eine
 * fremde oder unbekannte ID ergibt `404`. Bei Erfolg `204` ohne Inhalt.
 *
 * @workshop nuxt
 * @exercise nuxt/17.2 Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen\Reisen speichern
 */

/* Imports */
import { createError, defineHandler, getRouterParam, setResponseStatus } from 'nuxt/server';

import { deleteTrip } from '../../services/trip.service';

/* Handler */
export default defineHandler(async (event) => {
  const { user } = await requireUserSession(event);
  const id = Number(getRouterParam(event, 'id'));

  if (!Number.isInteger(id) || !(await deleteTrip(id, user.id))) {
    throw createError({ status: 404, message: 'Diese Reise gibt es nicht mehr.' });
  }

  setResponseStatus(event, 204);
  return null;
});
