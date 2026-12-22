/**
 * GET /api/destinations/:slug/similar – „Ähnliche Ziele“ eines Reiseziels (öffentlich).
 *
 * @remarks
 * Löst `details.similarDestinationIds` auf dem Server auf, damit die
 * Detailseite nicht den ganzen Katalog laden muss. Eigene Route statt Teil von
 * `[slug].get.ts`: Die Seite lädt sie mit `lazy: true` nach, der obere Teil
 * steht also schon vorher (Next.js: eigenes `<Suspense>` um
 * `SimilarDestinations`, Vue: aufgelöst aus dem Katalog-Cache).
 *
 * `[slug].get.ts` und der Ordner `[slug]/` können nebeneinander liegen.
 */

/* Imports */
import type { Destination } from '#shared/schemas/destination.schema';

import {
  getDestinationBySlug,
  getDestinationsByIds,
} from '../../../services/destination.service';

/* Functions */

/** Flugzeit in Stunden, z. B. „ca. 13 h“ → 13. */
function getFlightHours(destination: Destination): number {
  const [, hours] = destination.details.flightTime.match(/ca\. (\d+) h/)!;
  return Number(hours);
}

/* Handler */
export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug') ?? '';
  const destination = await getDestinationBySlug(slug);

  if (!destination) {
    throw createError({ statusCode: 404, message: 'Reiseziel nicht gefunden' });
  }
  // return getDestinationsByIds(destination.details.similarDestinationIds);
  const similar = await getDestinationsByIds(destination.details.similarDestinationIds);
  // Kürzeste Anreise zuerst
  return similar.sort((a, b) => getFlightHours(a) - getFlightHours(b));
});
