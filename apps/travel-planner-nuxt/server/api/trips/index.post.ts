/**
 * POST /api/trips – eine Reise zu einem Ziel aus der eigenen Wishlist planen.
 *
 * @remarks
 * Prüft die Rohwerte des Formulars mit demselben Schema wie Vue Hook Form im
 * Browser (`createTripFormSchema`); den heutigen Tag bestimmt der Server, nicht
 * der Client. Gehört der Wishlist-Eintrag nicht dem Benutzer (oder gibt es ihn
 * nicht mehr), legt `createTrip` nichts an und die Route antwortet mit `404`.
 *
 * @workshop nuxt
 * @exercise nuxt/17.2 Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen\Reisen speichern
 */

/* Imports */
import { createError, defineHandler, setResponseStatus } from 'nuxt/server';

import { createTripFormSchema } from '#shared/schemas/trip.schema';
import { toIsoDate } from '#shared/utils/iso-date';

import { createTrip } from '../../services/trip.service';

/* Handler */
export default defineHandler(async (event) => {
  const { user } = await requireUserSession(event);
  const values = await readValidatedForm(
    event,
    createTripFormSchema({ today: toIsoDate(new Date()) }),
  );

  const trip = await createTrip(user.id, values);
  if (!trip) {
    throw createError({
      status: 404,
      message: 'Dieses Ziel gibt es in deiner Wishlist nicht mehr.',
    });
  }

  setResponseStatus(event, 201);
  return trip;
});
