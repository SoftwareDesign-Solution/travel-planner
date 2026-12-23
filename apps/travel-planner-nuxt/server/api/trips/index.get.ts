/**
 * GET /api/trips – alle Reisen des angemeldeten Benutzers.
 *
 * @remarks
 * Ohne Sitzung `401` (`requireUserSession`). Die Kartendaten kommen per Join
 * aus der Wishlist (`getTrips`); geliefert wird der flache Typ `Trip`.
 */

/* Imports */
import { getTrips } from '../../services/trip.service';

/* Handler */
export default defineEventHandler(async (event) => {
  const { user } = await requireUserSession(event);
  return getTrips(user.id);
});
