/**
 * GET /api/trips – alle Reisen des angemeldeten Benutzers.
 *
 * @remarks
 * Ohne Sitzung `401` (`requireUserSession`). Die Kartendaten kommen per Join
 * aus der Wishlist (`getTrips`); geliefert wird der flache Typ `Trip`.
 *
 * @workshop nuxt
 * @exercise nuxt/17.2 Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen\Reisen speichern
 */

/* Imports */
import { defineHandler } from 'nuxt/server';

import { getTrips } from '../../services/trip.service';

/* Handler */
export default defineHandler(async (event) => {
  const { user } = await requireUserSession(event);
  return getTrips(user.id);
});
