/**
 * POST /api/wishlist – ein Reiseziel merken oder einen eigenen Eintrag anlegen.
 *
 * @remarks
 * Zwei Fälle, unterschieden am Body:
 * - `{ destinationId }` („Zur Wishlist“ im Katalog): Der Service kopiert das Reiseziel in die Wishlist
 * des angemeldeten Benutzers. Ist es schon gemerkt, bleibt es bei einem Eintrag
 * (Unique-Index `(user_id, destination_id)`), die Route liefert den vorhandenen
 * Eintrag zurück. Gibt es das Reiseziel nicht, antwortet sie mit `404`.
 *
 * - Formularwerte („Ziel hinzufügen“): geprüft mit demselben
 *   `wishlistFormSchema` wie im Browser, angelegt als eigener Eintrag ohne
 *   Katalog-Bezug.
 *
 * Ab Phase 11a kann bei Formularwerten `extras` dabei sein: Slug und Zusatzinformationen
 * eines KI-Vorschlags für die Detailseite. Sie stehen nicht im Formular, kommen aber auch
 * aus dem Browser und werden daher geprüft. Sind sie unbrauchbar, wird das Ziel ohne
 * Detailseite gespeichert (Next.js: Server Action `createSuggestedWishlistEntry`).
 */

/* Imports */
import { createError, defineHandler, readBody, setResponseStatus } from 'nuxt/server';

import { z } from 'zod';

import { suggestionExtrasSchema } from '#shared/schemas/destination-details.schema';
import { wishlistFormSchema } from '#shared/schemas/wishlist.schema';

import { addHighlightImages } from '../../ai/highlight-images';
import { addToWishlist, createOwnWishlistEntry } from '../../services/wishlist.service';

/* Schemas */

/** Body beim Merken eines Reiseziels aus dem Katalog. */
const addDestinationSchema = z.object({
  destinationId: z.int().positive(),
});

/* Handler */
export default defineHandler(async (event) => {
  const { user } = await requireUserSession(event);

  // Eigener Eintrag aus dem Formular „Ziel hinzufügen“
  const body: unknown = await readBody(event);
  if (!(typeof body === 'object' && body !== null && 'destinationId' in body)) {
    const values = await readValidatedForm(event, wishlistFormSchema);
    // Vor Phase 11a: return createOwnWishlistEntry(values, user.id);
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
    setResponseStatus(event, 201);
    return entry;
  }

  // Reiseziel aus dem Katalog
  const { destinationId } = await readValidatedForm(event, addDestinationSchema);

  const entry = await addToWishlist(destinationId, user.id);
  if (!entry) {
    throw createError({ status: 404, message: 'Dieses Reiseziel gibt es nicht mehr.' });
  }

  setResponseStatus(event, 201);
  return entry;
});
