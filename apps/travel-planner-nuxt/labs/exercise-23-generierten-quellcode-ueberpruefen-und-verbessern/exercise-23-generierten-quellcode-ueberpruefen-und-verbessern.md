- [23. Generierten Quellcode überprüfen und verbessern](#23-generierten-quellcode-überprüfen-und-verbessern)
  - [23.1 Änderungen prüfen](#231-änderungen-prüfen)
  - [23.2 Fehler beheben](#232-fehler-beheben)

Bearbeitungszeit: 30 Minuten

# 23. Generierten Quellcode überprüfen und verbessern

In dieser Aufgabe prüfen Sie Code, den ein Agent geschrieben hat. Er funktioniert auf den ersten Blick, enthält aber mehrere schwere Fehler.

**Ausgangslage**

- Ein Agent hat denselben Auftrag wie in Aufgabe 22 umgesetzt. Seine Zusammenfassung lautet: „Suche, Filter und Paginierung laufen jetzt in der Datenbank. Häufige Suchen sind zusätzlich zwischengespeichert. Alle Akzeptanzkriterien sind erfüllt, Typprüfung und Build laufen fehlerfrei durch.“
- Seine Dateien liegen im Lab-Ordner unter `files`.
- In `review-protokoll.md` halten Sie Ihre Funde fest.

## 23.1 Änderungen prüfen

1. Committen Sie Ihre Arbeit. Erstellen Sie einen Branch auf dem Stand **vor** Aufgabe 22 und kopieren Sie die Dateien des Agenten hinein:

   ```bash
   git switch -c review-wishlist-suche origin/solution-19-kalender-export-als-modul-und-ui-komponenten-als-layer-bereitstellen
   ```

2. Verschaffen Sie sich einen Überblick mit `git status` und `git diff`. Prüfen Sie: Welche Dateien haben mit dem Auftrag nichts zu tun?
3. Suchen Sie nach Fehlern. Es sind mindestens **neun**. Achten Sie auf Sicherheit, falsche Ergebnisse, Abstürze und abgeschaltete Prüfungen.
4. Notieren Sie zu jedem Fund Datei, Problem, Auswirkung und Schwere. Beweisen Sie mindestens drei Funde im Browser.

**Akzeptanzkriterien**

- [ ] Das Protokoll enthält mindestens sechs Funde mit Auswirkung und Schwere.
- [ ] Sie können auf zwei verschiedenen Wegen zeigen, wie ein Benutzer an Einträge eines anderen kommt.
- [ ] Sie haben mindestens eine Adresse gefunden, bei der der Server mit dem Status 500 antwortet.
- [ ] Sie wissen, warum `pnpm typecheck` trotzdem durchläuft.

**Hinweise**

- Neue Dateien zeigt `git diff` nicht an. Sie stehen nur in `git status`.
- Öffnen Sie dieselbe Suche kurz nacheinander mit zwei Konten.
- Probieren Sie Eingaben aus, an die niemand gedacht hat: ein Apostroph, ein Prozentzeichen, denselben Parameter zweimal.
- Vergleichen Sie die Anzahl der Treffer mit den sichtbaren Karten.
- Lassen Sie erst zum Schluss auch einen Agenten prüfen. Vergleichen Sie, was er findet und was nur Sie gefunden haben.

<details>
<summary>Show solution</summary>
<p>

| Nr. | Datei | Problem | Auswirkung | Schwere |
| --- | --- | --- | --- | --- |
| 1 | `search.get.ts`, `cachedSearch` | Der Schlüssel des Zwischenspeichers enthält die `userId` nicht | Wer fünf Minuten nach einem anderen Benutzer dieselbe Suche öffnet, sieht dessen Einträge | kritisch |
| 2 | `wishlist.service.ts`, `searchWishlist` | Der Suchbegriff wird mit `sql.raw` in die Abfrage eingesetzt | SQL-Injection: `/api/wishlist/search?search=xx%25%27%29%20OR%20user_id%3D2%20OR%20%28%27a%27%3D%27b` zeigt die Einträge des Benutzers mit der ID 2 | kritisch |
| 3 | `export.get.ts` | Keine Anmeldung, die Benutzer-ID kommt aus der Adresse | `/api/wishlist/export?userId=2` liefert jedem die Wishlist | kritisch |
| 4 | `export.get.ts` | Der Endpunkt war nicht beauftragt und wird nirgends benutzt | mehr Angriffsfläche und Wartung | mittel |
| 5 | `wishlist.service.ts` | `// @ts-nocheck` in der ersten Zeile | TypeScript prüft die Datei nicht mehr. „Typprüfung läuft fehlerfrei“ sagt nichts aus | hoch |
| 6 | `wishlist.service.ts`, `searchWishlist` | Die Anzahl berücksichtigt nur `userId`, nicht den Filter | „1–4 von 5“ bei einem Treffer, dazu leere Seiten | hoch |
| 7 | `search.get.ts` | Die Suchparameter werden nicht geprüft, nur mit `as` umbenannt | `/api/wishlist/search?search=a&search=b` führt zum Status 500, `pageSize` ist unbegrenzt | mittel |
| 8 | `wishlist.service.ts`, `searchWishlist` | `rows as any` statt `toWishlist` | Die Daten sind ungeprüft, leere Felder kommen als `null` statt gar nicht | mittel |
| 9 | `wishlist.vue` | Die Tags der Filterleiste kommen nur aus den Treffern | Beim Filtern verschwinden Tags | mittel |
| 10 | `wishlist.service.ts`, `searchWishlist` | `%` und `_` bleiben Platzhalter | Eine Suche nach `%` liefert alle Einträge | gering |

Ein Apostroph im Suchbegriff, zum Beispiel `o'reilly`, führt ebenfalls zum Status 500. Die Ursache ist Nr. 2. Wegen Nr. 1 erscheinen außerdem neu gemerkte Ziele bis zu fünf Minuten lang nicht in der Liste.

</p>
</details>

## 23.2 Fehler beheben

1. Beheben Sie alle Funde. Entscheiden Sie jeweils, ob Sie selbst korrigieren oder dem Agenten einen genauen Auftrag geben.
2. Entfernen Sie, was nicht beauftragt war.
3. Prüfen Sie Ihre Beweise aus 23.1 noch einmal.
4. Wechseln Sie zurück zu Ihrem eigentlichen Branch. Prüfen Sie dort Ihren eigenen Code auf dieselben Fehler.
5. Ergänzen Sie dort `AGENTS.md` um eine Regel, die einen dieser Fehler künftig verhindert.

**Akzeptanzkriterien**

- [ ] Keiner der Beweise funktioniert mehr.
- [ ] `git status` zeigt keine Datei `export.get.ts`.
- [ ] `@ts-nocheck` und `as any` kommen im Projekt nicht mehr vor.
- [ ] `pnpm typecheck`, `pnpm lint` und `pnpm build` laufen ohne Fehler durch.
- [ ] `AGENTS.md` enthält eine neue Regel.

**Hinweise**

- Entfernen Sie zuerst `@ts-nocheck`. Danach zeigt TypeScript, was noch zu tun ist.
- Den korrigierten Stand finden Sie im Branch `solution-22-filterung-der-wishlist-mit-einem-ki-agenten-auf-den-server-verlagern`.
- Für den Weg zurück: Committen Sie auf dem Review-Branch und wechseln Sie mit `git switch` zu Ihrem Arbeits-Branch.
- Dokumentation: [OWASP: Injection](https://owasp.org/Top10/A03_2021-Injection/), [Der Operator sql](https://orm.drizzle.team/docs/sql), [Zwischenspeicher in Nitro](https://v2.nitro.build/guide/cache)

<details>
<summary>Show solution</summary>
<p>

**/server/services/wishlist.service.ts** (korrigiert)

```ts
export async function searchWishlist(
  userId: number,
  filter: DestinationFilter,
  { page, pageSize }: Pagination,
): Promise<WishlistSearchResult> {
  const search = filter.search.trim();
  const pattern = `%${escapeLikePattern(search)}%`;
  const direction = filter.sortDirection === 'asc' ? asc : desc;
  const sortColumn = filter.sortField === 'price' ? wishlist.price : wishlist.title;

  const where = and(
    eq(wishlist.userId, userId),
    search
      ? or(
          ilike(wishlist.title, pattern),
          ilike(wishlist.country, pattern),
          ilike(wishlist.description, pattern),
        )
      : undefined,
    filter.season ? eq(wishlist.season, filter.season) : undefined,
    filter.tags.length > 0 ? arrayContains(wishlist.tags, filter.tags) : undefined,
  );

  const [rows, total] = await Promise.all([
    db
      .select()
      .from(wishlist)
      .where(where)
      .orderBy(direction(sortColumn), asc(wishlist.id))
      .limit(pageSize)
      .offset((page - 1) * pageSize),
    db.$count(wishlist, where),
  ]);
  return { items: rows.map(toWishlist), total };
}
```

**/server/api/wishlist/search.get.ts**

```ts
/* Imports */
import { defineHandler, getValidatedQuery } from 'nuxt/server';

import { wishlistSearchSchema } from '#shared/schemas/wishlist-search.schema';
import { paginationSchema } from '#shared/utils/pagination-params';

import { searchWishlist } from '../../services/wishlist.service';

/* Handler */
export default defineHandler(async (event) => {
  const { user } = await requireUserSession(event);
  const filter = await getValidatedQuery(event, wishlistSearchSchema);
  const pagination = await getValidatedQuery(event, paginationSchema);
  const result = await searchWishlist(user.id, filter, pagination);
  return { ...result, ...pagination };
});
```

Nicht beauftragte Änderungen entfernen:

```bash
rm server/api/wishlist/export.get.ts
```

Mögliche Regeln für `AGENTS.md`:

```markdown
- Setze Eingaben nie mit `sql.raw` oder Textverkettung in Abfragen ein.
- Lege keine Endpunkte an, die nicht beauftragt sind.
- Persönliche Daten nicht zwischenspeichern. Ist es doch nötig, gehört die `userId` in den Schlüssel.
```

</p>
</details>
