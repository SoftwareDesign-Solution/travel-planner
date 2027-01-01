- [6. REST-API für Reiseziele erstellen](#6-rest-api-für-reiseziele-erstellen)
  - [6.1 Liste der Reiseziele ausliefern](#61-liste-der-reiseziele-ausliefern)
  - [6.2 Einzelnes Reiseziel und ähnliche Ziele ausliefern](#62-einzelnes-reiseziel-und-ähnliche-ziele-ausliefern)

Bearbeitungszeit: 25 Minuten

The solution branch for the whole lab is `solution-6-rest-api-fuer-reiseziele-erstellen`

# 6. REST-API für Reiseziele erstellen

In dieser Aufgabe stellen Sie den Katalog als JSON bereit. Der Server von Nuxt liefert damit nicht nur Seiten, sondern auch Daten.

**Ausgangslage**

- Katalog und Detailseite lesen die Reiseziele direkt aus der JSON-Datei. Alle zwölf Ziele stecken dadurch auch im JavaScript für den Browser.
- Der Ordner `server/api` fehlt noch.

## 6.1 Liste der Reiseziele ausliefern

1. Erstellen Sie `server/services/destination.service.ts`. Die Datei liest die Reiseziele aus der JSON-Datei und exportiert drei asynchrone Funktionen:
   - `getDestinations()` liefert alle Reiseziele.
   - `getDestinationBySlug(slug)` liefert ein Reiseziel oder `null`.
   - `getDestinationsByIds(ids)` liefert mehrere Reiseziele in der Reihenfolge der IDs.
2. Erstellen Sie den Endpunkt `GET /api/destinations`. Er liefert alle Reiseziele.

**Akzeptanzkriterien**

- [ ] <http://localhost:3000/api/destinations> liefert ein JSON-Array mit zwölf Reisezielen.
- [ ] Der Endpunkt enthält keinen Zugriff auf die JSON-Datei, sondern ruft nur den Service auf.

**Hinweise**

- Der Dateiname bestimmt Adresse und Methode: `index.get.ts` antwortet nur auf `GET`.
- Ein Handler gibt das Ergebnis einfach zurück. Nitro wandelt es in JSON um.
- Die Funktionen sind jetzt schon asynchron, obwohl sie nur eine Datei lesen. In Aufgabe 10 kommen die Daten aus der Datenbank, und der Endpunkt bleibt unverändert.
- Dateien aus `server/services` importieren Sie mit relativem Pfad. Automatisch importiert Nuxt nur `server/utils`.
- Dokumentation: [Ordner server](https://nuxt.com/docs/4.x/directory-structure/server), [nuxt/server](https://nuxt.com/docs/4.x/getting-started/upgrade#moving-to-nuxtserver)

<details>
<summary>Show solution</summary>
<p>

**/server/api/destinations/index.get.ts**

```ts
/* Imports */
import { defineHandler } from 'nuxt/server';

import { getDestinations } from '../../services/destination.service';

/* Handler */
export default defineHandler(() => getDestinations());
```

**/server/services/destination.service.ts**

```ts
/* Imports */
import { type Destination, destinationSchema } from '#shared/schemas/destination.schema';

import data from '../db/seed/destinations.json';

/* Data */

// Vorläufig aus der JSON-Datei, geprüft mit dem Schema
const destinations = destinationSchema.array().parse(data);

/* Functions */

// Lädt alle Reiseziele
export async function getDestinations(): Promise<Destination[]> {
  return destinations;
}

// Lädt ein Reiseziel anhand seiner URL-Kennung; `null`, wenn es keins gibt
export async function getDestinationBySlug(slug: string): Promise<Destination | null> {
  return destinations.find((destination) => destination.slug === slug) ?? null;
}

// Lädt mehrere Reiseziele in der Reihenfolge von `ids`; unbekannte IDs fehlen
export async function getDestinationsByIds(ids: number[]): Promise<Destination[]> {
  return ids.flatMap((id) => destinations.find((destination) => destination.id === id) ?? []);
}
```

</p>
</details>

## 6.2 Einzelnes Reiseziel und ähnliche Ziele ausliefern

1. Erstellen Sie den Endpunkt `GET /api/destinations/<slug>`. Gibt es das Reiseziel nicht, antwortet er mit dem Status 404 und der Meldung „Reiseziel nicht gefunden“.
2. Erstellen Sie den Endpunkt `GET /api/destinations/<slug>/similar`. Er liefert die Ziele aus `details.similarDestinationIds`.

**Akzeptanzkriterien**

- [ ] `/api/destinations/lissabon-pt` liefert ein einzelnes Objekt mit `details`.
- [ ] `/api/destinations/gibt-es-nicht` liefert den Status 404 und JSON.
- [ ] `/api/destinations/lissabon-pt/similar` liefert ein Array.

**Hinweise**

- Den Teil der Adresse liefert `getRouterParam(event, 'slug')`.
- Einen Fehler melden Sie mit `throw createError({ status: 404, message: '…' })`. Die Meldung kommt im Feld `message` beim Aufrufer an.
- Den Status sehen Sie im Netzwerk-Tab oder mit `curl -i http://localhost:3000/api/destinations/gibt-es-nicht`. In der Windows PowerShell schreiben Sie `curl.exe`.
- Dokumentation: [createError](https://nuxt.com/docs/4.x/api/utils/create-error)

<details>
<summary>Show solution</summary>
<p>

**/server/api/destinations/[slug].get.ts**

```ts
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
```

**/server/api/destinations/[slug]/similar.get.ts**

```ts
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
```

</p>
</details>

## Lösung vergleichen

Zeigt alle Änderungen dieser Aufgabe:

```bash
git diff origin/solution-5-reiseziele-fuer-einen-vergleich-vormerken origin/solution-6-rest-api-fuer-reiseziele-erstellen
```
