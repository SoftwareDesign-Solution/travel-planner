/**
 * PUT /api/wishlist/:id – einen Eintrag der eigenen Wishlist ändern.
 *
 * @remarks
 * Prüft die Rohwerte des Formulars mit demselben `wishlistFormSchema` wie Vue
 * Hook Form im Browser – dort lässt sich die Prüfung umgehen, hier nicht.
 * Gespeichert wird mit `replaceWishlistEntry` (`PUT`-Semantik), damit eine
 * geleerte Höchstdauer wirklich entfällt – und nur, wenn der Eintrag dem
 * angemeldeten Benutzer gehört; sonst `404`.
 *
 * @workshop nuxt
 * @exercise nuxt/12.1 Formular für eigene Ziele mit Validierung erstellen\Eingaben auf dem Server prüfen
 */

/* Imports */
import { createError, defineHandler, getRouterParam } from 'nuxt/server';

import { wishlistFormSchema } from '#shared/schemas/wishlist.schema';

/** @exercise-begin nuxt/17.1 Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen\Wishlist absichern */
/** @solution-start */
/** @solution-end */
/** @exercise-starter
import { getTestUser } from '../../services/auth.service';
*/
/** @exercise-end */
import { replaceWishlistEntry } from '../../services/wishlist.service';

/* Handler */
export default defineHandler(async (event) => {
  /** @exercise-begin nuxt/17.1 Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen\Wishlist absichern */
  /** @solution-start */
  const { user } = await requireUserSession(event);
  /** @solution-end */
  /** @exercise-starter
  const user = await getTestUser();
  */
  /** @exercise-end */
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
