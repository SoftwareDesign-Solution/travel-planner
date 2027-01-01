/**
 * Route Handler `/api/destinations/[slug]` – ein Reiseziel aus dem Katalog als JSON.
 *
 * @remarks
 * Gegenstück zur Detailseite `/destinations/[slug]`, aber nur für den Katalog:
 * Eigene Ziele aus der Wishlist sind privat und hier nicht abrufbar.
 *
 * @workshop next
 * @exercise next/09.2 REST-Endpunkt für Reiseziele erstellen\Einzelnes Reiseziel
 */

/* Imports */
import { getDestinationBySlug } from '@/services/destination.service';

/* Handlers */

/**
 * Liefert das Reiseziel mit dem Slug, z. B. `GET /api/destinations/lissabon-pt`.
 *
 * @param _request - Anfrage (nicht benötigt)
 * @param context - Pfadparameter; `RouteContext` typisiert sie anhand des Routenmusters
 * @returns `200` mit dem Reiseziel; `404`, wenn es keins gibt; `500` bei Datenbankfehlern
 */
export async function GET(
  _request: Request,
  context: RouteContext<'/api/destinations/[slug]'>,
): Promise<Response> {
  const { slug } = await context.params;

  try {
    const destination = await getDestinationBySlug(slug);
    if (!destination) {
      return Response.json({ error: 'Reiseziel nicht gefunden' }, { status: 404 });
    }
    return Response.json(destination);
  } catch (error) {
    console.error(`GET /api/destinations/${slug}`, error);
    return Response.json({ error: 'Reiseziel konnte nicht geladen werden' }, { status: 500 });
  }
}
