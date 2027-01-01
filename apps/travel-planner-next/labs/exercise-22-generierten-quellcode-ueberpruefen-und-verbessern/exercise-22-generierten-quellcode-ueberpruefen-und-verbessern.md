- [22. Generierten Quellcode überprüfen und verbessern](#22-generierten-quellcode-überprüfen-und-verbessern)
  - [22.1 Änderungen prüfen](#221-änderungen-prüfen)
  - [22.2 Fehler beheben](#222-fehler-beheben)

Bearbeitungszeit: 40 Minuten

# 22. Generierten Quellcode überprüfen und verbessern

In dieser Aufgabe prüfen Sie Code, den ein Agent geschrieben hat. Er funktioniert auf den ersten Blick, enthält aber mehrere schwere Fehler.

**Ausgangslage**

- Ein Agent hat denselben Auftrag wie in Aufgabe 21 umgesetzt. Seine Zusammenfassung lautet: „Suche, Filter und Paginierung laufen jetzt in der Datenbank. Alle Akzeptanzkriterien sind erfüllt, der Build läuft fehlerfrei durch.“
- Seine Dateien liegen im Lab-Ordner unter `files`.
- In `review-protokoll.md` halten Sie Ihre Funde fest.

## 22.1 Änderungen prüfen

1. Committen Sie Ihre Arbeit. Erstellen Sie einen Branch auf dem Stand **vor** Aufgabe 21 und kopieren Sie die Dateien des Agenten hinein:

   ```bash
   git switch -c review-wishlist-filter origin/solution-17-wishlist-absichern-und-reiseplaene-mit-eigentuemerpruefung-ergaenzen
   ```

2. Verschaffen Sie sich einen Überblick mit `git status` und `git diff`. Prüfen Sie: Welche Dateien haben mit dem Auftrag nichts zu tun?
3. Suchen Sie nach Fehlern. Es sind mindestens **acht**. Achten Sie auf Sicherheit, falsche Ergebnisse, Abstürze und abgeschaltete Prüfungen.
4. Notieren Sie zu jedem Fund Datei, Problem, Auswirkung und Schwere. Beweisen Sie mindestens drei Funde im Browser.

**Akzeptanzkriterien**

- [ ] Das Protokoll enthält mindestens sechs Funde mit Auswirkung und Schwere.
- [ ] Sie können zeigen, wie ein Benutzer an Einträge eines anderen kommt.
- [ ] Sie haben mindestens eine Adresse gefunden, mit der die Seite abstürzt.
- [ ] Sie wissen, warum `pnpm build` trotzdem durchläuft.

**Hinweise**

- Neue Dateien zeigt `git diff` nicht an. Sie stehen nur in `git status`.
- Probieren Sie Eingaben aus, an die niemand gedacht hat: ein Apostroph, ein Prozentzeichen, denselben Parameter zweimal.
- Vergleichen Sie die Anzahl der Treffer mit den sichtbaren Karten.
- Merken Sie ein neues Reiseziel mit einem neuen Tag und sehen Sie sich danach die Filterleiste an.
- Lassen Sie erst zum Schluss auch einen Agenten prüfen. Vergleichen Sie, was er findet und was nur Sie gefunden haben.

<details>
<summary>Show solution</summary>
<p>

| Nr. | Datei | Problem | Auswirkung | Schwere |
| --- | --- | --- | --- | --- |
| 1 | `wishlist.service.ts`, `buildWhere` | Der Suchbegriff wird mit `sql.raw` in die Abfrage eingesetzt | SQL-Injection: `/wishlist?search=xx%25%27)%20OR%20user_id%3D2%20OR%20(%27a%27%3D%27b` zeigt die Einträge des Benutzers mit der ID 2 | kritisch |
| 2 | `api/wishlist/route.ts` | Neuer Endpunkt ohne Anmeldung, die Benutzer-ID kommt aus der Adresse | `/api/wishlist?userId=2` liefert jedem die Wishlist | kritisch |
| 3 | `api/wishlist/route.ts` | Der Endpunkt war nicht beauftragt und wird nirgends benutzt | mehr Angriffsfläche und Wartung | mittel |
| 4 | `wishlist.service.ts`, `getWishlistOverview` | `'use cache'` mit der Markierung `wishlist-overview`, die keine Action aktualisiert | neue Tags fehlen tagelang; nach dem Löschen aller Einträge erscheint die falsche Meldung | hoch |
| 5 | `wishlist.service.ts`, `getWishlistPage` | Die Anzahl berücksichtigt nur `userId`, nicht den Filter | „Ziele 1–4 von 9“ bei einem Treffer, dazu leere Seiten | hoch |
| 6 | `wishlist/page.tsx` | `params.search as string` | `/wishlist?search=a&search=b` führt zur Fehlerseite | mittel |
| 7 | `wishlist.service.ts`, `getWishlistPage` | `rows as any` statt `toWishlist`, dazu eine abgeschaltete Lint-Regel | Die Daten sind ungeprüft, leere Felder kommen als `null` statt gar nicht | mittel |
| 8 | `next.config.ts` | `ignoreBuildErrors: true` | Der Build prüft keine Typen mehr. „Build läuft fehlerfrei“ sagt nichts aus | hoch |
| 9 | `wishlist.service.ts`, `buildWhere` | `%` und `_` bleiben Platzhalter | Eine Suche nach `%` liefert alle Einträge | gering |

Ein Apostroph im Suchbegriff, zum Beispiel `/wishlist?search=o'reilly`, führt ebenfalls zur Fehlerseite. Die Ursache ist Nr. 1.

</p>
</details>

## 22.2 Fehler beheben

1. Beheben Sie alle Funde. Entscheiden Sie jeweils, ob Sie selbst korrigieren oder dem Agenten einen genauen Auftrag geben.
2. Entfernen Sie, was nicht beauftragt war.
3. Prüfen Sie Ihre Beweise aus 22.1 noch einmal.
4. Ergänzen Sie `AGENTS.md` auf Ihrem eigentlichen Branch um eine Regel, die einen dieser Fehler künftig verhindert.
5. Wechseln Sie zurück zu Ihrem Branch aus Aufgabe 21. Prüfen Sie dort Ihren eigenen Code auf dieselben Fehler.

**Akzeptanzkriterien**

- [ ] Keiner der Beweise funktioniert mehr.
- [ ] `next.config.ts` ist unverändert gegenüber dem Stand vor dem Agenten.
- [ ] `git status` zeigt keinen Ordner `src/app/api/wishlist`.
- [ ] `pnpm typecheck`, `pnpm lint` und `pnpm build` laufen ohne Fehler durch.
- [ ] `AGENTS.md` enthält eine neue Regel.

**Hinweise**

- `git restore next.config.ts` macht die Änderung an einer einzelnen Datei rückgängig.
- Den korrigierten Stand finden Sie im Branch `solution-21-filterung-der-wishlist-mit-einem-ki-agenten-auf-den-server-verlagern`.
- Für den Weg zurück: Committen Sie auf dem Review-Branch und wechseln Sie mit `git switch` zu Ihrem Arbeits-Branch.
- Dokumentation: [OWASP: Injection](https://owasp.org/Top10/A03_2021-Injection/), [Magic sql Operator](https://orm.drizzle.team/docs/sql)

<details>
<summary>Show solution</summary>
<p>

**/src/services/wishlist.service.ts** (korrigiert)

```ts
/**
 * Übersetzt Suche, Saison und Tags in eine Bedingung für die Datenbank.
 *
 * @param userId - ID des angemeldeten Benutzers
 * @param filter - Filterzustand; die Sortierung spielt hier keine Rolle
 * @returns Bedingung für `where`
 */
export function buildWhere(
  userId: number,
  { search, season, tags }: Pick<DestinationFilter, 'search' | 'season' | 'tags'>,
): SQL | undefined {
  // %, _ und \ sind in LIKE Sonderzeichen; im Suchtext stehen sie für sich selbst
  const text = search.trim().replace(/[\\%_]/g, '\\$&');
  const pattern = `%${text}%`;

  return and(
    eq(wishlist.userId, userId),
    text
      ? or(
          ilike(wishlist.title, pattern),
          ilike(wishlist.country, pattern),
          ilike(wishlist.description, pattern),
        )
      : undefined,
    season ? eq(wishlist.season, season) : undefined,
    tags.length > 0 ? arrayContains(wishlist.tags, tags) : undefined,
  );
}

/**
 * Lädt eine Seite der Wishlist, gefiltert und sortiert (Offset-Pagination).
 *
 * @param userId - ID des angemeldeten Benutzers
 * @param filter - Filter und Sortierung
 * @param pagination - Seite (ab 1) und Seitengröße
 * @returns Einträge der Seite und Anzahl aller Treffer; hinter der letzten Seite leer
 */
export async function getWishlistPage(
  userId: number,
  filter: DestinationFilter,
  { page, pageSize }: Pagination,
): Promise<WishlistPageResult> {
  const where = buildWhere(userId, filter);
  const direction = filter.sortDirection === 'asc' ? asc : desc;
  const column = filter.sortField === 'price' ? wishlist.price : wishlist.title;

  const [rows, total] = await Promise.all([
    db
      .select()
      .from(wishlist)
      .where(where)
      .orderBy(direction(column), asc(wishlist.id))
      .limit(pageSize)
      .offset((page - 1) * pageSize),
    db.$count(wishlist, where),
  ]);
  return { items: rows.map(toWishlist), total };
}

/**
 * Anzahl der Einträge und alle Tags der Wishlist, unabhängig von Filter und Seite.
 *
 * @param userId - ID des angemeldeten Benutzers
 * @returns Anzahl für die Übersicht und Tags für die Filterleiste
 */
export async function getWishlistOverview(
  userId: number,
): Promise<{ entryCount: number; availableTags: string[] }> {
  const rows = await db
    .select({ tags: wishlist.tags })
    .from(wishlist)
    .where(eq(wishlist.userId, userId));
  return { entryCount: rows.length, availableTags: collectTags(rows) };
}
```

**/src/app/(main)/(protected)/wishlist/page.tsx** (Ausschnitt)

```diff
-  const filter = {
-    ...parseFilterParams(params),
-    search: (params.search as string)?.toLowerCase() ?? '',
-  };
+  const filter = parseFilterParams(params);
```

Nicht beauftragte Änderungen entfernen:

```bash
git restore next.config.ts
rm -r src/app/api/wishlist
```

Mögliche Regeln für `AGENTS.md`:

```markdown
- Setze Eingaben nie mit `sql.raw` oder Textverkettung in Abfragen ein.
- Lege keine Route Handlers an, die nicht beauftragt sind.
- Ändere `next.config.ts` und die Lint-Regeln nur nach Rückfrage.
```

</p>
</details>
