- [11. CRUD-Funktionen für die Wishlist implementieren](#11-crud-funktionen-für-die-wishlist-implementieren)
  - [11.1 Wishlist-Service erstellen](#111-wishlist-service-erstellen)
  - [11.2 Wishlist-API erstellen](#112-wishlist-api-erstellen)
  - [11.3 Wishlist-Seite und Merken-Button verbinden](#113-wishlist-seite-und-merken-button-verbinden)

Bearbeitungszeit: 50 Minuten

The solution branch for the whole lab is `solution-11-crud-funktionen-fuer-die-wishlist-implementieren`

# 11. CRUD-Funktionen für die Wishlist implementieren

In dieser Aufgabe speichern Benutzer Reiseziele in ihrer Wishlist. Sie schreiben die Datenbankabfragen, die Endpunkte und verbinden beides mit der Oberfläche.

**Ausgangslage**

- Die Tabellen sind angelegt, `pnpm db:seed` hat Reiseziele und das Testkonto Anna eingetragen.
- Kopieren Sie den Inhalt von `files` aus dem Lab-Ordner in Ihr Projekt:
  - `server/services/auth.service.ts` enthält `getTestUser()`. Die Funktion liefert bis Aufgabe 17 immer Anna.
  - `app/pages/(main)/(protected)/wishlist.vue` ist die fertige Oberfläche mit drei `TODO`.
  - `AddToWishlistAction.vue` ist der Button „+ Zur Wishlist“.
  - `app/utils/form-errors.ts` liest die Meldung aus einer fehlgeschlagenen Anfrage.

## 11.1 Wishlist-Service erstellen

1. Ergänzen Sie in `destination.service.ts` die Funktion `getDestinationById(id)`.
2. Erstellen Sie `server/services/wishlist.service.ts` mit diesen Funktionen:

   | Funktion | Aufgabe |
   | --- | --- |
   | `getWishlist(userId)` | alle Einträge eines Benutzers |
   | `findWishlistEntry(destinationId, userId)` | Eintrag zu einem Reiseziel oder `null` |
   | `addToWishlist(destinationId, userId)` | Reiseziel merken; `null`, wenn es das Ziel nicht gibt |
   | `removeFromWishlist(id, userId)` | Eintrag löschen; liefert, ob etwas gelöscht wurde |

3. Merkt jemand dasselbe Ziel zweimal, entsteht kein Fehler und kein zweiter Eintrag.

**Akzeptanzkriterien**

- [ ] Jede Abfrage der Tabelle `wishlist` enthält eine Bedingung mit `userId`.
- [ ] `addToWishlist` bekommt nur die ID. Titel und Preis kommen aus der Datenbank.
- [ ] `pnpm typecheck` meldet keine Fehler.

**Hinweise**

- Die `userId` ist schon jetzt ein Parameter, obwohl es nur ein Konto gibt. In Aufgabe 17 ändern Sie deshalb nur die Endpunkte.
- `onConflictDoNothing()` überspringt den Eintrag, wenn er die Regel „einmal je Benutzer“ verletzt.
- `and(…)` verbindet Bedingungen, `.returning()` liefert die betroffenen Zeilen.
- **Prisma statt Drizzle:** Verwenden Sie `upsert` mit leerem `update` zum Merken und `deleteMany` zum Löschen. `delete` erlaubt nur eindeutige Felder als Bedingung.
- Dokumentation: [Insert](https://orm.drizzle.team/docs/insert), [Delete](https://orm.drizzle.team/docs/delete), [Operatoren](https://orm.drizzle.team/docs/operators)

<details>
<summary>Show solution</summary>
<p>

**/server/services/destination.service.ts**

```diff
 }

 /**
+ * Lädt ein Reiseziel anhand seiner ID.
+ *
+ * @param id - ID des Reiseziels
+ * @returns Reiseziel oder `null`, wenn es keins gibt
+ */
+export async function getDestinationById(id: number): Promise<Destination | null> {
+  const [row] = await db.select().from(destinations).where(eq(destinations.id, id));
+  return row ? toDestination(row) : null;
+}
+
+/**
  * Lädt ein Reiseziel anhand seiner URL-Kennung (Detailseite).
  *
  * @param slug - URL-Kennung, z. B. „lissabon-pt“
```

**/server/services/wishlist.service.ts**

```ts
/* Imports */
import { and, asc, eq } from 'drizzle-orm';
import { createSelectSchema } from 'drizzle-zod';

import type { Destination } from '#shared/schemas/destination.schema';
import type {
  CreateWishlist,
  Wishlist,
} from '#shared/schemas/wishlist.schema';

import { destinationDetailsSchema, seasonSchema } from '#shared/schemas/destination.schema';

import { wishlist } from '../db/drizzle/schemas/wishlist';
import { db } from '../utils/db';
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
 * @remarks
 * Die Kartendaten kommen aus der Datenbank, nicht vom Client – die Server
 * Action bekommt nur die ID. Ist das Reiseziel schon gemerkt, wird der
 * vorhandene Eintrag zurückgegeben; die
 * Unique-Einschränkung `(user_id, destination_id)` verhindert Duplikate auch bei
 * gleichzeitigen Klicks.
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

## 11.2 Wishlist-API erstellen

1. Erstellen Sie drei Endpunkte. Den Benutzer liefert jeweils `getTestUser()`:

   | Endpunkt | Erfolg | Fehler |
   | --- | --- | --- |
   | `GET /api/wishlist` | 200 mit der Liste |  |
   | `POST /api/wishlist` mit `{ "destinationId": 4 }` | 201 mit dem Eintrag | 404, wenn es das Ziel nicht gibt |
   | `DELETE /api/wishlist/<id>` | 204 ohne Inhalt | 404, wenn es den Eintrag nicht gibt |

2. Prüfen Sie den Body von `POST` mit Zod. `destinationId` ist eine positive ganze Zahl.

**Akzeptanzkriterien**

- [ ] `curl -i -X POST http://localhost:3000/api/wishlist -H "Content-Type: application/json" -d '{"destinationId":4}'` liefert den Status 201.
- [ ] `{"destinationId":999}` liefert 404, `{"destinationId":"abc"}` liefert 400.
- [ ] `/api/wishlist` enthält danach genau einen Eintrag, auch wenn Sie Kyoto zweimal gemerkt haben.

**Hinweise**

- `readValidatedBody(event, schema.parse)` liest und prüft den Body. Ungültige Daten beantwortet Nitro mit dem Status 400.
- Den Parameter aus der Adresse bekommen Sie als Text. Wandeln Sie ihn in eine Zahl um und prüfen Sie das Ergebnis.
- In der Windows PowerShell verhalten sich Anführungszeichen anders. Verwenden Sie Git Bash oder `Invoke-RestMethod -Method Post -Uri http://localhost:3000/api/wishlist -ContentType application/json -Body '{"destinationId":4}'`.
- Dokumentation: [Body lesen](https://nuxt.com/docs/4.x/directory-structure/server#body-handling)

<details>
<summary>Show solution</summary>
<p>

**/server/api/wishlist/[id].delete.ts**

```ts
/* Imports */
import { createError, defineHandler, getRouterParam, setResponseStatus } from 'nuxt/server';

import { getTestUser } from '../../services/auth.service';
import { removeFromWishlist } from '../../services/wishlist.service';

/* Handler */
export default defineHandler(async (event) => {
  const user = await getTestUser();
  const id = Number(getRouterParam(event, 'id'));

  const removed = Number.isInteger(id) && (await removeFromWishlist(id, user.id));
  if (!removed) {
    throw createError({
      status: 404,
      message: 'Dieser Eintrag ist nicht mehr in deiner Wishlist.',
    });
  }

  setResponseStatus(event, 204);
  return null;
});
```

**/server/api/wishlist/index.get.ts**

```ts
/* Imports */
import { defineHandler } from 'nuxt/server';

import { getTestUser } from '../../services/auth.service';
import { getWishlist } from '../../services/wishlist.service';

/* Handler */
export default defineHandler(async (event) => {
  const user = await getTestUser();
  return getWishlist(user.id);
});
```

**/server/api/wishlist/index.post.ts**

```ts
/* Imports */
import { createError, defineHandler, readValidatedBody, setResponseStatus } from 'nuxt/server';
import { z } from 'zod';

import { getTestUser } from '../../services/auth.service';
import { addToWishlist } from '../../services/wishlist.service';

/* Schemas */

/** Body beim Merken eines Reiseziels aus dem Katalog. */
const addDestinationSchema = z.object({
  destinationId: z.int().positive(),
});

/* Handler */
export default defineHandler(async (event) => {
  const user = await getTestUser();

  const { destinationId } = await readValidatedBody(event, addDestinationSchema.parse);
  const entry = await addToWishlist(destinationId, user.id);
  if (!entry) {
    throw createError({ status: 404, message: 'Dieses Reiseziel gibt es nicht mehr.' });
  }

  setResponseStatus(event, 201);
  return entry;
});
```

</p>
</details>

## 11.3 Wishlist-Seite und Merken-Button verbinden

1. Ersetzen Sie in der Kopfzeile den Button „Meine Wishlist“ durch einen Link zu `/wishlist`. Er sieht aus wie der Link zum Katalog.
2. Bearbeiten Sie die drei `TODO` in `wishlist.vue`: Einträge laden, neu laden und löschen.
3. Setzen Sie `AddToWishlistAction` in den Katalog und auf die Detailseite. Der Button zeigt, ob das Ziel schon gemerkt ist.
4. Laden Sie nach jeder Änderung die Wishlist neu. Schlägt eine Anfrage fehl, zeigen Sie die Meldung in `FormError`.

**Akzeptanzkriterien**

- [ ] „+ Zur Wishlist“ wird nach dem Klick zu „In deiner Wishlist“. Das bleibt auch nach dem Neuladen so.
- [ ] `/wishlist` zeigt die gemerkten Ziele. Suche und Filter funktionieren wie im Katalog.
- [ ] Nach dem Löschen und der Rückfrage verschwindet die Karte ohne Neuladen der Seite.
- [ ] Ist die Datenbank gestoppt, erscheint beim Merken eine Meldung statt einer Ausnahme in der Konsole.

**Hinweise**

- Zum Laden einer Seite verwenden Sie `useFetch`, für Klicks `$fetch`.
- Während einer Anfrage ist der Button gesperrt. Merken Sie sich dafür die IDs der laufenden Anfragen. Im Katalog können es mehrere gleichzeitig sein.
- Dokumentation: [$fetch](https://nuxt.com/docs/4.x/api/utils/dollarfetch), [NuxtLink](https://nuxt.com/docs/4.x/api/components/nuxt-link)

<details>
<summary>Show solution</summary>
<p>

**/app/components/AppHeader.vue**

```diff
               @click="navigate"
             >Ziele entdecken</a>
           </NuxtLink>
-          <button
-            type="button"
-            class="cursor-pointer"
-            :class="navLinkClass(false)"
+          <NuxtLink
+            v-slot="{ href, navigate, isActive }"
+            to="/wishlist"
+            custom
           >
+            <a
+              :href="href ?? undefined"
+              :class="navLinkClass(isActive)"
+              :aria-current="isActive ? 'page' : undefined"
+              @click="navigate"
+            >
               Meine Wishlist
-          </button>
+            </a>
+          </NuxtLink>
           <button
             type="button"
             class="cursor-pointer"
```

**/app/pages/(main)/(protected)/wishlist.vue**

```diff
 <script setup lang="ts">
-/** Wishlist `/wishlist` – persönliche Wishlist. */
-
 /* Imports */
 import type { DestinationFilter } from '#shared/schemas/destination-filter.schema';
-import type { Wishlist } from '#shared/schemas/wishlist.schema';

 /* Composables */
 useHead({ title: 'Meine Wishlist' });
…
 const router = useRouter();

 /* Data */
-// TODO: Einträge mit useFetch von /api/wishlist laden
-const entries = ref<Wishlist[]>([]);
-const status = ref<'error' | 'pending' | 'success'>('success');
-function refresh() {
-  // TODO: entfällt, sobald useFetch `refresh` liefert
-}
+const { data: entries, status, refresh } = await useFetch('/api/wishlist', {
+  default: () => [],
+});

 /* State */

…

 /** Entfernt einen Eintrag nach der Rückfrage in der Karte. */
 async function handleRemove(id: number) {
-  // TODO: DELETE /api/wishlist/:id aufrufen und die Liste neu laden
-  console.log('Löschen', id, removingIds.value, removeError.value);
+  removeError.value = null;
+  removingIds.value = [...removingIds.value, id];
+  try {
+    await $fetch(`/api/wishlist/${id}`, { method: 'DELETE' });
+    await refresh();
+  } catch (error) {
+    removeError.value = toServerErrorMessage(error);
+  } finally {
+    removingIds.value = removingIds.value.filter((removingId) => removingId !== id);
+  }
 }
 </script>

```

**/app/pages/(main)/destinations/[slug].vue**

```diff
   () => `/api/destinations/${slug.value}/similar`,
   { lazy: true, default: () => [] },
 );
+const { data: wishlist, refresh: refreshWishlist } = await useFetch('/api/wishlist', {
+  default: () => [],
+});
+
+/* State */
+
+/** Speichern in die Wishlist läuft. */
+const isAdding = ref(false);
+/** Fehlermeldung beim Merken. */
+const wishlistError = ref<string | null>(null);

 /* Computed Properties */
 const details = computed(() => destination.value?.details);
+
+/** Reiseziel ist schon gemerkt. */
+const isInWishlist = computed(() =>
+  wishlist.value.some((entry) => entry.destinationId === destination.value?.id),
+);

 /** Unbekannter Slug: Das ist kein Fehler zum Wiederholen. */
 const isNotFound = computed(() => error.value?.statusCode === 404);
…
       ]
     : [],
 );
+
+/* Functions */
+
+/** Merkt das Reiseziel und lädt die Wishlist neu. */
+async function handleAddToWishlist() {
+  const destinationId = destination.value?.id;
+  if (!destinationId) return;
+
+  wishlistError.value = null;
+  isAdding.value = true;
+  try {
+    await $fetch('/api/wishlist', { method: 'POST', body: { destinationId } });
+    await refreshWishlist();
+  } catch (error) {
+    wishlistError.value = toServerErrorMessage(error);
+  } finally {
+    isAdding.value = false;
+  }
+}

 /* SEO */
 useSeoMeta({
…
                   :id="destination.id"
                   :title="destination.title"
                 />
+                <AddToWishlistAction
+                  :title="destination.title"
+                  :added="isInWishlist"
+                  :pending="isAdding"
+                  @add="handleAddToWishlist"
+                />
+                <FormError :message="wishlistError" />
             </div>
           </section>

```

**/app/pages/(main)/destinations/index.vue**

```diff
   // Ohne Daten (z. B. nach einem Fehler) eine leere Liste statt `undefined`
   default: () => [],
 });
+const { data: wishlist, refresh: refreshWishlist } = await useFetch('/api/wishlist', {
+  default: () => [],
+});
+
+/* State */
+
+/** Reiseziele, die gerade gemerkt werden. */
+const pendingIds = ref<number[]>([]);
+/** Fehlermeldung beim Merken. */
+const wishlistError = ref<string | null>(null);

 /* Computed Properties */

…
 const visibleDestinations = computed(() => filterDestinations(destinations.value, filter.value));
 // Tags aus allen Reisezielen, damit gewählte Tags beim Filtern nicht verschwinden
 const availableTags = computed(() => collectTags(destinations.value));
+/** IDs der gemerkten Reiseziele. */
+const wishlistIds = computed(() => new Set(wishlist.value.map((entry) => entry.destinationId)));

 /* Functions */

 /** Alle Filter zurücksetzen: Adresse ohne Suchparameter. */
 function resetFilter() {
   void router.replace({ query: {} });
+}
+
+/** Merkt ein Reiseziel und lädt die Wishlist neu. */
+async function handleAddToWishlist(destinationId: number) {
+  wishlistError.value = null;
+  pendingIds.value = [...pendingIds.value, destinationId];
+  try {
+    await $fetch('/api/wishlist', { method: 'POST', body: { destinationId } });
+    await refreshWishlist();
+  } catch (error) {
+    wishlistError.value = toServerErrorMessage(error);
+  } finally {
+    pendingIds.value = pendingIds.value.filter((id) => id !== destinationId);
+  }
 }
 </script>

…
         v-model="filter"
         :available-tags="availableTags"
       />
+
+      <div class="mb-6 empty:hidden">
+        <FormError :message="wishlistError" />
+      </div>

       <EmptyState
         v-if="visibleDestinations.length === 0"
…
                 :id="destination.id"
                 :title="destination.title"
               />
+              <AddToWishlistAction
+                :title="destination.title"
+                :added="wishlistIds.has(destination.id)"
+                :pending="pendingIds.includes(destination.id)"
+                @add="handleAddToWishlist(destination.id)"
+              />
             </template>
           </DestinationCard>
         </li>
```

</p>
</details>

## Lösung vergleichen

Zeigt alle Änderungen dieser Aufgabe:

```bash
git diff origin/solution-10-datenmodell-erstellen-und-reiseziele-importieren origin/solution-11-crud-funktionen-fuer-die-wishlist-implementieren
```
