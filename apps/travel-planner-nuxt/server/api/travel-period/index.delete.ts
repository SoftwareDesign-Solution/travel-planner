/**
 * DELETE /api/travel-period – Reisezeitraum entfernen.
 *
 * @remarks
 * Antwortet immer mit `204`, auch wenn keiner festgelegt war: Das Ergebnis ist dasselbe.
 */

/* Imports */
import { defineHandler, setResponseStatus } from 'nuxt/server';

import { saveTravelPeriod } from '../../services/travel-period.service';

/* Handler */
export default defineHandler(async (event) => {
  const { user } = await requireUserSession(event);
  await saveTravelPeriod(user.id, null);
  setResponseStatus(event, 204);
  return null;
});
