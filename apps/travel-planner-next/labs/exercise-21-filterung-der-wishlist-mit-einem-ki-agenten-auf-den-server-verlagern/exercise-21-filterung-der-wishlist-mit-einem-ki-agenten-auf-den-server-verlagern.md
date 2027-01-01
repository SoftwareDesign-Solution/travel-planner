- [21. Filterung der Wishlist mit einem KI-Agenten auf den Server verlagern](#21-filterung-der-wishlist-mit-einem-ki-agenten-auf-den-server-verlagern)
  - [21.1 Suche und Filter in die Datenbank verlagern](#211-suche-und-filter-in-die-datenbank-verlagern)
  - [21.2 Paginierung ergänzen](#212-paginierung-ergänzen)

Bearbeitungszeit: 55 Minuten

The solution branch for the whole lab is `solution-21-filterung-der-wishlist-mit-einem-ki-agenten-auf-den-server-verlagern`

# 21. Filterung der Wishlist mit einem KI-Agenten auf den Server verlagern

In dieser Aufgabe setzt der Agent Ihren Auftrag um. Sie prüfen den Plan, begleiten die Umsetzung und testen das Ergebnis.

**Ausgangslage**

- `AGENTS.md` und der Auftrag `docs/auftrag-wishlist-filter.md` sind fertig. Fehlt Ihnen etwas, übernehmen Sie die Musterlösung aus Aufgabe 20.
- Alle bisherigen Änderungen sind committet.
- In der Wishlist liegen mindestens sechs Einträge, davon zwei mit dem Tag „Strand“. Das zweite Konto aus Aufgabe 18 hat andere Einträge.
- Kopieren Sie erst für 21.2 den Inhalt von `files` aus dem Lab-Ordner in Ihr Projekt. Er enthält die Oberfläche der Paginierung.

## 21.1 Suche und Filter in die Datenbank verlagern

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
- [ ] `filterDestinations` kommt in der Wishlist-Seite nicht mehr vor. Der Katalog verwendet die Funktion weiterhin.
- [ ] `pnpm typecheck` und `pnpm build` laufen ohne Fehler durch.

**Hinweise**

- Behauptet der Agent, alle Kriterien seien erfüllt, fragen Sie: „Wie hast du das geprüft?“
- `ilike` sucht ohne Rücksicht auf Groß- und Kleinschreibung. `%` und `_` sind dabei Platzhalter. Stellen Sie ihnen einen Backslash voran.
- `arrayContains(wishlist.tags, tags)` prüft, ob **alle** gewählten Tags vorhanden sind.
- `and(…)` überspringt Bedingungen mit dem Wert `undefined`.
- Die Bedingung für die Suche besteht aus drei Teilen mit `or(…)`. Sie muss als Ganzes in `and(…)` stehen, sonst gilt `userId` nicht für alle Teile.
- Die `id` als zweites Sortierkriterium macht die Reihenfolge eindeutig, wenn zwei Einträge gleich viel kosten.
- **Prisma statt Drizzle:** `contains` mit `mode: 'insensitive'` und `hasEvery` für die Tags.
- Dokumentation: [Filter in Drizzle](https://orm.drizzle.team/docs/operators)

<details>
<summary>Show solution</summary>
<p>

Der Code Ihres Agenten sieht anders aus. Entscheidend sind die Akzeptanzkriterien.

**/src/services/wishlist.service.ts** (Ausschnitt)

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
 * Lädt die Wishlist eines Benutzers, gefiltert und sortiert.
 *
 * @param userId - ID des angemeldeten Benutzers
 * @param filter - Filter und Sortierung
 * @returns Passende Einträge
 */
export async function getFilteredWishlist(
  userId: number,
  filter: DestinationFilter,
): Promise<Wishlist[]> {
  const direction = filter.sortDirection === 'asc' ? asc : desc;
  const column = filter.sortField === 'price' ? wishlist.price : wishlist.title;

  const rows = await db
    .select()
    .from(wishlist)
    .where(buildWhere(userId, filter))
    .orderBy(direction(column), asc(wishlist.id));
  return rows.map(toWishlist);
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
   const { userId, user } = await verifySession('/wishlist');
-  const [entries, trips, params] = await Promise.all([
-    getWishlist(userId),
+  const params = await searchParams;
+  const filter = parseFilterParams(params);
+  const [entries, { entryCount, availableTags }, trips] = await Promise.all([
+    getFilteredWishlist(userId, filter),
+    // Anzahl und Tags aus allen Einträgen, damit gewählte Tags beim Filtern nicht verschwinden
+    getWishlistOverview(userId),
     getTrips(userId),
-    searchParams,
   ]);
 
   /* Derived Values */
-  const filter = parseFilterParams(params);
-  const visibleEntries = filterDestinations(entries, filter);
-  // Tags aus allen Einträgen, damit gewählte Tags beim Filtern nicht verschwinden
-  const availableTags = collectTags(entries);
…
-      {entries.length === 0 ? (
+      {entryCount === 0 ? (
…
-          {visibleEntries.length === 0 ? (
+          {entries.length === 0 ? (
…
-              items={visibleEntries}
+              items={entries}
```

</p>
</details>

## 21.2 Paginierung ergänzen

1. Kopieren Sie den Inhalt von `files` in Ihr Projekt. `DestinationGrid.tsx` ersetzt die vorhandene Datei und kennt jetzt die Prop `columns`.
2. Schreiben Sie einen kurzen Auftrag für die Paginierung:
   - Seite und Seitengröße stehen als `page` und `pageSize` in der Adresse. `parsePagination` liest sie.
   - Die Datenbank liefert nur die Einträge der aktuellen Seite und die Anzahl aller Treffer.
   - Gibt es die gewünschte Seite nicht, leitet die Seite auf die letzte vorhandene um.
   - Die Oberfläche kommt aus `ResultInfo`, `Pagination` und `DestinationGrid` mit vier Spalten.
3. Lassen Sie den Agenten planen und umsetzen. Prüfen Sie danach wieder selbst.

**Akzeptanzkriterien**

- [ ] `/wishlist` zeigt vier Einträge je Seite und darüber zum Beispiel „Ziele 1–4 von 6“.
- [ ] Die Anzahl richtet sich nach dem Filter: `/wishlist?search=kyoto` zeigt „1 von 1“.
- [ ] Beim Blättern bleiben die Filter erhalten. Ändern Sie einen Filter, beginnt die Liste wieder auf Seite 1.
- [ ] `/wishlist?page=99` führt zur letzten Seite.
- [ ] Mit `/wishlist?pageSize=1` erscheint jeder Eintrag genau einmal, wenn Sie alle Seiten durchblättern.

**Hinweise**

- Seite und Anzahl müssen dieselbe Bedingung verwenden. Sonst passt die Zahl der Seiten nicht zu den Treffern.
- `db.$count(wishlist, bedingung)` liefert die Anzahl, `.limit(…)` und `.offset(…)` die Einträge der Seite. Beide Abfragen können gleichzeitig laufen.
- `hrefFor(params, seite)` baut die Adresse einer Seite und behält alle anderen Parameter.
- Dokumentation: [Limit und Offset](https://orm.drizzle.team/docs/guides/limit-offset-pagination)

<details>
<summary>Show solution</summary>
<p>

**/src/services/wishlist.service.ts** (ersetzt `getFilteredWishlist`)

```ts
/** Eine Seite der Wishlist und die Anzahl aller Treffer. */
export interface WishlistPageResult {
  items: Wishlist[];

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
```

**/src/app/(main)/(protected)/wishlist/page.tsx**

```tsx
/* Imports */
import type { Metadata } from 'next';

import Link from 'next/link';
import { redirect } from 'next/navigation';

import { DestinationGrid } from '@/components/DestinationGrid';
import { Pagination } from '@/components/pagination/Pagination';
import { ResultInfo } from '@/components/pagination/ResultInfo';
import { PlanTripButton } from '@/components/trips/PlanTripButton';
import { TripPlannedHint } from '@/components/trips/TripPlannedHint';
import { EmptyState } from '@/components/ui/EmptyState';
import { UrlDestinationFilters } from '@/components/UrlDestinationFilters';
import { WishlistEntryActions } from '@/components/wishlist/WishlistEntryActions';
import { verifySession } from '@/lib/session';
import { SORT_FIELD_LABELS } from '@/schemas/destination-filter.schema';
import { toWishlistFormInput } from '@/schemas/wishlist.schema';
import { getTrips } from '@/services/trip.service';
import { getWishlistOverview, getWishlistPage } from '@/services/wishlist.service';
import { parseFilterParams, type SearchParamsRecord } from '@/utils/destination-filter-params';
import { toIsoDate } from '@/utils/iso-date';
import { DEFAULT_PAGE_SIZE, hrefFor, parsePagination } from '@/utils/pagination-params';
import { findNextTrip } from '@/utils/trip-dates';

/* Metadata */
export const metadata: Metadata = {
  title: 'Meine Wishlist',
};

/* Props */
interface WishlistPageProps {
  /** Suchparameter der Adresse (Filter); seit Next.js 15 als Promise. */
  searchParams: Promise<SearchParamsRecord>;
}

/* Component */
export default async function WishlistPage({ searchParams }: WishlistPageProps) {
  /* Daten */
  const { userId, user } = await verifySession('/wishlist');
  const params = await searchParams;
  const filter = parseFilterParams(params);
  const { page, pageSize } = parsePagination(params);
  const [{ items, total }, { entryCount, availableTags }, trips] = await Promise.all([
    getWishlistPage(userId, filter, { page, pageSize }),
    // Anzahl und Tags aus allen Einträgen, damit gewählte Tags beim Filtern nicht verschwinden
    getWishlistOverview(userId),
    getTrips(userId),
  ]);

  // Seite gibt es nicht (mehr), z. B. ?page=9: auf die letzte umleiten
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  if (page > pageCount) redirect(hrefFor(params, pageCount));

  /* Derived Values */
  // Zurücksetzen entfernt die Filter, die gewählte Seitengröße bleibt
  const resetHref = pageSize === DEFAULT_PAGE_SIZE ? '/wishlist' : `/wishlist?pageSize=${pageSize}`;
  // Heutiger Tag vom Server (gleicher Wert für Hinweis und Formular, kein Hydration Mismatch)
  const today = toIsoDate(new Date());

  /* Render */
  return (
    <section className="page-container py-10">
      <header className="mb-8">
        <h1 className="font-display text-4xl">Meine Wishlist</h1>
        <p className="mt-2 text-[15px] text-ink-soft">
          Hallo {user.firstName}, hier sammelst du deine Reiseziele.
        </p>
      </header>

      {entryCount === 0 ? (
        <EmptyState
          title="Deine Wishlist ist noch leer"
          description="Merke dir Reiseziele aus dem Katalog, um sie hier zu sammeln."
          action={
            <Link href="/destinations" className="btn-primary inline-block">
              Ziele entdecken
            </Link>
          }
        />
      ) : (
        <>
          <UrlDestinationFilters filter={filter} availableTags={availableTags} />

          {total === 0 ? (
            <EmptyState
              title="Keine passenden Einträge"
              description="Passe die Suche oder die Filter an, um mehr Einträge zu sehen."
              action={
                <Link href={resetHref} className="btn-ghost inline-block">
                  Filter zurücksetzen
                </Link>
              }
            />
          ) : (
            // group: LinkPending und PageSizeSelect melden darüber, dass die nächste Seite lädt
            <div className="group">
              <h2 className="sr-only">Gemerkte Reiseziele</h2>
              <ResultInfo page={page} pageSize={pageSize} total={total} params={params} />
              <div className="transition-opacity group-has-data-pending:opacity-60">
                <DestinationGrid
                  items={items}
                  columns={4}
                  // Nur Kopien aus dem Katalog haben eine Detailseite
                  getHref={(entry) =>
                    entry.destinationId ? `/destinations/${entry.slug}` : undefined
                  }
                  renderActions={(entry) => {
                    const nextTrip = findNextTrip(
                      trips.filter((trip) => trip.wishlistId === entry.id),
                      today,
                    );
                    return (
                      <div className="flex flex-col gap-2 pt-1">
                        {nextTrip && <TripPlannedHint startDate={nextTrip.startDate} />}
                        {/* Nur die Kartendaten an den Browser, nicht `details` */}
                        <PlanTripButton
                          entry={{
                            id: entry.id,
                            title: entry.title,
                            country: entry.country,
                            imageUrl: entry.imageUrl,
                            price: entry.price,
                            duration: entry.duration,
                            durationMax: entry.durationMax,
                          }}
                          today={today}
                        />
                        <WishlistEntryActions
                          id={entry.id}
                          title={entry.title}
                          formValues={toWishlistFormInput(entry)}
                        />
                      </div>
                    );
                  }}
                />
              </div>
              <Pagination
                page={page}
                pageCount={pageCount}
                params={params}
                sortLabel={SORT_FIELD_LABELS[filter.sortField]}
              />
            </div>
          )}
        </>
      )}
    </section>
  );
}
```

</p>
</details>

## Lösung vergleichen

Zeigt alle Änderungen dieser Aufgabe:

```bash
git diff origin/solution-17-wishlist-absichern-und-reiseplaene-mit-eigentuemerpruefung-ergaenzen origin/solution-21-filterung-der-wishlist-mit-einem-ki-agenten-auf-den-server-verlagern
```
