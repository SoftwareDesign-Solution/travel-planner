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
 *
 * @workshop nuxt
 * @exercise nuxt/06.2 REST-API für Reiseziele erstellen\Einzelnes Reiseziel und ähnliche Ziele ausliefern
 */

/* Imports */
import { createError, defineHandler, getRouterParam } from 'nuxt/server';

import {
  getDestinationBySlug,
  getDestinationsByIds,
} from '../../../services/destination.service';

/* Handler */
export default defineHandler(async (event) => {
  const slug = getRouterParam(event, 'slug') ?? '';
  const destination = await getDestinationBySlug(slug);

  if (!destination) {
    throw createError({ status: 404, message: 'Reiseziel nicht gefunden' });
  }
  return getDestinationsByIds(destination.details.similarDestinationIds);
});
