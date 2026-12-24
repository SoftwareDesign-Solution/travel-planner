/**
 * GET /api/travel-period – Reisezeitraum des angemeldeten Benutzers.
 *
 * @remarks
 * Antwortet mit `{ period }` statt nur mit dem Zeitraum: Ein nacktes `null` schickt
 * Nitro als leere Antwort (`204`), und im Browser käme `undefined` an.
 */

/* Imports */
import { getTravelPeriod } from '../../services/travel-period.service';

/* Handler */
export default defineEventHandler(async (event) => {
  const { user } = await requireUserSession(event);
  return { period: await getTravelPeriod(user.id) };
});
