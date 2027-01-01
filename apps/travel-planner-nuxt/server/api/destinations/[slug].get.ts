/**
 * GET /api/destinations/:slug – ein Reiseziel anhand seines Slugs (öffentlich).
 *
 * @remarks
 * Den Platzhalter `[slug]` im Dateinamen liest `getRouterParam` aus der
 * Adresse. Gibt es kein Reiseziel, antwortet die Route mit `404` – die
 * Detailseite zeigt dann „Reiseziel nicht gefunden“ statt einer Fehlermeldung
 * (Next.js: `notFound()`, React/Vue: 404 der Mock-API).
 *
 * @workshop nuxt
 * @exercise nuxt/06.2 REST-API für Reiseziele erstellen\Einzelnes Reiseziel und ähnliche Ziele ausliefern
 */

/* Imports */
import { createError, defineHandler, getRouterParam } from 'nuxt/server';

import { getDestinationBySlug } from '../../services/destination.service';

/* Handler */
export default defineHandler(async (event) => {
  const slug = getRouterParam(event, 'slug') ?? '';
  const destination = await getDestinationBySlug(slug);

  if (!destination) {
    throw createError({ status: 404, message: 'Reiseziel nicht gefunden' });
  }
  return destination;
});
