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

/* Types */

export type Wishlist = z.infer<typeof wishlistSchema>;
