/**
 * DELETE /api/travel-period – Reisezeitraum entfernen.
 *
 * @remarks
 * Antwortet immer mit `204`, auch wenn keiner festgelegt war: Das Ergebnis ist dasselbe.
 */

/* Imports */
import { saveTravelPeriod } from '../../services/travel-period.service';

/* Handler */
export default defineEventHandler(async (event) => {
  const { user } = await requireUserSession(event);
  await saveTravelPeriod(user.id, null);
  setResponseStatus(event, 204);
  return null;
});
