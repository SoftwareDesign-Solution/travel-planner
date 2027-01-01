- [9. REST-Endpunkt für Reiseziele erstellen](#9-rest-endpunkt-für-reiseziele-erstellen)
  - [9.1 Liste der Reiseziele](#91-liste-der-reiseziele)
  - [9.2 Einzelnes Reiseziel](#92-einzelnes-reiseziel)

Bearbeitungszeit: 20 Minuten

The solution branch for the whole lab is `solution-9-rest-endpunkt-fuer-reiseziele-erstellen`

# 9. REST-Endpunkt für Reiseziele erstellen

In dieser Aufgabe stellen Sie den Katalog als JSON bereit, zum Beispiel für eine mobile App. Die Seiten des Travel Planners brauchen den Endpunkt nicht, sie lesen weiterhin direkt über den Service.

**Ausgangslage**

- `getDestinations` und `getDestinationBySlug` laden die Reiseziele aus der Datenbank.
- Die Katalogseite filtert mit `parseFilterParams` und `filterDestinations`.
- Der Ordner `src/app/api` fehlt noch.

## 9.1 Liste der Reiseziele

1. Erstellen Sie den Endpunkt `GET /api/destinations`. Er liefert alle Reiseziele als JSON.
2. Der Endpunkt versteht dieselben Suchparameter wie die Katalogseite: `search`, `season`, `tags`, `sort` und `dir`. Verwenden Sie dafür die vorhandenen Funktionen.
3. Kann die Datenbank nicht antworten, liefert der Endpunkt den Status 500 und eine kurze Meldung als JSON. Die technische Ursache schreiben Sie nur in das Terminal.

**Akzeptanzkriterien**

- [ ] `http://localhost:3000/api/destinations` liefert im Browser ein JSON-Array mit zwölf Reisezielen.
- [ ] `/api/destinations?tags=Strand&season=Sommer` liefert drei Reiseziele, dieselben wie `/destinations?tags=Strand&season=Sommer`.
- [ ] `/api/destinations?season=Quatsch` liefert alle zwölf Reiseziele und keinen Fehler.
- [ ] Nach `docker compose stop db` ist der Status 500. Die Antwort enthält weder SQL noch die Adresse der Datenbank. Starten Sie die Datenbank danach mit `docker compose start db` wieder.
- [ ] Ein `POST` liefert den Status 405, obwohl Sie dafür nichts programmiert haben.

**Hinweise**

- Die Datei heißt `route.ts`. In einem Ordner darf es nicht zugleich `route.ts` und `page.tsx` geben.
- `request.nextUrl.searchParams` gibt es nur bei `NextRequest`. `Object.fromEntries(…)` macht daraus ein Objekt für `parseFilterParams`.
- `Response.json(daten, { status: 500 })` setzt Inhalt und Status.
- `error.tsx` gilt nur für Seiten. Ein Endpunkt muss Fehler selbst abfangen.
- Mit `curl` sehen Sie auch den Status: `curl -i -X POST http://localhost:3000/api/destinations`. In der Windows PowerShell schreiben Sie `curl.exe`.
- Arbeiten Sie mit Neon, tragen Sie für den Test in der `.env` einen falschen Port ein und starten Sie den Entwicklungsserver neu.
- Dokumentation: [Route Handlers](https://nextjs.org/docs/app/getting-started/route-handlers), [route.ts](https://nextjs.org/docs/app/api-reference/file-conventions/route)

<details>
<summary>Show solution</summary>
<p>

**/src/app/api/destinations/route.ts**

```ts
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
```

</p>
</details>

## 9.2 Einzelnes Reiseziel

1. Erstellen Sie den Endpunkt `GET /api/destinations/[slug]`. Er liefert ein Reiseziel mit allen Detailinformationen.
2. Gibt es das Reiseziel nicht, liefert er den Status 404 und eine Meldung als JSON.
3. Behandeln Sie Datenbankfehler wie in 9.1.

**Akzeptanzkriterien**

- [ ] `/api/destinations/lissabon-pt` liefert Lissabon als einzelnes Objekt, einschließlich `details`.
- [ ] `/api/destinations/gibt-es-nicht` liefert den Status 404 und JSON, nicht die 404-Seite des Travel Planners.
- [ ] `pnpm typecheck` meldet keine Fehler.

**Hinweise**

- Die Pfadparameter stehen im zweiten Parameter des Handlers. `params` ist auch hier ein Promise.
- `RouteContext<'/api/destinations/[slug]'>` liefert den passenden Typ. Kennt Ihr Editor ihn nicht, starten Sie `pnpm dev` oder `pnpm typecheck` einmal. Dabei erzeugt Next.js die Typen.
- `notFound()` ist für Seiten gedacht. Hier geben Sie den Status selbst zurück.
- Dokumentation: [Dynamische Route Handlers](https://nextjs.org/docs/app/api-reference/file-conventions/route#dynamic-route-segments)

<details>
<summary>Show solution</summary>
<p>

**/src/app/api/destinations/[slug]/route.ts**

```ts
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
```

</p>
</details>

## Lösung vergleichen

Zeigt alle Änderungen dieser Aufgabe:

```bash
git diff origin/solution-8-reiseziele-und-detailinformationen-dynamisch-laden origin/solution-9-rest-endpunkt-fuer-reiseziele-erstellen
```
