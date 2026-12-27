/**
 * PUT /api/wishlist/:id – einen Eintrag der eigenen Wishlist ändern.
 *
 * @remarks
 * Prüft die Rohwerte des Formulars mit demselben `wishlistFormSchema` wie Vue
 * Hook Form im Browser – dort lässt sich die Prüfung umgehen, hier nicht.
 * Gespeichert wird mit `replaceWishlistEntry` (`PUT`-Semantik), damit eine
 * geleerte Höchstdauer wirklich entfällt – und nur, wenn der Eintrag dem
 * angemeldeten Benutzer gehört; sonst `404`.
 */

/* Imports */
import { createError, defineHandler, getRouterParam } from 'nuxt/server';

import { wishlistFormSchema } from '#shared/schemas/wishlist.schema';

import { replaceWishlistEntry } from '../../services/wishlist.service';

/* Handler */
export default defineHandler(async (event) => {
  // Vor dem Bearbeiten-Formular: Platzhalter
  // await requireUserSession(event);
  // throw createError({ statusCode: 501, statusMessage: 'Bearbeiten folgt.' });
  const { user } = await requireUserSession(event);
  const id = Number(getRouterParam(event, 'id'));
  const values = await readValidatedForm(event, wishlistFormSchema);

  const entry = Number.isInteger(id) ? await replaceWishlistEntry(id, user.id, values) : null;
  if (!entry) {
    throw createError({
      status: 404,
      message: 'Dieser Eintrag ist nicht mehr in deiner Wishlist.',
    });
  }
  return entry;
});
