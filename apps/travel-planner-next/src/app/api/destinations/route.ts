/**
 * Route Handler `/api/destinations` – der Reiseziel-Katalog als JSON.
 *
 * @remarks
 * Für andere Clients (z. B. eine mobile App oder ein Skript); die Seiten der App
 * lesen den Katalog direkt über den Destination-Service und brauchen diesen
 * Endpunkt nicht. Der Katalog ist öffentlich und nur lesbar, deshalb gibt es kein
 * `POST` und keine Anmeldung.
 *
 * Filter wie auf der Übersicht, mit denselben Funktionen und Parametern:
 * `GET /api/destinations?search=see&season=Sommer&tags=Strand,Natur&sort=price&dir=desc`.
 * Unbekannte oder ungültige Werte gelten wie auf der Seite als „nicht gesetzt“.
 *
 * @workshop next
 * @exercise next/09.1 REST-Endpunkt für Reiseziele erstellen\Liste der Reiseziele
 */

/* Imports */
import type { NextRequest } from 'next/server';

import { getDestinations } from '@/services/destination.service';
import { parseFilterParams } from '@/utils/destination-filter-params';
import { filterDestinations } from '@/utils/filter-destinations';

/* Handlers */

/**
 * Liefert die Reiseziele, gefiltert und sortiert nach den Suchparametern.
 *
 * @param request - Anfrage mit Suchparametern
 * @returns `200` mit der Liste (ggf. leer); `500`, wenn die Datenbank nicht antwortet
 */
export async function GET(request: NextRequest): Promise<Response> {
  // Mehrfach angegebene Parameter: parseFilterParams nutzt ohnehin nur den ersten Wert
  const filter = parseFilterParams(Object.fromEntries(request.nextUrl.searchParams));

  try {
    const destinations = filterDestinations(await getDestinations(), filter);
    return Response.json(destinations);
  } catch (error) {
    // Details nur ins Server-Log, nicht in die Antwort
    console.error('GET /api/destinations', error);
    return Response.json({ error: 'Reiseziele konnten nicht geladen werden' }, { status: 500 });
  }
}
