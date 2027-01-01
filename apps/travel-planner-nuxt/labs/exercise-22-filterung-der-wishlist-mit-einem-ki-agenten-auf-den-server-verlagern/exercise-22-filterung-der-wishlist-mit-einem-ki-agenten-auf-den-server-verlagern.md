- [22. Filterung der Wishlist mit einem KI-Agenten auf den Server verlagern](#22-filterung-der-wishlist-mit-einem-ki-agenten-auf-den-server-verlagern)
  - [22.1 Suche und Filter in die Datenbank verlagern](#221-suche-und-filter-in-die-datenbank-verlagern)
  - [22.2 Paginierung ergänzen](#222-paginierung-ergänzen)

Bearbeitungszeit: 45 Minuten

The solution branch for the whole lab is `solution-22-filterung-der-wishlist-mit-einem-ki-agenten-auf-den-server-verlagern`

# 22. Filterung der Wishlist mit einem KI-Agenten auf den Server verlagern

In dieser Aufgabe setzt der Agent Ihren Auftrag um. Sie prüfen den Plan, begleiten die Umsetzung und testen das Ergebnis.

**Ausgangslage**

- `AGENTS.md` und der Auftrag `docs/auftrag-wishlist-suche.md` sind fertig. Fehlt Ihnen etwas, übernehmen Sie die Musterlösung aus Aufgabe 21.
- Alle bisherigen Änderungen sind committet.
- In der Wishlist liegen mindestens sechs Einträge, davon zwei mit dem Tag „Strand“. Das zweite Konto aus Aufgabe 18 hat andere Einträge.
- Kopieren Sie erst für 22.2 den Inhalt von `files` aus dem Lab-Ordner in Ihr Projekt. Er enthält die Oberfläche der Paginierung.

## 22.1 Suche und Filter in die Datenbank verlagern

1. Geben Sie dem Agenten den Auftrag und lassen Sie sich den Plan zeigen.
2. Prüfen Sie den Plan, bevor Sie ihn freigeben:
   - Bleibt `userId` in jeder Abfrage?
   - Verwendet der Plan vorhandene Funktionen, oder entstehen Doppelungen?
   - Woher kommen die Tags für die Filterleiste?
   - Ist etwas dabei, das Sie nicht beauftragt haben?
3. Lassen Sie den Plan umsetzen. Greifen Sie ein, wenn der Agent vom Plan abweicht.
4. Prüfen Sie alle Akzeptanzkriterien aus Ihrem Auftrag selbst im Browser.
5. Lesen Sie den gesamten Diff und committen Sie das Ergebnis.

**Akzeptanzkriterien**

- [ ] `/wishlist?search=japan` zeigt Kyoto, `/wishlist?tags=Strand&sort=price` die passenden Einträge nach Preis sortiert.
- [ ] Eine Suche nach `%` oder `_` liefert nicht alle Einträge.
- [ ] Beim Filtern bleiben alle Tags in der Filterleiste sichtbar.
- [ ] Mit dem zweiten Konto erscheinen keine fremden Einträge.
- [ ] `/api/wishlist/search?season=Quatsch` liefert den Status 400, ohne Anmeldung 401.
- [ ] `filterDestinations` kommt in der Wishlist-Seite nicht mehr vor. Der Katalog verwendet die Funktion weiterhin.
- [ ] `pnpm typecheck` und `pnpm build` laufen ohne Fehler durch.

**Hinweise**

- Behauptet der Agent, alle Kriterien seien erfüllt, fragen Sie: „Wie hast du das geprüft?“
- `ilike` sucht ohne Rücksicht auf Groß- und Kleinschreibung. `%` und `_` sind dabei Platzhalter. Stellen Sie ihnen einen Backslash voran.
- `arrayContains(wishlist.tags, tags)` prüft, ob **alle** gewählten Tags vorhanden sind.
- `and(…)` überspringt Bedingungen mit dem Wert `undefined`.
- Die Bedingung für die Suche besteht aus drei Teilen mit `or(…)`. Sie muss als Ganzes in `and(…)` stehen, sonst gilt `userId` nicht für alle Teile.
- Bekommt `useFetch` die Suchparameter als `computed`, lädt es bei jeder Änderung neu.
- **Prisma statt Drizzle:** `contains` mit `mode: 'insensitive'` und `hasEvery` für die Tags.
- Dokumentation: [Filter in Drizzle](https://orm.drizzle.team/docs/operators), [useFetch](https://nuxt.com/docs/4.x/api/composables/use-fetch)

<details>
<summary>Show solution</summary>
<p>

Der Code Ihres Agenten sieht anders aus. Entscheidend sind die Akzeptanzkriterien.

**/shared/schemas/wishlist-search.schema.ts**

```ts
/* Imports */
import { z } from 'zod';

import {
  DEFAULT_DESTINATION_FILTER,
  type DestinationFilter,
  sortDirectionSchema,
  sortFieldSchema,
} from './destination-filter.schema';
import { seasonSchema } from './destination.schema';

/* Constants */

/** Höchstlänge des Suchtexts. */
export const WISHLIST_SEARCH_MAX_LENGTH = 100;

/* Schemas */

/** Suchparameter der Adresse, umgewandelt in einen vollständigen Filter. */
export const wishlistSearchSchema = z
  .object({
    search: z.string().trim().max(WISHLIST_SEARCH_MAX_LENGTH).optional(),
    season: seasonSchema.optional(),
    /** Kommagetrennt, z. B. `Strand,Kultur`. */
    tags: z.string().optional(),
    sort: sortFieldSchema.optional(),
    dir: sortDirectionSchema.optional(),
  })
  .transform(
    ({ search, season, tags, sort, dir }): DestinationFilter => ({
      search: search ?? DEFAULT_DESTINATION_FILTER.search,
      season: season ?? DEFAULT_DESTINATION_FILTER.season,
      tags: [
        ...new Set(
          (tags ?? '')
            .split(',')
            .map((tag) => tag.trim())
            .filter(Boolean),
        ),
      ],
      sortField: sort ?? DEFAULT_DESTINATION_FILTER.sortField,
      sortDirection: dir ?? DEFAULT_DESTINATION_FILTER.sortDirection,
    }),
  );
```

**/server/api/wishlist/search.get.ts**

```ts
/* Imports */
import { defineHandler, getValidatedQuery } from 'nuxt/server';

import { wishlistSearchSchema } from '#shared/schemas/wishlist-search.schema';

import { searchWishlist } from '../../services/wishlist.service';

/* Handler */
export default defineHandler(async (event) => {
  const { user } = await requireUserSession(event);
  const filter = await getValidatedQuery(event, wishlistSearchSchema);
  return searchWishlist(user.id, filter);
});
```

**/server/services/wishlist.service.ts**

```diff
 /* Imports */
-import { and, asc, eq } from 'drizzle-orm';
+import { and, arrayContains, asc, desc, eq, ilike, or } from 'drizzle-orm';
 import { createSelectSchema } from 'drizzle-zod';

+import type { DestinationFilter } from '#shared/schemas/destination-filter.schema';
 import type { Destination } from '#shared/schemas/destination.schema';
 import type {
   CreateWishlist,
…
     .from(wishlist)
     .where(eq(wishlist.userId, userId))
     .orderBy(asc(wishlist.id));
+  return rows.map(toWishlist);
+}
+
+/**
+ * Maskiert `%`, `_` und `\` für ein LIKE-Muster.
+ *
+ * @remarks
+ * Der Suchtext geht als Parameter an die Datenbank, SQL-Injection ist also
+ * ausgeschlossen. In `ILIKE` wären `%` und `_` aber Platzhalter: „50%“ fände
+ * sonst auch „500 Euro“. PostgreSQL nutzt `\` als Standard-Escape-Zeichen.
+ *
+ * @param text - Suchtext
+ * @returns Text, in dem jedes Zeichen nur für sich selbst steht
+ */
+export function escapeLikePattern(text: string): string {
+  return text.replace(/[\\%_]/g, (char) => `\\${char}`);
+}
+
+/**
+ * Sucht und sortiert in der Wishlist eines Benutzers.
+ *
+ * @remarks
+ * Gleiche Regeln wie `filterDestinations` im Katalog: Suchtext in Titel, Land oder
+ * Beschreibung, Saison, alle gewählten Tags. Die Bedingung auf `userId` gilt immer.
+ * Bei gleichem Titel oder Preis entscheidet die ID, damit die Reihenfolge eindeutig ist.
+ *
+ * @param userId - ID des angemeldeten Benutzers
+ * @param filter - Geprüfter Filter aus den Suchparametern
+ */
+export async function searchWishlist(
+  userId: number,
+  filter: DestinationFilter,
+): Promise<Wishlist[]> {
+  const search = filter.search.trim();
+  const pattern = `%${escapeLikePattern(search)}%`;
+  const direction = filter.sortDirection === 'asc' ? asc : desc;
+  const sortColumn = filter.sortField === 'price' ? wishlist.price : wishlist.title;
+
+  const where = and(
+    eq(wishlist.userId, userId),
+    search
+      ? or(
+          ilike(wishlist.title, pattern),
+          ilike(wishlist.country, pattern),
+          ilike(wishlist.description, pattern),
+        )
+      : undefined,
+    filter.season ? eq(wishlist.season, filter.season) : undefined,
+    filter.tags.length > 0 ? arrayContains(wishlist.tags, filter.tags) : undefined,
+  );
+
+  const rows = await db
+    .select()
+    .from(wishlist)
+    .where(where)
+    .orderBy(direction(sortColumn), asc(wishlist.id));
   return rows.map(toWishlist);
 }

```

**/app/pages/(main)/(protected)/wishlist.vue**

```diff
   },
 });

-const visibleEntries = computed(() => filterDestinations(entries.value, filter.value));
 // Tags aus allen Einträgen, damit gewählte Tags beim Filtern nicht verschwinden
 const availableTags = computed(() => collectTags(entries.value));
+
+/* Suche auf dem Server */
+
+/** Suchparameter für die Server-Route, dieselben wie in der Adresse. */
+const searchQuery = computed(() => Object.fromEntries(toFilterParams(filter.value)));
+
+// Eigener Key: Die ganze Wishlist bleibt unter 'wishlist' für Anzahl, Tags und Katalog
+const {
+  data: visibleEntries,
+  status: searchStatus,
+  refresh: refreshSearch,
+} = await useFetch('/api/wishlist/search', {
+  query: searchQuery,
+  default: () => [],
+});
+
+// Ganze Wishlist geändert, z. B. nach dem Löschen: Treffer neu laden
+watch(entries, () => refreshSearch());

 /** Fehler ohne sichtbare Karte, z. B. weil der Eintrag ausgefiltert ist. */
 const removeErrorWithoutCard = computed(
…
         <FormError :message="removeError" />
       </div>

+      <ErrorState
+        v-if="searchStatus === 'error'"
+        title="Suche fehlgeschlagen"
+        message="Bitte versuche es in einem Moment noch einmal."
+        @retry="refreshSearch()"
+      />
       <EmptyState
-        v-if="visibleEntries.length === 0"
+        v-else-if="visibleEntries.length === 0"
         title="Keine passenden Einträge"
         description="Passe die Suche oder die Filter an, um mehr Einträge zu sehen."
       >
```

</p>
</details>

## 22.2 Paginierung ergänzen

1. Kopieren Sie den Inhalt von `files` in Ihr Projekt.
2. Schreiben Sie einen kurzen Auftrag für die Paginierung:
   - Seite und Seitengröße stehen als `page` und `pageSize` in der Adresse. `parsePagination` liest sie, `paginationSchema` prüft sie im Endpunkt.
   - Die Datenbank liefert nur die Einträge der aktuellen Seite und die Anzahl aller Treffer.
   - Gibt es die gewünschte Seite nicht, leitet die Seite auf die letzte vorhandene um.
   - Die Oberfläche kommt aus `ResultInfo` und `WishlistPagination`. Die Liste hat auf breiten Fenstern vier Spalten.
3. Lassen Sie den Agenten planen und umsetzen. Prüfen Sie danach wieder selbst.

**Akzeptanzkriterien**

- [ ] `/wishlist` zeigt vier Einträge je Seite und darüber zum Beispiel „Ziele 1–4 von 6“.
- [ ] Die Anzahl richtet sich nach dem Filter: `/wishlist?search=kyoto` zeigt „Ziele 1 von 1“.
- [ ] Beim Blättern bleiben die Filter erhalten. Ändern Sie einen Filter, beginnt die Liste wieder auf Seite 1.
- [ ] `/wishlist?page=99` führt zur letzten Seite.
- [ ] Mit `/wishlist?pageSize=1` erscheint jeder Eintrag genau einmal, wenn Sie alle Seiten durchblättern.

**Hinweise**

- Seite und Anzahl müssen dieselbe Bedingung verwenden. Sonst passt die Zahl der Seiten nicht zu den Treffern.
- `db.$count(wishlist, bedingung)` liefert die Anzahl, `.limit(…)` und `.offset(…)` die Einträge der Seite. Beide Abfragen können gleichzeitig laufen.
- Die `id` als zweites Sortierkriterium macht die Reihenfolge eindeutig, wenn zwei Einträge gleich viel kosten.
- Dokumentation: [Limit und Offset](https://orm.drizzle.team/docs/guides/limit-offset-pagination), [Pagination in Nuxt UI](https://ui.nuxt.com/docs/components/pagination)

<details>
<summary>Show solution</summary>
<p>

**/server/api/wishlist/search.get.ts**

```diff
 import { defineHandler, getValidatedQuery } from 'nuxt/server';

 import { wishlistSearchSchema } from '#shared/schemas/wishlist-search.schema';
+import { paginationSchema } from '#shared/utils/pagination-params';

 import { searchWishlist } from '../../services/wishlist.service';

…
 export default defineHandler(async (event) => {
   const { user } = await requireUserSession(event);
   const filter = await getValidatedQuery(event, wishlistSearchSchema);
-  return searchWishlist(user.id, filter);
+  const pagination = await getValidatedQuery(event, paginationSchema);
+  const result = await searchWishlist(user.id, filter, pagination);
+  return { ...result, ...pagination };
 });
```

**/server/services/wishlist.service.ts**

```diff
   Wishlist,
   WishlistFormValues,
 } from '#shared/schemas/wishlist.schema';
+import type { Pagination } from '#shared/utils/pagination-params';

 import { destinationDetailsSchema, seasonSchema } from '#shared/schemas/destination.schema';

…
   return text.replace(/[\\%_]/g, (char) => `\\${char}`);
 }

+/** Eine Seite der Wishlist und die Anzahl aller Treffer. */
+export interface WishlistSearchResult {
+  items: Wishlist[];
+  total: number;
+}
+
 /**
  * Sucht und sortiert in der Wishlist eines Benutzers.
  *
…
 export async function searchWishlist(
   userId: number,
   filter: DestinationFilter,
-): Promise<Wishlist[]> {
+  { page, pageSize }: Pagination,
+): Promise<WishlistSearchResult> {
   const search = filter.search.trim();
   const pattern = `%${escapeLikePattern(search)}%`;
   const direction = filter.sortDirection === 'asc' ? asc : desc;
…
     filter.tags.length > 0 ? arrayContains(wishlist.tags, filter.tags) : undefined,
   );

-  const rows = await db
+  const [rows, total] = await Promise.all([
+    db
       .select()
       .from(wishlist)
       .where(where)
-    .orderBy(direction(sortColumn), asc(wishlist.id));
-  return rows.map(toWishlist);
+      .orderBy(direction(sortColumn), asc(wishlist.id))
+      .limit(pageSize)
+      .offset((page - 1) * pageSize),
+    db.$count(wishlist, where),
+  ]);
+  return { items: rows.map(toWishlist), total };
 }

 /**
```

**/app/pages/(main)/(protected)/wishlist.vue**

```diff
 /* Imports */
 import type { DestinationFilter } from '#shared/schemas/destination-filter.schema';
 import type { Wishlist } from '#shared/schemas/wishlist.schema';
+
+import { SORT_FIELD_LABELS } from '#shared/schemas/destination-filter.schema';

 /* Composables */
 useHead({ title: 'Meine Wishlist' });
…
 const filter = computed<DestinationFilter>({
   get: () => parseFilterParams(route.query),
   set: (value) => {
-    void router.replace({ query: Object.fromEntries(toFilterParams(value)) });
+    // `page` entfällt, die Liste beginnt wieder bei Seite 1; `pageSize` bleibt
+    void router.replace({
+      query: { ...Object.fromEntries(toFilterParams(value)), pageSize: route.query.pageSize },
+    });
   },
 });

…
 /* Suche auf dem Server */

 /** Suchparameter für die Server-Route, dieselben wie in der Adresse. */
-const searchQuery = computed(() => Object.fromEntries(toFilterParams(filter.value)));
+const searchQuery = computed(() => ({
+  ...Object.fromEntries(toFilterParams(filter.value)),
+  ...parsePagination(route.query),
+}));

 // Eigener Key: Die ganze Wishlist bleibt unter 'wishlist' für Anzahl, Tags und Katalog
 const {
-  data: visibleEntries,
+  data: result,
   status: searchStatus,
   refresh: refreshSearch,
 } = await useFetch('/api/wishlist/search', {
   query: searchQuery,
-  default: () => [],
+  default: () => ({ items: [], total: 0, page: 1, pageSize: DEFAULT_PAGE_SIZE }),
 });
+/** Einträge der aktuellen Seite. */
+const visibleEntries = computed(() => result.value.items);

 // Ganze Wishlist geändert, z. B. nach dem Löschen: Treffer neu laden
 watch(entries, () => refreshSearch());
+
+// Seite gibt es nicht (mehr), z. B. ?page=9: weiter auf die letzte
+await redirectToLastPage();
+watch(result, () => redirectToLastPage());

 /** Fehler ohne sichtbare Karte, z. B. weil der Eintrag ausgefiltert ist. */
 const removeErrorWithoutCard = computed(
…

 /* Functions */

+/** Ersetzt die Adresse, wenn `page` hinter der letzten Seite liegt. */
+async function redirectToLastPage() {
+  const { total, page, pageSize } = result.value;
+  const pageCount = Math.max(1, Math.ceil(total / pageSize));
+  if (searchStatus.value !== 'success' || page <= pageCount) return;
+
+  await navigateTo(
+    { path: route.path, query: { ...route.query, page: pageCount }, hash: route.hash },
+    { replace: true },
+  );
+}
+
 /** Nächste Reise zu einem Eintrag (läuft gerade oder beginnt als nächste). */
 function nextTripOf(entry: Wishlist) {
   return findNextTrip(
…
   );
 }

-/** Alle Filter zurücksetzen. */
+/** Alle Filter zurücksetzen; die gewählte Seitengröße bleibt. */
 function resetFilter() {
-  void router.replace({ query: {} });
+  void router.replace({ query: { pageSize: route.query.pageSize } });
 }

 /** Entfernt einen Eintrag nach der Rückfrage in der Karte. */
…
         <h2 class="sr-only">
           Gemerkte Reiseziele
         </h2>
-        <ul class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
+        <ResultInfo
+          :page="result.page"
+          :page-size="result.pageSize"
+          :total="result.total"
+        />
+        <ul
+          class="grid gap-6 transition-opacity sm:grid-cols-2 xl:grid-cols-4"
+          :class="{ 'opacity-60': searchStatus === 'pending' }"
+        >
           <li
             v-for="(entry, index) in visibleEntries"
             :key="entry.id"
…
             </DestinationCard>
           </li>
         </ul>
+        <WishlistPagination
+          :page="result.page"
+          :page-size="result.pageSize"
+          :total="result.total"
+          :sort-label="SORT_FIELD_LABELS[filter.sortField]"
+        />
       </template>
     </template>

```

</p>
</details>

## Lösung vergleichen

Zeigt alle Änderungen dieser Aufgabe:

```bash
git diff origin/solution-19-kalender-export-als-modul-und-ui-komponenten-als-layer-bereitstellen origin/solution-22-filterung-der-wishlist-mit-einem-ki-agenten-auf-den-server-verlagern
```
