- [8. Reiseziele und Detailinformationen dynamisch laden](#8-reiseziele-und-detailinformationen-dynamisch-laden)
  - [8.1 Katalog aus der Datenbank laden](#81-katalog-aus-der-datenbank-laden)
  - [8.2 Reiseziele gezielt abfragen](#82-reiseziele-gezielt-abfragen)
  - [8.3 Änderungen in der Datenbank prüfen](#83-änderungen-in-der-datenbank-prüfen)

Bearbeitungszeit: 35 Minuten

The solution branch for the whole lab is `solution-8-reiseziele-und-detailinformationen-dynamisch-laden`

# 8. Reiseziele und Detailinformationen dynamisch laden

In dieser Aufgabe kommen die Reiseziele aus PostgreSQL statt aus der JSON-Datei. Sie ändern dafür nur den Service. Seiten und Komponenten bleiben, wie sie sind.

**Ausgangslage**

- Die Tabelle `destinations` enthält zwölf Reiseziele aus dem Seed.
- Alle Seiten laden ihre Daten über `src/services/destination.service.ts`. Der Service liest noch `destinations.json`.
- `getDestinationBySlug` und `getDestinationsByIds` laden den ganzen Katalog und suchen darin.
- Das Paket `drizzle-zod` ist installiert.

## 8.1 Katalog aus der Datenbank laden

1. Schalten Sie in `src/db/drizzle/client.ts` vorübergehend `logger: true` ein, neben `casing`. Drizzle gibt dann jede Abfrage im Terminal aus. Starten Sie den Entwicklungsserver neu.
2. Laden Sie in `getDestinations` die Reiseziele aus der Tabelle, sortiert nach `id`. Entfernen Sie den Import der JSON-Datei.
3. Die Funktion soll weiterhin `Destination[]` zurückgeben. Die Zeilen der Datenbank passen aber nicht genau dazu:
   - `season` ist in der Datenbank ein beliebiger Text, `details` beliebiges JSON.
   - Ein fehlendes `durationMax` ist in der Datenbank `null`, in `Destination` fehlt das Feld.

   Schreiben Sie eine Funktion `toDestination(row)`, die eine Zeile mit Zod prüft und in ein `Destination` umwandelt. Das Schema für die Zeile erzeugen Sie mit `createSelectSchema` aus der Tabelle.
4. Öffnen Sie `/destinations` und `/destinations/lissabon-pt`. Sehen Sie sich im Terminal an, welche Abfragen dabei laufen.

**Akzeptanzkriterien**

- [ ] `/destinations` zeigt weiterhin alle zwölf Reiseziele, auch Suche und Filter funktionieren.
- [ ] `destination.service.ts` importiert die JSON-Datei nicht mehr.
- [ ] `src/app` und `src/components` sind unverändert.
- [ ] Beim Öffnen von `/destinations/lissabon-pt` erscheinen Abfragen ohne `where`: Für ein einziges Reiseziel lädt der Service noch den ganzen Katalog.

**Hinweise**

- Der zweite Parameter von `createSelectSchema` ersetzt die Prüfung einzelner Spalten. `seasonSchema` und `destinationDetailsSchema` finden Sie in `src/schemas/destination.schema.ts`.
- `rows.map(toDestination)` wandelt alle Zeilen um.
- **Prisma statt Drizzle:** Laden Sie die Reiseziele mit `prisma.destination.findMany`. Das Schema für die Zeile bauen Sie aus `destinationSchema`, nur `durationMax` darf `null` sein. Die Abfragen sehen Sie mit `log: ['query']` im `PrismaClient`.
- Dokumentation: [Select mit Drizzle](https://orm.drizzle.team/docs/select), [drizzle-zod](https://orm.drizzle.team/docs/zod), [Daten laden in Next.js](https://nextjs.org/docs/app/getting-started/fetching-data)

<details>
<summary>Show solution</summary>
<p>

### Drizzle

**/src/services/destination.service.ts** (`getDestinationBySlug` und `getDestinationsByIds` bleiben noch unverändert)

```ts
/* Imports */
import 'server-only';
import { asc } from 'drizzle-orm';
import { createSelectSchema } from 'drizzle-zod';

import type { Destination } from '@/schemas/destination.schema';

import { db } from '@/db/drizzle/client';
import { destinations } from '@/db/drizzle/schemas/destinations';
import { destinationDetailsSchema, seasonSchema } from '@/schemas/destination.schema';

/* Schemas */

/**
 * Zeile der Tabelle `destinations`, aus der Drizzle-Tabelle erzeugt.
 *
 * @remarks
 * `season` und `details` sind in der Datenbank nur Text bzw. JSON; hier werden
 * sie wie im Domänen-Schema genau geprüft.
 */
export const destinationRowSchema = createSelectSchema(destinations, {
  season: seasonSchema,
  details: destinationDetailsSchema,
});

/* Functions */

/**
 * Wandelt eine Datenbank-Zeile in ein `Destination` um.
 *
 * @param row - Zeile aus Drizzle oder Prisma (gleiche Feldnamen)
 * @returns Reiseziel ohne `null`-Werte
 */
export function toDestination(row: unknown): Destination {
  const { durationMax, ...rest } = destinationRowSchema.parse(row);
  return { ...rest, ...(durationMax !== null && { durationMax }) };
}

/**
 * Lädt alle Reiseziele.
 *
 * @returns Reiseziele, nach ID sortiert
 */
export async function getDestinations(): Promise<Destination[]> {
  const rows = await db.select().from(destinations).orderBy(asc(destinations.id));
  return rows.map(toDestination);
}
```

### Prisma (Alternative)

```ts
/* Imports */
import 'server-only';
import { z } from 'zod';

import { prisma } from '@/db/prisma/client';
import { type Destination, destinationSchema } from '@/schemas/destination.schema';

/* Schemas */

const destinationRowSchema = destinationSchema.extend({
  durationMax: z.int().positive().nullable(),
});

/* Functions */

export function toDestination(row: unknown): Destination {
  const { durationMax, ...rest } = destinationRowSchema.parse(row);
  return { ...rest, ...(durationMax !== null && { durationMax }) };
}

export async function getDestinations(): Promise<Destination[]> {
  const rows = await prisma.destination.findMany({ orderBy: { id: 'asc' } });
  return rows.map(toDestination);
}
```

</p>
</details>

## 8.2 Reiseziele gezielt abfragen

1. Stellen Sie `getDestinationBySlug` um. Die Datenbank soll nur das eine Reiseziel mit diesem `slug` liefern. Gibt es keines, ist das Ergebnis weiterhin `null`.
2. Stellen Sie `getDestinationsByIds` um. **Eine** Abfrage liefert alle gesuchten Reiseziele. Die Reihenfolge der `ids` bleibt erhalten, unbekannte IDs fehlen.
3. Prüfen Sie im Terminal, welche Abfragen eine Detailseite jetzt auslöst. Entfernen Sie danach `logger: true`.

**Akzeptanzkriterien**

- [ ] Beim Öffnen von `/destinations/lissabon-pt` laufen genau zwei Abfragen, beide mit `where`: eine für Lissabon, eine für die ähnlichen Ziele.
- [ ] Die ähnlichen Ziele von Lissabon erscheinen in der Reihenfolge Marrakesch, Edinburgh, New York City.
- [ ] `/destinations/gibt-es-nicht` zeigt weiterhin „Reiseziel nicht gefunden“.
- [ ] Bei einer leeren Liste von IDs fragt `getDestinationsByIds` die Datenbank nicht ab.

**Hinweise**

- `eq` und `inArray` importieren Sie aus `drizzle-orm`.
- Eine Abfrage mit Drizzle liefert immer ein Array. `const [row] = await …` nimmt den ersten Eintrag.
- `where id in (…)` legt keine Reihenfolge fest. Stellen Sie sie nach der Abfrage selbst wieder her, zum Beispiel mit einer `Map`.
- Seite und `generateMetadata` brauchen beide das Reiseziel. Trotzdem läuft die Abfrage nur einmal, weil Sie `getDestination` in Aufgabe 5 mit `cache` umschlossen haben.
- **Prisma statt Drizzle:** `findUnique({ where: { slug } })` und `findMany({ where: { id: { in: ids } } })`.
- Dokumentation: [Filter in Drizzle](https://orm.drizzle.team/docs/operators)

<details>
<summary>Show solution</summary>
<p>

**/src/services/destination.service.ts** (Ausschnitt)

```ts
import { asc, eq, inArray } from 'drizzle-orm';
```

```ts
/**
 * Lädt ein Reiseziel anhand seiner URL-Kennung (Detailseite).
 *
 * @param slug - URL-Kennung, z. B. „lissabon-pt“
 * @returns Reiseziel oder `null`, wenn es keins gibt
 */
export async function getDestinationBySlug(slug: string): Promise<Destination | null> {
  const [row] = await db.select().from(destinations).where(eq(destinations.slug, slug));
  return row ? toDestination(row) : null;
}

/**
 * Lädt mehrere Reiseziele, z. B. „Ähnliche Reiseziele“ der Detailseite.
 *
 * @param ids - IDs aus `details.similarDestinationIds`
 * @returns Gefundene Reiseziele in der Reihenfolge von `ids`; unbekannte IDs fehlen
 */
export async function getDestinationsByIds(ids: number[]): Promise<Destination[]> {
  if (ids.length === 0) return [];
  const rows = await db.select().from(destinations).where(inArray(destinations.id, ids));
  const byId = new Map(rows.map((row) => [row.id, toDestination(row)]));
  return ids.flatMap((id) => byId.get(id) ?? []);
}
```

</p>
</details>

## 8.3 Änderungen in der Datenbank prüfen

1. Bauen Sie die Anwendung und starten Sie sie im Produktionsmodus:

   ```bash
   pnpm build
   pnpm start
   ```

2. Ändern Sie bei laufender Anwendung den Titel von Lissabon in der Datenbank:

   ```bash
   docker compose exec db psql -U travel_planner -c "update destinations set title = 'Lisboa' where slug = 'lissabon-pt'"
   ```

3. Laden Sie den Katalog und die Detailseite neu.
4. Setzen Sie nun einen ungültigen Wert und laden Sie den Katalog noch einmal:

   ```bash
   docker compose exec db psql -U travel_planner -c "update destinations set season = 'Regenzeit' where slug = 'lissabon-pt'"
   ```

5. Stellen Sie die Daten mit `pnpm db:seed` wieder her.

**Akzeptanzkriterien**

- [ ] Nach Schritt 3 steht auf beiden Seiten „Lisboa“, ohne dass Sie die Anwendung neu gebaut haben.
- [ ] Nach Schritt 4 erscheint im Katalog Ihre Fehlerseite aus Aufgabe 4. Im Terminal nennt Zod die Spalte `season`.
- [ ] Nach Schritt 5 zeigt der Katalog wieder zwölf Reiseziele, darunter Lissabon.
- [ ] Sie können erklären, warum `/destinations` und `/destinations/[slug]` in der Ausgabe von `pnpm build` mit `ƒ` gekennzeichnet sind.

**Hinweise**

- `○` steht für Seiten, die beim Build einmal erzeugt werden, `ƒ` für Seiten, die bei jeder Anfrage auf dem Server entstehen.
- Arbeiten Sie mit Neon, führen Sie das SQL im SQL Editor aus, oder ändern Sie die Werte in `pnpm db:studio`.
- Jeder Aufruf des Katalogs fragt die Datenbank ab, auch wenn sich nichts geändert hat. Das verbessern Sie in Aufgabe 12.

<details>
<summary>Show solution</summary>
<p>

- **Katalogseite:** Sie liest `searchParams`. Die Werte sind erst bei der Anfrage bekannt, deshalb rendert Next.js die Seite jedes Mal neu.
- **Detailseite:** Beim Build ist nicht bekannt, welche Werte `slug` annehmen kann. Dafür wäre `generateStaticParams` nötig. Ohne diese Funktion entsteht auch diese Seite bei jeder Anfrage.

</p>
</details>

## Lösung vergleichen

Zeigt alle Änderungen dieser Aufgabe:

```bash
git diff origin/solution-7-datenmodell-des-travel-planners-erstellen origin/solution-8-reiseziele-und-detailinformationen-dynamisch-laden
```
