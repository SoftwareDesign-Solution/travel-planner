/**
 * POST /api/wishlist – ein Reiseziel merken oder einen eigenen Eintrag anlegen.
 *
 * @workshop nuxt
 * @exercise nuxt/11.2 CRUD-Funktionen für die Wishlist implementieren\Wishlist-API erstellen
 */

/* Imports */
/** @exercise-begin nuxt/12.1 Formular für eigene Ziele mit Validierung erstellen\Eingaben auf dem Server prüfen */
/** @solution-start */
import { createError, defineHandler, readBody, setResponseStatus } from 'nuxt/server';
/** @solution-end */
/** @exercise-starter
import { createError, defineHandler, readValidatedBody, setResponseStatus } from 'nuxt/server';
*/
/** @exercise-end */
import { z } from 'zod';

/** @exercise-begin nuxt/12.1 Formular für eigene Ziele mit Validierung erstellen\Eingaben auf dem Server prüfen */
/** @solution-start */
/** @exercise-begin nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen */
/** @solution-start */
import { suggestionExtrasSchema } from '#shared/schemas/destination-details.schema';
/** @solution-end */
/** @exercise-end */
import { wishlistFormSchema } from '#shared/schemas/wishlist.schema';

/** @solution-end */
/** @exercise-end */
/** @exercise-begin nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen */
/** @solution-start */
import { addHighlightImages } from '../../ai/highlight-images';
/** @solution-end */
/** @exercise-end */
/** @exercise-begin nuxt/17.1 Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen\Wishlist absichern */
/** @solution-start */
/** @solution-end */
/** @exercise-starter
import { getTestUser } from '../../services/auth.service';
*/
/** @exercise-end */
/** @exercise-begin nuxt/12.1 Formular für eigene Ziele mit Validierung erstellen\Eingaben auf dem Server prüfen */
/** @solution-start */
import { addToWishlist, createOwnWishlistEntry } from '../../services/wishlist.service';
/** @solution-end */
/** @exercise-starter
import { addToWishlist } from '../../services/wishlist.service';
*/
/** @exercise-end */

/* Schemas */

/** Body beim Merken eines Reiseziels aus dem Katalog. */
const addDestinationSchema = z.object({
  destinationId: z.int().positive(),
});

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

  /** @exercise-begin nuxt/12.1 Formular für eigene Ziele mit Validierung erstellen\Eingaben auf dem Server prüfen */
  /** @solution-start */
  // Eigener Eintrag aus dem Formular „Ziel hinzufügen“
  const body: unknown = await readBody(event);
  if (!(typeof body === 'object' && body !== null && 'destinationId' in body)) {
    const values = await readValidatedForm(event, wishlistFormSchema);
    /** @exercise-begin nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen */
    /** @solution-start */
    // Slug und Zusatzinformationen eines KI-Vorschlags kommen aus dem Browser, also prüfen.
    // Sind sie unbrauchbar, wird das Ziel ohne Detailseite gespeichert
    const { data: extras } = suggestionExtrasSchema.safeParse(
      (body as { extras?: unknown } | null)?.extras,
    );
    const entry = await createOwnWishlistEntry(
      values,
      user.id,
      extras?.slug
        ? { slug: extras.slug, details: await addHighlightImages(extras.details, values.title) }
        : undefined,
    );
    /** @solution-end */
    /** @exercise-starter
    const entry = await createOwnWishlistEntry(values, user.id);
    */
    /** @exercise-end */
    setResponseStatus(event, 201);
    return entry;
  }

  // Reiseziel aus dem Katalog
  const { destinationId } = await readValidatedForm(event, addDestinationSchema);
  /** @solution-end */
  /** @exercise-starter
  const { destinationId } = await readValidatedBody(event, addDestinationSchema.parse);
  */
  /** @exercise-end */
  const entry = await addToWishlist(destinationId, user.id);
  if (!entry) {
    throw createError({ status: 404, message: 'Dieses Reiseziel gibt es nicht mehr.' });
  }

  setResponseStatus(event, 201);
  return entry;
});
