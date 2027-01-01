/**
 * GET /api/travel-period – Reisezeitraum des angemeldeten Benutzers.
 *
 * @remarks
 * Antwortet mit `{ period }` statt nur mit dem Zeitraum: Ein nacktes `null` schickt
 * Nitro als leere Antwort (`204`), und im Browser käme `undefined` an.
 *
 * @workshop nuxt
 * @exercise nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen
 */

/* Imports */
import { defineHandler } from 'nuxt/server';

import { getTravelPeriod } from '../../services/travel-period.service';

/* Handler */
export default defineHandler(async (event) => {
  const { user } = await requireUserSession(event);
  return { period: await getTravelPeriod(user.id) };
});
