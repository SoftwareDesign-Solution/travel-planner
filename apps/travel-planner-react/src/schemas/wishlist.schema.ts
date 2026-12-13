/**
 * Wishlist-Schema – gemerktes Reiseziel eines Benutzers.
 *
 * @remarks
 * Flaches Modell: ein Datensatz pro gemerktem Reiseziel. Beim Hinzufügen wird
 * die ausgewählte Destination vollständig kopiert und bekommt eine eigene `id`;
 * Änderungen an der Kopie betreffen den Katalog nicht. `destinationId` verweist
 * optional auf das Reiseziel im Katalog (z. B. zur Duplikat-Erkennung) und
 * fehlt bei eigenen Einträgen.
 */

/* Imports */
import { z } from 'zod';

import { destinationSchema } from './destination.schema';

/* Schemas */

/** Eintrag der Wishlist, wie er in `mock-api/data.json` (`wishlist`) gespeichert wird. */
export const wishlistSchema = destinationSchema.extend({
  /** Besitzer des Eintrags (von json-server-auth für den Zugriffsschutz genutzt). */
  userId: z.int().positive(),
  /** Verweis auf das Reiseziel im Katalog, fehlt bei eigenen Einträgen. */
  destinationId: z.int().positive().optional(),
});

/** Eingaben beim Hinzufügen zur Wishlist (die `id` vergibt die API). */
export const createWishlistSchema = wishlistSchema.omit({ id: true });

/**
 * Eingaben beim Bearbeiten eines Wishlist-Eintrags (nur geänderte Felder).
 *
 * @remarks
 * Besitzer (`userId`) und Katalog-Verweis (`destinationId`) sind nicht änderbar.
 */
export const updateWishlistSchema = createWishlistSchema
  .omit({ destinationId: true, userId: true })
  .partial();

/* Types */

export type Wishlist = z.infer<typeof wishlistSchema>;
export type CreateWishlist = z.infer<typeof createWishlistSchema>;
export type UpdateWishlist = z.infer<typeof updateWishlistSchema>;
