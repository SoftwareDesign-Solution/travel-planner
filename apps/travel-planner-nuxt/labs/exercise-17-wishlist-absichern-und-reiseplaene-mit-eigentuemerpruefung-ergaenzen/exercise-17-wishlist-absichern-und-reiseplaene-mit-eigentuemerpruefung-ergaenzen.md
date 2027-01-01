- [17. Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen](#17-wishlist-absichern-und-reisepläne-mit-eigentümerprüfung-ergänzen)
  - [17.1 Wishlist absichern](#171-wishlist-absichern)
  - [17.2 Reisen speichern](#172-reisen-speichern)
  - [17.3 Reisen planen und anzeigen](#173-reisen-planen-und-anzeigen)
  - [17.4 Löschen absichern](#174-löschen-absichern)

Bearbeitungszeit: 65 Minuten

The solution branch for the whole lab is `solution-17-wishlist-absichern-und-reiseplaene-mit-eigentuemerpruefung-ergaenzen`

# 17. Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen

In dieser Aufgabe bekommt jeder Benutzer seine eigene Wishlist. Dazu kommen Reisepläne, bei denen Sie für jede Anfrage prüfen, wem die Daten gehören.

**Ausgangslage**

- Alle Endpunkte unter `/api/wishlist` arbeiten mit `getTestUser()`, also mit Anna. Sie antworten auch ohne Anmeldung.
- Die Services filtern schon nach `userId`.
- Kopieren Sie den Inhalt von `files` aus dem Lab-Ordner erst vor 17.3 in Ihr Projekt. Ausnahme: `shared/schemas/trip.schema.ts` und `shared/utils/iso-date.ts` brauchen Sie schon in 17.2.

## 17.1 Wishlist absichern

1. Ersetzen Sie in allen vier Endpunkten der Wishlist `getTestUser()` durch `requireUserSession(event)`.
2. Entfernen Sie `getTestUser` aus dem Service und das Testkonto aus dem Seed.
3. Passen Sie `useWishlist` an:
   - Gäste bekommen eine leere Liste, ohne dass eine Anfrage entsteht.
   - Beim Rendern auf dem Server kommt das Cookie des Benutzers mit.
   - Nach dem An- und Abmelden lädt die Liste neu.

**Akzeptanzkriterien**

- [ ] `/api/wishlist` liefert im privaten Fenster den Status 401.
- [ ] Jedes Konto sieht nur seine eigenen Einträge.
- [ ] Der Katalog zeigt Gästen keine Fehler, auch nicht im Terminal.
- [ ] Nach dem Neuladen von `/wishlist` stehen die Einträge im Seitenquelltext.

**Hinweise**

- Die Benutzer-ID kommt immer aus der Sitzung, nie aus Adresse oder Body. Diese Werte bestimmt der Aufrufer.
- Auf dem Server sendet `$fetch` keine Cookies mit. `useRequestFetch()` reicht sie aus der ursprünglichen Anfrage weiter.
- Mit `watch: [loggedIn]` lädt `useAsyncData` nach dem An- und Abmelden neu.
- Die Einträge von Anna bleiben in der Datenbank. Sie gehören jetzt niemandem, der sich anmelden kann.
- Dokumentation: [useRequestFetch](https://nuxt.com/docs/4.x/api/composables/use-request-fetch), [Sitzungen in Nuxt](https://nuxt.com/docs/4.x/guide/recipes/sessions-and-authentication)

<details>
<summary>Show solution</summary>
<p>

**/server/api/wishlist/[id].delete.ts**

```diff
 /* Imports */
 import { createError, defineHandler, getRouterParam, setResponseStatus } from 'nuxt/server';

-import { getTestUser } from '../../services/auth.service';
 import { removeFromWishlist } from '../../services/wishlist.service';

 /* Handler */
 export default defineHandler(async (event) => {
-  const user = await getTestUser();
+  const { user } = await requireUserSession(event);
   const id = Number(getRouterParam(event, 'id'));

   const removed = Number.isInteger(id) && (await removeFromWishlist(id, user.id));
```

**/server/api/wishlist/[id].put.ts**

```diff

 import { wishlistFormSchema } from '#shared/schemas/wishlist.schema';

-import { getTestUser } from '../../services/auth.service';
 import { replaceWishlistEntry } from '../../services/wishlist.service';

 /* Handler */
 export default defineHandler(async (event) => {
-  const user = await getTestUser();
+  const { user } = await requireUserSession(event);
   const id = Number(getRouterParam(event, 'id'));
   const values = await readValidatedForm(event, wishlistFormSchema);

```

**/server/api/wishlist/index.get.ts**

```diff
 /* Imports */
 import { defineHandler } from 'nuxt/server';

-import { getTestUser } from '../../services/auth.service';
 import { getWishlist } from '../../services/wishlist.service';

 /* Handler */
 export default defineHandler(async (event) => {
-  const user = await getTestUser();
+  const { user } = await requireUserSession(event);
   return getWishlist(user.id);
 });
```

**/server/api/wishlist/index.post.ts**

```diff

 import { wishlistFormSchema } from '#shared/schemas/wishlist.schema';

-import { getTestUser } from '../../services/auth.service';
 import { addToWishlist, createOwnWishlistEntry } from '../../services/wishlist.service';

 /* Schemas */
…

 /* Handler */
 export default defineHandler(async (event) => {
-  const user = await getTestUser();
+  const { user } = await requireUserSession(event);

   // Eigener Eintrag aus dem Formular „Ziel hinzufügen“
   const body: unknown = await readBody(event);
```

**/server/db/drizzle/seed.ts**

```diff
 // Relativ statt #shared: der Seed läuft mit jiti, ohne die Aliase von Nuxt
 import { destinationSchema } from '../../../shared/schemas/destination.schema';
 import { destinations } from './schemas/destinations';
-import { users } from './schemas/users';

 /* Verbindung */

…
   return rows.length;
 }

-// Testkonto für die Wishlist, bis es die Anmeldung gibt. Der Hash passt zu keinem Passwort
-async function seedTestUser() {
-  await db
-    .insert(users)
-    .values({
-      email: 'anna@example.com',
-      firstName: 'Anna',
-      lastName: 'Test',
-      passwordHash: 'kein-passwort',
-    })
-    .onConflictDoNothing({ target: users.email });
-}
-
 try {
   const count = await seedDestinations();
   console.log(`${count} Reiseziele eingespielt.`);
-  await seedTestUser();
-  console.log('Testkonto Anna ist vorhanden.');
 } finally {
   await db.$client.end();
 }
```

**/server/services/auth.service.ts**

```diff
   email: users.email,
 };

-// Vorläufig arbeiten alle mit dem Testkonto aus dem Seed
-const TEST_USER_EMAIL = 'anna@example.com';
-
-// Liefert das Testkonto Anna; Aufgabe 17 ersetzt die Funktion durch die echte Sitzung
-export async function getTestUser(): Promise<PublicUser> {
-  const [row] = await db.select(publicColumns).from(users).where(eq(users.email, TEST_USER_EMAIL));
-  if (!row) throw new Error('Das Testkonto fehlt. Bitte pnpm db:seed ausführen.');
-  return row;
-}
-
 /**
  * Sucht einen Benutzer anhand seiner E-Mail (Anmeldung).
  *
```

**/app/composables/useWishlist.ts**

```diff
  * @returns Wishlist (leer ohne Daten), Status und `refresh`
  */
 export function useWishlist() {
-  return useAsyncData('wishlist', () => $fetch('/api/wishlist'), { default: () => [] });
+  const { loggedIn } = useUserSession();
+  // Schickt beim Server-Rendern das Sitzungs-Cookie der Anfrage mit; $fetch täte das nicht
+  const requestFetch = useRequestFetch();
+
+  return useAsyncData(
+    'wishlist',
+    () => (loggedIn.value ? requestFetch('/api/wishlist') : Promise.resolve([])),
+    // Nach dem An- und Abmelden neu laden
+    { default: () => [], watch: [loggedIn] },
+  );
 }
```

</p>
</details>

## 17.2 Reisen speichern

Kopieren Sie `trip.schema.ts` und `iso-date.ts` aus `files`.

1. Erstellen Sie die Tabelle `trips` mit `userId`, `wishlistId`, `startDate`, `endDate` und `notes` (darf fehlen):
   - Wird der Benutzer gelöscht, verschwinden seine Reisen.
   - Ein Wishlist-Eintrag mit Reisen lässt sich nicht löschen.
   - Die Datenbank lehnt ein Ende ab, das nicht nach dem Start liegt.
   - `userId` und `wishlistId` bekommen einen Index.
2. Erzeugen Sie die Migration mit `pnpm db:generate --name trips` und führen Sie sie aus.
3. Erstellen Sie `server/services/trip.service.ts` mit `getTrips`, `getTrip`, `createTrip`, `updateTrip`, `deleteTrip` und `hasTripsForWishlistEntry`. Titel, Bild und Preis kommen mit einem Join aus der Wishlist.
4. `createTrip` prüft zuerst, ob der Wishlist-Eintrag dem Benutzer gehört.
5. Erstellen Sie unter `server/api/trips` die Endpunkte `GET`, `POST`, `PUT /<id>` und `DELETE /<id>`. Fremde und unbekannte IDs beantworten Sie gleich: Status 404.

**Akzeptanzkriterien**

- [ ] Jede Abfrage enthält die `userId`.
- [ ] `/api/trips` liefert angemeldet ein leeres Array und im privaten Fenster den Status 401.
- [ ] Die Migration enthält die Prüfung des Zeitraums und keine Änderung an anderen Tabellen.

**Hinweise**

- Der Fremdschlüssel stellt sicher, dass es den Wishlist-Eintrag **gibt**. Wem er gehört, prüft er nicht.
- 403 würde verraten, dass es die ID gibt. Deshalb 404.
- Beim Bearbeiten darf ein Startdatum in der Vergangenheit liegen, wenn es sich nicht geändert hat. Übergeben Sie dafür `originalStartDate` an `createTripFormSchema`.
- Ergänzen Sie `trips` in `server/utils/db.ts`.
- **Prisma statt Drizzle:** Ergänzen Sie das Modell `Trip`. Zum Lesen verwenden Sie `include`, zum Ändern `updateMany` und `deleteMany` mit `id` und `userId`.
- Dokumentation: [Joins](https://orm.drizzle.team/docs/joins), [Check Constraints](https://orm.drizzle.team/docs/indexes-constraints#check)

<details>
<summary>Show solution</summary>
<p>

**/server/api/trips/[id].delete.ts**

```ts
/* Imports */
import { createError, defineHandler, getRouterParam, setResponseStatus } from 'nuxt/server';

import { deleteTrip } from '../../services/trip.service';

/* Handler */
export default defineHandler(async (event) => {
  const { user } = await requireUserSession(event);
  const id = Number(getRouterParam(event, 'id'));

  if (!Number.isInteger(id) || !(await deleteTrip(id, user.id))) {
    throw createError({ status: 404, message: 'Diese Reise gibt es nicht mehr.' });
  }

  setResponseStatus(event, 204);
  return null;
});
```

**/server/api/trips/[id].put.ts**

```ts
/* Imports */
import { createError, defineHandler, getRouterParam } from 'nuxt/server';

import { createTripFormSchema } from '#shared/schemas/trip.schema';
import { toIsoDate } from '#shared/utils/iso-date';

import { getTrip, updateTrip } from '../../services/trip.service';

/* Constants */
const NOT_FOUND = 'Diese Reise gibt es nicht mehr.';

/* Handler */
export default defineHandler(async (event) => {
  const { user } = await requireUserSession(event);
  const id = Number(getRouterParam(event, 'id'));

  const existing = Number.isInteger(id) ? await getTrip(id, user.id) : null;
  if (!existing) throw createError({ status: 404, message: NOT_FOUND });

  const values = await readValidatedForm(
    event,
    createTripFormSchema({ today: toIsoDate(new Date()), originalStartDate: existing.startDate }),
  );

  const trip = await updateTrip(id, user.id, values);
  if (!trip) throw createError({ status: 404, message: NOT_FOUND });
  return trip;
});
```

**/server/api/trips/index.get.ts**

```ts
/* Imports */
import { defineHandler } from 'nuxt/server';

import { getTrips } from '../../services/trip.service';

/* Handler */
export default defineHandler(async (event) => {
  const { user } = await requireUserSession(event);
  return getTrips(user.id);
});
```

**/server/api/trips/index.post.ts**

```ts
/* Imports */
import { createError, defineHandler, setResponseStatus } from 'nuxt/server';

import { createTripFormSchema } from '#shared/schemas/trip.schema';
import { toIsoDate } from '#shared/utils/iso-date';

import { createTrip } from '../../services/trip.service';

/* Handler */
export default defineHandler(async (event) => {
  const { user } = await requireUserSession(event);
  const values = await readValidatedForm(
    event,
    createTripFormSchema({ today: toIsoDate(new Date()) }),
  );

  const trip = await createTrip(user.id, values);
  if (!trip) {
    throw createError({
      status: 404,
      message: 'Dieses Ziel gibt es in deiner Wishlist nicht mehr.',
    });
  }

  setResponseStatus(event, 201);
  return trip;
});
```

**/server/db/drizzle/schemas/trips.ts**

```ts
/* Imports */
import { sql } from 'drizzle-orm';
import { check, date, index, integer, pgTable, serial, text } from 'drizzle-orm/pg-core';

import { users } from './users';
import { wishlist } from './wishlist';

/* Tabelle */

export const trips = pgTable(
  'trips',
  {
    id: serial().primaryKey(),
    /** Besitzer; Reisen verschwinden mit dem Benutzer. */
    userId: integer()
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    /** Ziel aus der Wishlist; solange Reisen darauf verweisen, bleibt es bestehen. */
    wishlistId: integer()
      .notNull()
      .references(() => wishlist.id, { onDelete: 'no action' }),
    /** Erster Reisetag. */
    startDate: date({ mode: 'string' }).notNull(),
    /** Letzter Reisetag (Abreise), liegt nach dem Startdatum. */
    endDate: date({ mode: 'string' }).notNull(),
    /** Unterkunft, Anreise, Ideen vor Ort … */
    notes: text(),
  },
  (table) => [
    check('trips_date_range_check', sql`${table.endDate} > ${table.startDate}`),
    // Abfragen laufen immer je Benutzer bzw. je Wishlist-Eintrag
    index('trips_user_id_idx').on(table.userId),
    index('trips_wishlist_id_idx').on(table.wishlistId),
  ],
);
```

**/server/services/trip.service.ts**

```ts
/* Imports */

import { and, asc, eq, sql } from 'drizzle-orm';

import type { Trip, TripFormValues } from '#shared/schemas/trip.schema';

import { tripSchema } from '#shared/schemas/trip.schema';

import { trips } from '../db/drizzle/schemas/trips';
import { wishlist } from '../db/drizzle/schemas/wishlist';
import { db } from '../utils/db';

/* Constants */

/** Spalten für den flachen Typ `Trip`: Reise plus Kartendaten aus der Wishlist. */
const tripColumns = {
  id: trips.id,
  userId: trips.userId,
  wishlistId: trips.wishlistId,
  title: wishlist.title,
  country: wishlist.country,
  tags: wishlist.tags,
  imageUrl: wishlist.imageUrl,
  price: wishlist.price,
  duration: wishlist.duration,
  durationMax: wishlist.durationMax,
  startDate: trips.startDate,
  endDate: trips.endDate,
  notes: trips.notes,
};

/* Functions */

/**
 * Wandelt eine Zeile aus dem Join in eine Reise um.
 *
 * @param row - Zeile mit den Spalten aus `tripColumns` (`null` für leere Felder)
 * @returns Reise ohne `null`-Werte (leere Felder fehlen)
 */
export function toTrip(row: Record<string, unknown>): Trip {
  const { durationMax, notes, ...rest } = row;
  return tripSchema.parse({
    ...rest,
    ...(durationMax !== null && { durationMax }),
    ...(notes !== null && { notes }),
  });
}

/** Abfrage aller Reisen mit Kartendaten (Join auf `wishlist`). */
function selectTrips() {
  return db
    .select(tripColumns)
    .from(trips)
    .innerJoin(wishlist, eq(trips.wishlistId, wishlist.id));
}

/**
 * Lädt alle Reisen eines Benutzers.
 *
 * @param userId - ID des angemeldeten Benutzers
 * @returns Reisen nach Startdatum aufsteigend (Einteilung und Sortierung je Abschnitt auf der Seite)
 */
export async function getTrips(userId: number): Promise<Trip[]> {
  const rows = await selectTrips().where(eq(trips.userId, userId)).orderBy(asc(trips.startDate));
  return rows.map(toTrip);
}

/**
 * Lädt eine Reise des Benutzers.
 *
 * @param id - ID der Reise
 * @param userId - ID des angemeldeten Benutzers
 * @returns Reise oder `null`, wenn es sie nicht gibt oder sie einem anderen gehört
 */
export async function getTrip(id: number, userId: number): Promise<Trip | null> {
  const [row] = await selectTrips().where(and(eq(trips.id, id), eq(trips.userId, userId)));
  return row ? toTrip(row) : null;
}

/**
 * Prüft, ob für einen Wishlist-Eintrag Reisen geplant sind.
 *
 * @param wishlistId - ID des Wishlist-Eintrags
 * @param userId - ID des angemeldeten Benutzers
 * @returns `true`, wenn mindestens eine Reise auf den Eintrag verweist
 */
export async function hasTripsForWishlistEntry(
  wishlistId: number,
  userId: number,
): Promise<boolean> {
  const [row] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(trips)
    .where(and(eq(trips.wishlistId, wishlistId), eq(trips.userId, userId)));
  return (row?.count ?? 0) > 0;
}

/**
 * Plant eine Reise zu einem Ziel aus der eigenen Wishlist.
 *
 * @param userId - ID des angemeldeten Benutzers
 * @param values - Geprüfte Formularwerte (mit `wishlistId`)
 * @returns Die angelegte Reise; `null`, wenn der Wishlist-Eintrag nicht dem Benutzer gehört
 */
export async function createTrip(userId: number, values: TripFormValues): Promise<Trip | null> {
  // Eigentümerprüfung: Der Fremdschlüssel allein prüft nicht, wem der Eintrag gehört
  const [entry] = await db
    .select({ id: wishlist.id })
    .from(wishlist)
    .where(and(eq(wishlist.id, values.wishlistId), eq(wishlist.userId, userId)));
  if (!entry) return null;

  const [created] = await db
    .insert(trips)
    .values({
      userId,
      wishlistId: values.wishlistId,
      startDate: values.startDate,
      endDate: values.endDate,
      notes: values.notes ?? null,
    })
    .returning({ id: trips.id });
  return getTrip(created.id, userId);
}

/**
 * Speichert Zeitraum und Notizen einer Reise; Ziel und Besitzer bleiben.
 *
 * @remarks
 * Geleerte Notizen werden zu `NULL` (`PUT`-Semantik wie beim Wishlist-Eintrag).
 *
 * @param id - ID der Reise
 * @param userId - ID des angemeldeten Benutzers
 * @param values - Geprüfte Formularwerte (`wishlistId` wird ignoriert)
 * @returns Die gespeicherte Reise; `null`, wenn es sie nicht gibt oder sie einem anderen gehört
 */
export async function updateTrip(
  id: number,
  userId: number,
  values: TripFormValues,
): Promise<Trip | null> {
  const updated = await db
    .update(trips)
    .set({ startDate: values.startDate, endDate: values.endDate, notes: values.notes ?? null })
    .where(and(eq(trips.id, id), eq(trips.userId, userId)))
    .returning({ id: trips.id });
  return updated.length > 0 ? getTrip(id, userId) : null;
}

/**
 * Löscht eine Reise; das Ziel bleibt in der Wishlist.
 *
 * @param id - ID der Reise
 * @param userId - ID des angemeldeten Benutzers
 * @returns `true`, wenn eine Reise gelöscht wurde; `false`, wenn es sie nicht gibt oder sie einem anderen gehört
 */
export async function deleteTrip(id: number, userId: number): Promise<boolean> {
  const removed = await db
    .delete(trips)
    .where(and(eq(trips.id, id), eq(trips.userId, userId)))
    .returning({ id: trips.id });
  return removed.length > 0;
}
```

**/server/utils/db.ts**

```diff
 import { drizzle } from 'drizzle-orm/node-postgres';

 import { destinations } from '../db/drizzle/schemas/destinations';
+import { trips } from '../db/drizzle/schemas/trips';
 import { users } from '../db/drizzle/schemas/users';
 import { wishlist } from '../db/drizzle/schemas/wishlist';

…
 /** Alle Tabellen; damit kennt Drizzle die Tabellen auch für `db.query.<tabelle>`. */
 const schema = {
   destinations,
+  trips,
   users,
   wishlist,
 };
```

</p>
</details>

## 17.3 Reisen planen und anzeigen

Kopieren Sie jetzt auch den Rest von `files`: die Seite `trips.vue`, die Dialoge und die Hilfsfunktionen.

1. Erstellen Sie das Composable `useTrips` nach dem Muster von `useWishlist`.
2. Ergänzen Sie auf der Wishlist-Seite an jeder Karte:
   - den Button „Reise planen“, der `PlanTripDialog` öffnet
   - den Hinweis `TripPlannedHint`, wenn eine Reise geplant ist
3. Ersetzen Sie in der Kopfzeile den Button „Meine Reisen“ durch einen Link zu `/trips`.

**Akzeptanzkriterien**

- [ ] Eine geplante Reise erscheint unter `/trips` und als „Geplant: …“ auf der Karte in der Wishlist.
- [ ] Ein Ende vor dem Start und ein Start in der Vergangenheit ergeben eine Meldung am Feld.
- [ ] Reisen lassen sich bearbeiten und löschen.
- [ ] `/trips` führt Gäste zum Login, ohne dass Sie dafür etwas programmiert haben.

**Hinweise**

- Bis `useTrips` fertig ist, meldet TypeScript in `trips.vue` Fehler.
- `findNextTrip(reisen, heute)` liefert die nächste Reise eines Eintrags.
- `useToday()` legt den heutigen Tag auf dem Server fest. Kurz vor Mitternacht hätten Server und Browser sonst verschiedene Tage.

<details>
<summary>Show solution</summary>
<p>

**/app/components/AppHeader.vue**

```diff
               </span>
             </a>
           </NuxtLink>
-          <button
-            type="button"
-            class="cursor-pointer"
-            :class="navLinkClass(false)"
+          <NuxtLink
+            v-slot="{ href, navigate, isActive }"
+            to="/trips"
+            custom
           >
+            <a
+              :href="href ?? undefined"
+              :class="navLinkClass(isActive)"
+              :aria-current="isActive ? 'page' : undefined"
+              @click="navigate"
+            >
               Meine Reisen
-          </button>
+              <span
+                v-if="!loggedIn"
+                class="ml-1.5 rounded bg-shell px-1.5 py-0.5 font-mono text-[10px] text-ink-mute"
+              >
+                Login nötig
+              </span>
+            </a>
+          </NuxtLink>
         </nav>
       </div>

```

**/app/composables/useTrips.ts**

```ts
/**
 * useTrips – die Reisen des angemeldeten Benutzers, geteilt zwischen den Seiten.
 *
 * @remarks
 * Wie `useWishlist`: `useAsyncData` mit dem festen Key `'trips'`, damit
 * „Meine Reisen“ und die Wishlist (Hinweis „Geplant: …“) dieselben Daten nutzen;
 * `refreshNuxtData('trips')` aktualisiert beide. `useRequestFetch` schickt beim
 * Server-Rendern das Sitzungs-Cookie mit. Ohne Anmeldung wird nichts geladen.
 *
 * @returns Reisen (leer ohne Anmeldung), Status und `refresh`
 */
export function useTrips() {
  const { loggedIn } = useUserSession();
  const requestFetch = useRequestFetch();

  return useAsyncData(
    'trips',
    () => (loggedIn.value ? requestFetch('/api/trips') : Promise.resolve([])),
    { default: () => [], watch: [loggedIn] },
  );
}
```

**/app/pages/(main)/(protected)/wishlist.vue**

```diff
 const route = useRoute();
 const router = useRouter();
 const { user } = useUserSession();
+const today = useToday();

 /* Data */
 const { data: entries, status, refresh } = await useWishlist();
+const { data: trips } = await useTrips();

 /* State */

…
 const removeError = ref<string | null>(null);
 /** Eintrag im Bearbeiten-Dialog; `null` = Dialog geschlossen. */
 const editingEntry = ref<Wishlist | null>(null);
+/** Eintrag im Dialog „Reise planen“; `null` = Dialog geschlossen. */
+const planningEntry = ref<Wishlist | null>(null);

 /* Computed Properties */

…
 const availableTags = computed(() => collectTags(entries.value));

 /* Functions */
+
+/** Nächste Reise zu einem Eintrag (läuft gerade oder beginnt als nächste). */
+function nextTripOf(entry: Wishlist) {
+  return findNextTrip(
+    trips.value.filter((trip) => trip.wishlistId === entry.id),
+    today.value,
+  );
+}

 /** Alle Filter zurücksetzen. */
 function resetFilter() {
…
               :eager="index < 4"
             >
               <template #actions>
+                <div class="flex flex-col gap-2 pt-1">
+                  <TripPlannedHint
+                    v-if="nextTripOf(entry)"
+                    :start-date="nextTripOf(entry)!.startDate"
+                  />
+                  <button
+                    type="button"
+                    :aria-label="`Reise planen: ${entry.title}`"
+                    class="btn-primary cursor-pointer py-3"
+                    @click="planningEntry = entry"
+                  >
+                    Reise planen
+                  </button>
                   <EditDeleteActions
                     :title="entry.title"
                     editable
…
                     @edit="editingEntry = entry"
                     @delete="handleRemove(entry.id)"
                   />
+                </div>
               </template>
             </DestinationCard>
           </li>
…
       :entry="editingEntry"
       @close="editingEntry = null"
     />
+    <PlanTripDialog
+      :entry="planningEntry"
+      @close="planningEntry = null"
+    />
   </section>
 </template>
```

</p>
</details>

## 17.4 Löschen absichern

1. Löschen Sie einen Wishlist-Eintrag, für den eine Reise geplant ist. Was antwortet der Server?
2. Prüfen Sie im Endpunkt vor dem Löschen, ob es Reisen gibt. Antworten Sie dann mit dem Status 409 und der Meldung „Für dieses Ziel sind noch Reisen geplant.“
3. Zeigen Sie die Meldung auf der Karte, zu der sie gehört.

**Akzeptanzkriterien**

- [ ] Der Eintrag bleibt stehen, und die Meldung erscheint in der richtigen Karte.
- [ ] Löschen Sie zuerst die Reise, lässt sich auch der Eintrag löschen.
- [ ] Im Terminal erscheint kein Fehler der Datenbank mehr.

**Hinweise**

- Der Status 409 bedeutet: Die Anfrage ist gültig, passt aber nicht zum aktuellen Stand der Daten.
- Der Fremdschlüssel bleibt als zweite Sicherung. Er greift, wenn zwischen Prüfung und Löschen noch eine Reise entsteht.

<details>
<summary>Show solution</summary>
<p>

**/server/api/wishlist/[id].delete.ts**

```diff
 /* Imports */
 import { createError, defineHandler, getRouterParam, setResponseStatus } from 'nuxt/server';

+import { hasTripsForWishlistEntry } from '../../services/trip.service';
 import { removeFromWishlist } from '../../services/wishlist.service';
+
+/* Constants */
+const HAS_TRIPS = 'Für dieses Ziel sind noch Reisen geplant.';
+
+/* Functions */
+
+/** Verletzt ein Löschen einen Fremdschlüssel (Postgres-Code 23503)? */
+function isForeignKeyViolation(error: unknown): boolean {
+  // Drizzle verpackt den Fehler des Treibers in `cause`
+  const candidate = error as { code?: string; cause?: { code?: string } } | null;
+  return candidate?.code === '23503' || candidate?.cause?.code === '23503';
+}

 /* Handler */
 export default defineHandler(async (event) => {
   const { user } = await requireUserSession(event);
   const id = Number(getRouterParam(event, 'id'));

-  const removed = Number.isInteger(id) && (await removeFromWishlist(id, user.id));
+  if (Number.isInteger(id) && (await hasTripsForWishlistEntry(id, user.id))) {
+    throw createError({ status: 409, message: HAS_TRIPS });
+  }
+
+  let removed: boolean;
+  try {
+    removed = Number.isInteger(id) && (await removeFromWishlist(id, user.id));
+  } catch (error) {
+    // Die Reise kam erst nach der Prüfung dazu
+    if (isForeignKeyViolation(error)) throw createError({ status: 409, message: HAS_TRIPS });
+    throw error;
+  }
   if (!removed) {
     throw createError({
       status: 404,
```

**/app/pages/(main)/(protected)/wishlist.vue**

```diff
 const removingIds = ref<number[]>([]);
 /** Fehlermeldung beim Entfernen. */
 const removeError = ref<string | null>(null);
+/** Eintrag, zu dem `removeError` gehört (Meldung in seiner Karte). */
+const removeErrorId = ref<number | null>(null);
 /** Eintrag im Bearbeiten-Dialog; `null` = Dialog geschlossen. */
 const editingEntry = ref<Wishlist | null>(null);
 /** Eintrag im Dialog „Reise planen“; `null` = Dialog geschlossen. */
…
 // Tags aus allen Einträgen, damit gewählte Tags beim Filtern nicht verschwinden
 const availableTags = computed(() => collectTags(entries.value));

+/** Fehler ohne sichtbare Karte, z. B. weil der Eintrag ausgefiltert ist. */
+const removeErrorWithoutCard = computed(
+  () =>
+    removeError.value !== null &&
+    !visibleEntries.value.some((entry) => entry.id === removeErrorId.value),
+);
+
 /* Functions */

 /** Nächste Reise zu einem Eintrag (läuft gerade oder beginnt als nächste). */
…
 /** Entfernt einen Eintrag nach der Rückfrage in der Karte. */
 async function handleRemove(id: number) {
   removeError.value = null;
+  removeErrorId.value = null;
   removingIds.value = [...removingIds.value, id];
   try {
     await $fetch(`/api/wishlist/${id}`, { method: 'DELETE' });
     await refresh();
   } catch (error) {
     removeError.value = toServerErrorMessage(error);
+    removeErrorId.value = id;
   } finally {
     removingIds.value = removingIds.value.filter((removingId) => removingId !== id);
   }
…
         :available-tags="availableTags"
       />

-      <div class="mb-6 empty:hidden">
+      <div
+        v-if="removeErrorWithoutCard"
+        class="mb-6"
+      >
         <FormError :message="removeError" />
       </div>

…
                     @edit="editingEntry = entry"
                     @delete="handleRemove(entry.id)"
                   />
+                  <FormError
+                    v-if="removeErrorId === entry.id"
+                    :message="removeError"
+                  />
                 </div>
               </template>
             </DestinationCard>
```

</p>
</details>

## Lösung vergleichen

Zeigt alle Änderungen dieser Aufgabe:

```bash
git diff origin/solution-16-persoenlichen-bereich-des-travel-planners-schuetzen origin/solution-17-wishlist-absichern-und-reiseplaene-mit-eigentuemerpruefung-ergaenzen
```
