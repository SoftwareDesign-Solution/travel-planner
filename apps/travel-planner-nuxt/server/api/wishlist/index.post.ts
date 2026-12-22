/**
 * POST /api/wishlist – ein Reiseziel aus dem Katalog merken.
 *
 * @remarks
 * Body: `{ destinationId }`. Der Service kopiert das Reiseziel in die Wishlist
 * des angemeldeten Benutzers. Ist es schon gemerkt, bleibt es bei einem Eintrag
 * (Unique-Index `(user_id, destination_id)`), die Route liefert den vorhandenen
 * Eintrag zurück. Gibt es das Reiseziel nicht, antwortet sie mit `404`.
 *
 * Eigene Einträge ohne Katalog-Bezug („Ziel hinzufügen“) folgen mit den
 * Formularen in Phase 10.
 */

/* Imports */
import { z } from 'zod';

import { addToWishlist } from '../../services/wishlist.service';

/* Schemas */

/** Body beim Merken eines Reiseziels aus dem Katalog. */
const addDestinationSchema = z.object({
  destinationId: z.int().positive(),
});

/* Handler */
export default defineEventHandler(async (event) => {
  const { user } = await requireUserSession(event);
  const { destinationId } = await readValidatedForm(event, addDestinationSchema);

  const entry = await addToWishlist(destinationId, user.id);
  if (!entry) {
    throw createError({ statusCode: 404, statusMessage: 'Dieses Reiseziel gibt es nicht mehr.' });
  }

  setResponseStatus(event, 201);
  return entry;
});
