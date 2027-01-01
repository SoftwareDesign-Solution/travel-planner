- [10. CRUD-Funktionen für die Wishlist implementieren](#10-crud-funktionen-für-die-wishlist-implementieren)
  - [10.1 Wishlist-Service erstellen](#101-wishlist-service-erstellen)
  - [10.2 Server Actions erstellen](#102-server-actions-erstellen)
  - [10.3 Wishlist-Seite und Merken-Button](#103-wishlist-seite-und-merken-button)

Bearbeitungszeit: 60 Minuten

The solution branch for the whole lab is `solution-10-crud-funktionen-fuer-die-wishlist-implementieren`

# 10. CRUD-Funktionen für die Wishlist implementieren

In dieser Aufgabe merken Sie Reiseziele aus dem Katalog in einer persönlichen Wishlist und löschen sie dort wieder. Sie schreiben dafür einen Service und Ihre ersten Server Actions.

**Ausgangslage**

- Die Tabellen `wishlist` und `users` sind vorhanden, das Testkonto Anna hat der Seed angelegt.
- `wishlistSchema`, `EmptyState`, `UrlDestinationFilters` und `filterDestinations` gehören zum Projekt.
- Kopieren Sie den Inhalt von `files` aus dem Lab-Ordner in Ihr Projekt:
  - `src/lib/session.ts` liefert vorläufig immer das Testkonto Anna. Die echte Anmeldung folgt in Aufgabe 13 bis 16.
  - `AddToWishlistAction` (in `components/wishlist`) und `EditDeleteActions` (in `components/ui`) zeigen die Buttons an, speichern aber nichts.
  - `loading.tsx` und `error.tsx` gehören zur neuen Wishlist-Seite.

## 10.1 Wishlist-Service erstellen

Ein Wishlist-Eintrag ist eine **Kopie** der Kartendaten. So kann ein Benutzer seinen Eintrag später ändern, ohne den Katalog zu verändern.

1. Ergänzen Sie in `src/services/destination.service.ts` die Funktion `getDestinationById(id)`. Sie liefert das Reiseziel oder `null`.
2. Erstellen Sie `src/services/wishlist.service.ts` mit diesen Funktionen:

   | Funktion | Aufgabe |
   | --- | --- |
   | `getWishlist(userId)` | Alle Einträge des Benutzers, nach `id` sortiert |
   | `findWishlistEntry(destinationId, userId)` | Eintrag zu einem Reiseziel oder `null` |
   | `addToWishlist(destinationId, userId)` | Reiseziel aus der Datenbank lesen, kopieren und speichern; `null`, wenn es das Reiseziel nicht gibt |
   | `removeFromWishlist(id, userId)` | Eintrag löschen; liefert `true`, wenn einer gelöscht wurde |

3. Wandeln Sie jede Zeile wie im `destination.service.ts` mit einem geprüften Schema in den Typ `Wishlist` um. Felder mit dem Wert `null` sollen im Ergebnis fehlen.
4. Filtern Sie in **jeder** Abfrage nach `userId`.

**Akzeptanzkriterien**

- [ ] `pnpm typecheck` meldet keine Fehler.
- [ ] Beide Parameter von `addToWishlist` sind Zahlen. Vergleichen Sie die Reihenfolge mit der Tabelle: Vertauschte Werte bemerkt TypeScript nicht.

**Hinweise**

- `createSelectSchema(wishlist, { … })` funktioniert wie in Aufgabe 8. `details` darf hier `null` sein: `destinationDetailsSchema.nullable()`.
- Die Tabelle erlaubt jedes Reiseziel nur einmal je Benutzer. `onConflictDoNothing()` überspringt deshalb einen doppelten Eintrag, ohne dass ein Fehler entsteht.
- `and(…)` verbindet mehrere Bedingungen. `.returning({ id: wishlist.id })` liefert nach dem Löschen die betroffenen Zeilen.
- **Prisma statt Drizzle:** Verwenden Sie `upsert` mit leerem `update` zum Merken und `deleteMany` zum Löschen. `delete` erlaubt nur eindeutige Felder als Bedingung.
- Dokumentation: [Insert](https://orm.drizzle.team/docs/insert), [Delete](https://orm.drizzle.team/docs/delete), [Filter](https://orm.drizzle.team/docs/operators)

<details>
<summary>Show solution</summary>
<p>

**/src/services/destination.service.ts** (Ausschnitt)

```ts
/**
 * Lädt ein Reiseziel anhand seiner ID.
 *
 * @param id - ID des Reiseziels
 * @returns Reiseziel oder `null`, wenn es keins gibt
 */
export async function getDestinationById(id: number): Promise<Destination | null> {
  const [row] = await db.select().from(destinations).where(eq(destinations.id, id));
  return row ? toDestination(row) : null;
}
```

**/src/services/wishlist.service.ts**

```ts
/* Imports */
import 'server-only';
import { and, asc, eq } from 'drizzle-orm';
import { createSelectSchema } from 'drizzle-zod';

import type { Destination } from '@/schemas/destination.schema';
import type { CreateWishlist, Wishlist } from '@/schemas/wishlist.schema';

import { db } from '@/db/drizzle/client';
import { wishlist } from '@/db/drizzle/schemas/wishlist';
import { destinationDetailsSchema, seasonSchema } from '@/schemas/destination.schema';

import { getDestinationById } from './destination.service';

/* Schemas */

/** Zeile der Tabelle `wishlist`, aus der Drizzle-Tabelle erzeugt. */
export const wishlistRowSchema = createSelectSchema(wishlist, {
  season: seasonSchema,
  details: destinationDetailsSchema.nullable(),
});

/* Functions */

/**
 * Wandelt eine Datenbank-Zeile in einen `Wishlist`-Eintrag um.
 *
 * @param row - Zeile aus Drizzle oder Prisma (gleiche Feldnamen)
 * @returns Eintrag ohne `null`-Werte (leere Felder fehlen)
 */
export function toWishlist(row: unknown): Wishlist {
  const { destinationId, slug, details, durationMax, ...rest } = wishlistRowSchema.parse(row);
  return {
    ...rest,
    ...(destinationId !== null && { destinationId }),
    ...(slug !== null && { slug }),
    ...(details !== null && { details }),
    ...(durationMax !== null && { durationMax }),
  };
}

/**
 * Baut aus einem Reiseziel des Katalogs einen neuen Wishlist-Eintrag.
 *
 * @param destination - Reiseziel aus dem Katalog
 * @param userId - ID des angemeldeten Benutzers
 * @returns Kopie der Kartendaten mit Verweis auf den Katalog
 */
export function toWishlistEntry(destination: Destination, userId: number): CreateWishlist {
  const { id, ...card } = destination;
  return { ...card, destinationId: id, userId };
}

/**
 * Lädt die Wishlist eines Benutzers.
 *
 * @param userId - ID des angemeldeten Benutzers
 * @returns Einträge in der Reihenfolge, in der sie gemerkt wurden
 */
export async function getWishlist(userId: number): Promise<Wishlist[]> {
  const rows = await db
    .select()
    .from(wishlist)
    .where(eq(wishlist.userId, userId))
    .orderBy(asc(wishlist.id));
  return rows.map(toWishlist);
}

/**
 * Sucht den Eintrag eines Benutzers zu einem Reiseziel aus dem Katalog.
 *
 * @param destinationId - ID des Reiseziels im Katalog
 * @param userId - ID des angemeldeten Benutzers
 * @returns Eintrag oder `null`, wenn das Reiseziel noch nicht gemerkt ist
 */
export async function findWishlistEntry(
  destinationId: number,
  userId: number,
): Promise<Wishlist | null> {
  const [row] = await db
    .select()
    .from(wishlist)
    .where(and(eq(wishlist.userId, userId), eq(wishlist.destinationId, destinationId)));
  return row ? toWishlist(row) : null;
}

/**
 * Merkt ein Reiseziel aus dem Katalog („Zur Wishlist“).
 *
 * @param destinationId - ID des Reiseziels im Katalog
 * @param userId - ID des angemeldeten Benutzers
 * @returns Neuer oder vorhandener Eintrag; `null`, wenn es das Reiseziel nicht gibt
 */
export async function addToWishlist(
  destinationId: number,
  userId: number,
): Promise<Wishlist | null> {
  const destination = await getDestinationById(destinationId);
  if (!destination) return null;
  const entry = toWishlistEntry(destination, userId);

  await db.insert(wishlist).values(entry).onConflictDoNothing();
  return findWishlistEntry(destinationId, userId);
}

/**
 * Entfernt einen Eintrag aus der Wishlist.
 *
 * @param id - ID des Eintrags (Wishlist-ID, nicht Katalog-ID)
 * @param userId - ID des angemeldeten Benutzers
 * @returns `true`, wenn ein Eintrag entfernt wurde; `false`, wenn es ihn nicht gibt oder er einem anderen gehört
 */
export async function removeFromWishlist(id: number, userId: number): Promise<boolean> {
  const removed = await db
    .delete(wishlist)
    .where(and(eq(wishlist.id, id), eq(wishlist.userId, userId)))
    .returning({ id: wishlist.id });
  return removed.length > 0;
}
```

</p>
</details>

## 10.2 Server Actions erstellen

1. Erstellen Sie `src/actions/wishlist.actions.ts` mit den Server Actions `addDestinationToWishlist(destinationId)` und `removeWishlistEntry(id)`.
2. Beide Actions lesen den Benutzer mit `verifySession()`. Nehmen Sie die Benutzer-ID nicht als Parameter an.
3. Geht etwas schief, liefern die Actions `{ error: '…' }` mit einer verständlichen Meldung. Die technische Ursache schreiben Sie nur in das Terminal. Bei Erfolg liefern sie `{}`.
4. Sorgen Sie dafür, dass Katalog, Detailseiten und Wishlist nach einer Änderung neu geladen werden.

**Akzeptanzkriterien**

- [ ] Die Datei beginnt mit `'use server'`.
- [ ] Für ein unbekanntes Reiseziel und für einen Datenbankfehler gibt es verschiedene Meldungen.
- [ ] `pnpm typecheck` meldet keine Fehler.

**Hinweise**

- Eine Server Action ist von außen erreichbar wie ein Endpunkt. Wer die Benutzer-ID mitschicken dürfte, könnte für fremde Konten speichern.
- `revalidatePath('/destinations', 'layout')` gilt für den Katalog **und** alle Detailseiten darunter.
- Dokumentation: [Daten ändern](https://nextjs.org/docs/app/getting-started/mutating-data), [revalidatePath](https://nextjs.org/docs/app/api-reference/functions/revalidatePath)

<details>
<summary>Show solution</summary>
<p>

**/src/actions/wishlist.actions.ts**

```ts
'use server';

/* Imports */
import { revalidatePath } from 'next/cache';

import { verifySession } from '@/lib/session';
import { addToWishlist, removeFromWishlist } from '@/services/wishlist.service';

/* Interfaces / Types */

/** Ergebnis einer Wishlist-Action; ohne `error` hat alles geklappt. */
export interface WishlistActionResult {
  error?: string;
}

/* Actions */

/**
 * Merkt ein Reiseziel aus dem Katalog in der Wishlist des angemeldeten Benutzers.
 *
 * @param destinationId - ID des Reiseziels
 * @returns Fehlermeldung, falls das Speichern nicht geklappt hat
 */
export async function addDestinationToWishlist(
  destinationId: number,
): Promise<WishlistActionResult> {
  const { userId } = await verifySession();

  try {
    const entry = await addToWishlist(destinationId, userId);
    if (!entry) return { error: 'Dieses Reiseziel gibt es nicht mehr.' };
  } catch (error) {
    console.error(error);
    return { error: 'Das Reiseziel konnte nicht gemerkt werden. Bitte versuche es erneut.' };
  }

  // 'layout': Katalog und alle Detailseiten unter /destinations
  revalidatePath('/destinations', 'layout');
  revalidatePath('/wishlist');
  return {};
}

/**
 * Entfernt einen Eintrag aus der Wishlist des angemeldeten Benutzers.
 *
 * @param id - ID des Wishlist-Eintrags
 * @returns Fehlermeldung, falls das Entfernen nicht geklappt hat
 */
export async function removeWishlistEntry(id: number): Promise<WishlistActionResult> {
  const { userId } = await verifySession();

  try {
    const removed = await removeFromWishlist(id, userId);
    if (!removed) return { error: 'Dieser Eintrag ist nicht mehr in deiner Wishlist.' };
  } catch (error) {
    console.error(error);
    return { error: 'Der Eintrag konnte nicht entfernt werden. Bitte versuche es erneut.' };
  }

  revalidatePath('/destinations', 'layout');
  revalidatePath('/wishlist');
  return {};
}
```

</p>
</details>

## 10.3 Wishlist-Seite und Merken-Button

1. Erstellen Sie im Ordner `src/components/wishlist` die Client Component `AddToWishlistButton` mit den Props `destinationId`, `title` und `added`. Sie ruft die Action auf, zeigt währenddessen den Ladezustand und darunter eine Fehlermeldung, falls es eine gibt. Die Darstellung übernimmt `AddToWishlistAction`.
2. Zeigen Sie den Button auf jeder Karte im Katalog und in der linken Spalte der Detailseite an. Schon gemerkte Reiseziele sind als solche erkennbar.
3. Erstellen Sie im selben Ordner die Client Component `WishlistEntryActions` mit den Props `id` und `title`. Sie verbindet `EditDeleteActions` mit `removeWishlistEntry`. Der Button „Bearbeiten“ bleibt bis Aufgabe 11 ausgegraut.
4. Erstellen Sie die Seite `/wishlist` in `src/app/(main)/(protected)/wishlist/page.tsx`:
   - Titel „Meine Wishlist“ und eine Begrüßung mit dem Vornamen
   - dieselben Filter wie im Katalog
   - eine Karte je Eintrag mit `WishlistEntryActions`
   - eigene Meldungen für „noch keine Einträge“ und „kein Eintrag passt zum Filter“
5. „Meine Wishlist“ ist im `AppHeader` bisher ein Button ohne Funktion. Ersetzen Sie ihn durch einen `NavLink` zu `/wishlist`.

**Akzeptanzkriterien**

- [ ] Nach einem Klick auf „+ Zur Wishlist“ zeigt die Karte „✓ In deiner Wishlist“, ohne dass Sie die Seite neu laden.
- [ ] Der Eintrag erscheint unter `/wishlist`. Dort steht auch „Hallo Anna“.
- [ ] Ein Reiseziel lässt sich nur einmal merken. Prüfen Sie die Tabelle `wishlist` mit `pnpm db:studio`.
- [ ] Ändern Sie in Drizzle Studio den Titel eines Eintrags in `wishlist`, bleibt der Titel im Katalog gleich.
- [ ] „Löschen“ fragt nach. Nach dem Entfernen verschwindet die Karte, und im Katalog lässt sich das Reiseziel wieder merken.
- [ ] `/wishlist?search=kyoto` zeigt nur passende Einträge.

**Hinweise**

- `(protected)` ist eine Route Group und steht nicht in der Adresse. Hier sammeln Sie die Seiten, die später eine Anmeldung brauchen.
- `useTransition` liefert mit `isPending` den Ladezustand. Starten Sie die Action innerhalb von `startTransition(async () => { … })`.
- Ob ein Reiseziel gemerkt ist, weiß der Server. Laden Sie im Katalog die Wishlist mit und bilden Sie daraus ein `Set` der `destinationId`.
- Die Detailseite braucht nicht die ganze Wishlist. Dort reicht `findWishlistEntry`.
- Im Katalog liest `getCurrentUser()` den Benutzer, auf der Wishlist-Seite `verifySession()`. Der Unterschied: Den Katalog dürfen später auch Gäste sehen.
- Nur Einträge mit `destinationId` haben eine Detailseite. Für alle anderen liefert `getHref` den Wert `undefined`.
- Dokumentation: [useTransition](https://react.dev/reference/react/useTransition)

<details>
<summary>Show solution</summary>
<p>

**/src/components/wishlist/AddToWishlistButton.tsx**

```tsx
'use client';

/* Imports */
import { useState, useTransition } from 'react';

import { addDestinationToWishlist } from '@/actions/wishlist.actions';

import { AddToWishlistAction } from './AddToWishlistAction';

/* Props */
export interface AddToWishlistButtonProps {
  /** ID des Reiseziels. */
  destinationId: number;
  /** Name des Reiseziels für den Screenreader. */
  title: string;
  /** Reiseziel ist schon in der Wishlist. */
  added: boolean;
}

/* Component */
export function AddToWishlistButton({ destinationId, title, added }: AddToWishlistButtonProps) {
  /* Hooks */
  const [isPending, startTransition] = useTransition();

  /* State */
  const [error, setError] = useState<string | null>(null);

  /* Functions / Event Handlers */
  function handleAdd() {
    setError(null);
    startTransition(async () => {
      const result = await addDestinationToWishlist(destinationId);
      if (result.error) setError(result.error);
    });
  }

  /* Render */
  return (
    <div>
      <AddToWishlistAction added={added} pending={isPending} title={title} onAdd={handleAdd} />
      {error && (
        <p role="alert" className="error-msg">
          <span aria-hidden="true">!</span> {error}
        </p>
      )}
    </div>
  );
}
```

**/src/components/wishlist/WishlistEntryActions.tsx**

```tsx
'use client';

/* Imports */
import { useState, useTransition } from 'react';

import { removeWishlistEntry } from '@/actions/wishlist.actions';

import { EditDeleteActions } from '../ui/EditDeleteActions';

/* Props */
export interface WishlistEntryActionsProps {
  /** ID des Wishlist-Eintrags. */
  id: number;
  /** Name des Eintrags für den Screenreader. */
  title: string;
}

/* Component */
export function WishlistEntryActions({ id, title }: WishlistEntryActionsProps) {
  /* Hooks */
  const [isPending, startTransition] = useTransition();

  /* State */
  const [error, setError] = useState<string | null>(null);

  /* Functions / Event Handlers */
  function handleDelete() {
    setError(null);
    startTransition(async () => {
      const result = await removeWishlistEntry(id);
      if (result.error) setError(result.error);
    });
  }

  /* Render */
  return (
    <div>
      <EditDeleteActions title={title} deleting={isPending} onDelete={handleDelete} />
      {error && (
        <p role="alert" className="error-msg">
          <span aria-hidden="true">!</span> {error}
        </p>
      )}
    </div>
  );
}
```

**/src/app/(main)/(protected)/wishlist/page.tsx**

```tsx
/* Imports */
import type { Metadata } from 'next';

import Link from 'next/link';

import { DestinationGrid } from '@/components/DestinationGrid';
import { EmptyState } from '@/components/ui/EmptyState';
import { UrlDestinationFilters } from '@/components/UrlDestinationFilters';
import { WishlistEntryActions } from '@/components/wishlist/WishlistEntryActions';
import { verifySession } from '@/lib/session';
import { getWishlist } from '@/services/wishlist.service';
import { parseFilterParams, type SearchParamsRecord } from '@/utils/destination-filter-params';
import { collectTags, filterDestinations } from '@/utils/filter-destinations';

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
  const { userId, user } = await verifySession();
  const [entries, params] = await Promise.all([getWishlist(userId), searchParams]);

  /* Derived Values */
  const filter = parseFilterParams(params);
  const visibleEntries = filterDestinations(entries, filter);
  // Tags aus allen Einträgen, damit gewählte Tags beim Filtern nicht verschwinden
  const availableTags = collectTags(entries);

  /* Render */
  return (
    <section className="page-container py-10">
      <header className="mb-8">
        <h1 className="font-display text-4xl">Meine Wishlist</h1>
        <p className="mt-2 text-[15px] text-ink-soft">
          Hallo {user.firstName}, hier sammelst du deine Reiseziele.
        </p>
      </header>

      {entries.length === 0 ? (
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

          {visibleEntries.length === 0 ? (
            <EmptyState
              title="Keine passenden Einträge"
              description="Passe die Suche oder die Filter an, um mehr Einträge zu sehen."
              action={
                <Link href="/wishlist" className="btn-ghost inline-block">
                  Filter zurücksetzen
                </Link>
              }
            />
          ) : (
            <DestinationGrid
              items={visibleEntries}
              // Nur Kopien aus dem Katalog haben eine Detailseite
              getHref={(entry) => (entry.destinationId ? `/destinations/${entry.slug}` : undefined)}
              renderActions={(entry) => <WishlistEntryActions id={entry.id} title={entry.title} />}
            />
          )}
        </>
      )}
    </section>
  );
}
```

**/src/app/(main)/destinations/(overview)/page.tsx**

```diff
 import { EmptyState } from '@/components/ui/EmptyState';
 import { UrlDestinationFilters } from '@/components/UrlDestinationFilters';
+import { AddToWishlistButton } from '@/components/wishlist/AddToWishlistButton';
+import { getCurrentUser } from '@/lib/session';
 import { getDestinations } from '@/services/destination.service';
+import { getWishlist } from '@/services/wishlist.service';
 import { parseFilterParams, type SearchParamsRecord } from '@/utils/destination-filter-params';
 import { collectTags, filterDestinations } from '@/utils/filter-destinations';
…
 export default async function DestinationsPage({ searchParams }: DestinationsPageProps) {
   /* Daten */
-  const [destinations, params] = await Promise.all([getDestinations(), searchParams]);
+  const [destinations, params, user] = await Promise.all([
+    getDestinations(),
+    searchParams,
+    getCurrentUser(),
+  ]);
+  const wishlist = user ? await getWishlist(user.id) : [];
 
   /* Derived Values */
…
   // Tags aus allen Reisezielen, damit gewählte Tags beim Filtern nicht verschwinden
   const availableTags = collectTags(destinations);
+  const wishlistIds = new Set(wishlist.map((entry) => entry.destinationId));
 
   /* Render */
…
               items={visibleDestinations}
               getHref={(destination) => `/destinations/${destination.slug}`}
+              renderActions={(destination) => (
+                <AddToWishlistButton
+                  destinationId={destination.id}
+                  title={destination.title}
+                  added={wishlistIds.has(destination.id)}
+                />
+              )}
             />
           )}
```

**/src/app/(main)/destinations/[slug]/_components/DestinationDetail.tsx**

```diff
 import { LoadingState } from '@/components/ui/LoadingState';
 import { SectionErrorBoundary } from '@/components/ui/SectionErrorBoundary';
+import { AddToWishlistButton } from '@/components/wishlist/AddToWishlistButton';
+import { getCurrentUser } from '@/lib/session';
+import { findWishlistEntry } from '@/services/wishlist.service';
 import { formatCoordinates } from '@/utils/format-coordinates';
 import { formatDuration } from '@/utils/format-duration';
…
   const destination = await getDestination(slug);
   if (!destination) notFound();
+
+  // Gemerkt? Nur für angemeldete Benutzer; Gäste führt der Button zum Login
+  const user = await getCurrentUser();
+  const wishlistEntry = user ? await findWishlistEntry(destination.id, user.id) : null;
 
   /* Derived Values */
…
               ))}
             </dl>
+
+            <div className="mt-6">
+              <AddToWishlistButton
+                destinationId={destination.id}
+                title={destination.title}
+                added={wishlistEntry !== null}
+              />
+            </div>
           </section>
 
```

**/src/components/AppHeader.tsx**

```diff
           >
             <NavLink href="/destinations">Ziele entdecken</NavLink>
-            <button
-              type="button"
-              className="focus-ring cursor-pointer rounded border-b-2 border-transparent pb-1 hover:text-ink"
-            >
-              Meine Wishlist
-            </button>
+            <NavLink href="/wishlist">Meine Wishlist</NavLink>
             <button
               type="button"
               className="focus-ring cursor-pointer rounded border-b-2 border-transparent pb-1 hover:text-ink"
             >
               Meine Reisen
             </button>
           </nav>
         </div>
```

</p>
</details>

## Lösung vergleichen

Zeigt alle Änderungen dieser Aufgabe:

```bash
git diff origin/solution-9-rest-endpunkt-fuer-reiseziele-erstellen origin/solution-10-crud-funktionen-fuer-die-wishlist-implementieren
```
