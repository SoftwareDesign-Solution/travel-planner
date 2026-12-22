/**
 * DELETE /api/wishlist/:id – einen Eintrag aus der eigenen Wishlist entfernen.
 *
 * @remarks
 * Gelöscht wird nur, wenn der Eintrag dem angemeldeten Benutzer gehört
 * (`removeFromWishlist` filtert nach `userId`); eine fremde oder unbekannte ID
 * ergibt `404`. Bei Erfolg antwortet die Route mit `204` ohne Inhalt.
 */

/* Imports */
import { removeFromWishlist } from '../../services/wishlist.service';

/* Handler */
export default defineEventHandler(async (event) => {
  const { user } = await requireUserSession(event);
  const id = Number(getRouterParam(event, 'id'));

  if (!Number.isInteger(id) || !(await removeFromWishlist(id, user.id))) {
    throw createError({
      statusCode: 404,
      statusMessage: 'Dieser Eintrag ist nicht mehr in deiner Wishlist.',
    });
  }

  setResponseStatus(event, 204);
  return null;
});
