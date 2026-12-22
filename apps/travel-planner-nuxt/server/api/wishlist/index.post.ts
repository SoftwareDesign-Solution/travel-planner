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
 */

/* Imports */
import { z } from 'zod';

import { wishlistFormSchema } from '#shared/schemas/wishlist.schema';

import { addToWishlist, createOwnWishlistEntry } from '../../services/wishlist.service';

/* Schemas */

/** Body beim Merken eines Reiseziels aus dem Katalog. */
const addDestinationSchema = z.object({
  destinationId: z.int().positive(),
});

/* Handler */
export default defineEventHandler(async (event) => {
  const { user } = await requireUserSession(event);

  // Eigener Eintrag aus dem Formular „Ziel hinzufügen“
  const body: unknown = await readBody(event);
  if (!(typeof body === 'object' && body !== null && 'destinationId' in body)) {
    const values = await readValidatedForm(event, wishlistFormSchema);
    setResponseStatus(event, 201);
    return createOwnWishlistEntry(values, user.id);
  }

  // Reiseziel aus dem Katalog
  const { destinationId } = await readValidatedForm(event, addDestinationSchema);

  const entry = await addToWishlist(destinationId, user.id);
  if (!entry) {
    throw createError({ statusCode: 404, statusMessage: 'Dieses Reiseziel gibt es nicht mehr.' });
  }

  setResponseStatus(event, 201);
  return entry;
});
