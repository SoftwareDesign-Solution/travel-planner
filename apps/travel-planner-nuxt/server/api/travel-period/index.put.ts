/**
 * PUT /api/travel-period – Reisezeitraum festlegen oder ändern.
 *
 * @remarks
 * Prüft mit demselben Schema wie die Seite; den heutigen Tag für die Regel
 * „Startdatum in der Vergangenheit“ bestimmt der Server. Es gibt nur einen Zeitraum
 * je Benutzer, deshalb ohne ID in der Adresse (Next.js: Server Action
 * `updateTravelPeriod`).
 *
 * @workshop nuxt
 * @exercise nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen
 */

/* Imports */
import { defineHandler } from 'nuxt/server';

import { createTravelPeriodFormSchema } from '#shared/schemas/travel-period.schema';
import { toIsoDate } from '#shared/utils/iso-date';

import { saveTravelPeriod } from '../../services/travel-period.service';

/* Handler */
export default defineHandler(async (event) => {
  const { user } = await requireUserSession(event);
  const period = await readValidatedForm(
    event,
    createTravelPeriodFormSchema(toIsoDate(new Date())),
  );

  await saveTravelPeriod(user.id, period);
  return { period };
});
