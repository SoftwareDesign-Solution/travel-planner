- [17. Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen](#17-wishlist-absichern-und-reisepläne-mit-eigentümerprüfung-ergänzen)
  - [17.1 Reisen speichern](#171-reisen-speichern)
  - [17.2 Reisen planen und anzeigen](#172-reisen-planen-und-anzeigen)
  - [17.3 Löschen absichern](#173-löschen-absichern)

Bearbeitungszeit: 70 Minuten

The solution branch for the whole lab is `solution-17-wishlist-absichern-und-reiseplaene-mit-eigentuemerpruefung-ergaenzen`

# 17. Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen

In dieser Aufgabe planen Benutzer Reisen zu den Zielen ihrer Wishlist. Jede Abfrage prüft dabei, wem die Daten gehören.

**Ausgangslage**

- Die Wishlist ist geschützt, und `verifySession` liefert den angemeldeten Benutzer.
- Kopieren Sie den Inhalt von `files` aus dem Lab-Ordner in Ihr Projekt:
  - `trip.schema.ts` beschreibt eine Reise und prüft das Formular.
  - `trip-dates.ts` und `iso-date.ts` rechnen mit Datumswerten.
  - Die Seite `/trips`, `TripForm`, `TripCard` und die übrigen Komponenten sind fertig.
  - `EditDeleteActions.tsx` ersetzt die vorhandene Datei. Neu ist ein Zusatz zur Rückfrage beim Löschen.
- TypeScript meldet danach fehlende Module. Sie entstehen in 17.1 und 17.2.

## 17.1 Reisen speichern

1. Erstellen Sie die Tabelle `trips` in `src/db/drizzle/schemas/trips.ts`:

   | Spalte | Regel |
   | --- | --- |
   | `user_id` | Pflicht, verweist auf `users`; die Reisen verschwinden mit dem Benutzer |
   | `wishlist_id` | Pflicht, verweist auf `wishlist`; ein Eintrag mit Reisen lässt sich nicht löschen |
   | `start_date`, `end_date` | Pflicht, Datum ohne Uhrzeit; das Ende liegt nach dem Start |
   | `notes` | optionaler Text |

2. Ergänzen Sie die Tabelle im Datenbank-Client. Erstellen Sie die Migration mit `pnpm db:generate --name trips` und führen Sie sie mit `pnpm db:migrate` aus.
3. Erstellen Sie `src/services/trip.service.ts` mit `getTrips(userId)`, `getTrip(id, userId)`, `createTrip(userId, values)`, `updateTrip(id, userId, values)` und `deleteTrip(id, userId)`. Eine Reise enthält auch die Kartendaten aus der Wishlist, siehe `tripSchema`.
4. `createTrip` prüft, ob der Wishlist-Eintrag dem Benutzer gehört. Wenn nicht, speichert die Funktion nichts und liefert `null`.

**Akzeptanzkriterien**

- [ ] Die Migration enthält zwei Fremdschlüssel, zwei Indizes und eine `CHECK`-Regel.
- [ ] Alle Funktionen des Service haben `userId` als Parameter und verwenden sie in jeder Abfrage.
- [ ] Ein `INSERT` mit einem Enddatum vor dem Startdatum lehnt die Datenbank ab.

**Hinweise**

- `date({ mode: 'string' })` liefert `2030-04-10` als Text. Ein `Date` hätte eine Uhrzeit und könnte durch die Zeitzone auf den Vortag fallen.
- ``check('trips_date_range_check', sql`…`)`` steht wie die Indizes im dritten Parameter von `pgTable`.
- Mit `innerJoin` laden Sie Reise und Kartendaten in einer Abfrage.
- Der Fremdschlüssel prüft nur, ob es den Wishlist-Eintrag **gibt**, nicht wem er gehört.
- **Prisma statt Drizzle:** Ergänzen Sie das Model `Trip` in `schema.prisma` und führen Sie danach `pnpm prisma:generate` aus. Die Tabelle legt weiterhin die Migration von Drizzle an.
- Dokumentation: [Joins](https://orm.drizzle.team/docs/joins), [Check Constraints](https://orm.drizzle.team/docs/indexes-constraints#check)

<details>
<summary>Show solution</summary>
<p>

**/src/db/drizzle/schemas/trips.ts**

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

**/src/db/drizzle/client.ts**

```diff
 
 import { destinations } from './schemas/destinations';
+import { trips } from './schemas/trips';
 import { users } from './schemas/users';
 import { wishlist } from './schemas/wishlist';
…
 
 /** Alle Tabellen; damit kennt Drizzle die Tabellen auch für `db.query.<tabelle>`. */
-const schema = { destinations, users, wishlist };
+const schema = { destinations, trips, users, wishlist };
 
 /* Funktionen */
```

**Migration** (von Drizzle erzeugt)

```sql
CREATE TABLE "trips" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"wishlist_id" integer NOT NULL,
	"start_date" date NOT NULL,
	"end_date" date NOT NULL,
	"notes" text,
	CONSTRAINT "trips_date_range_check" CHECK ("trips"."end_date" > "trips"."start_date")
);
--> statement-breakpoint
ALTER TABLE "trips" ADD CONSTRAINT "trips_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "trips" ADD CONSTRAINT "trips_wishlist_id_wishlist_id_fk" FOREIGN KEY ("wishlist_id") REFERENCES "public"."wishlist"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "trips_user_id_idx" ON "trips" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "trips_wishlist_id_idx" ON "trips" USING btree ("wishlist_id");
```

**/src/services/trip.service.ts** (`hasTripsForWishlistEntry` folgt in 17.3)

```ts
/* Imports */
import 'server-only';
import { and, asc, eq, sql } from 'drizzle-orm';

import type { Trip, TripFormValues } from '@/schemas/trip.schema';

import { db } from '@/db/drizzle/client';
import { trips } from '@/db/drizzle/schemas/trips';
import { wishlist } from '@/db/drizzle/schemas/wishlist';
import { tripSchema } from '@/schemas/trip.schema';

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
  return db.select(tripColumns).from(trips).innerJoin(wishlist, eq(trips.wishlistId, wishlist.id));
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

</p>
</details>

## 17.2 Reisen planen und anzeigen

1. Erstellen Sie `src/actions/trip.actions.ts` mit den Server Actions `planTrip`, `editTrip` und `removeTrip`. `TripForm`, `PlanTripButton` und `TripActions` zeigen Ihnen, welche Parameter und Ergebnisse sie erwarten.
2. Alle Actions lesen den Benutzer aus der Session und prüfen die Eingaben mit `createTripFormSchema`. Den heutigen Tag bestimmt der Server.
3. Ergänzen Sie auf jeder Karte der Wishlist den `PlanTripButton`. Ist schon eine Reise geplant, zeigt die Karte darüber den `TripPlannedHint` mit der nächsten Reise.
4. Ersetzen Sie im `AppHeader` den Button „Meine Reisen“ durch einen `NavLink` zu `/trips` und schützen Sie `/trips` auch im Proxy.

**Akzeptanzkriterien**

- [ ] „Reise planen“ ohne Datum zeigt zwei Meldungen an den Feldern. Ein Startdatum in der Vergangenheit wird abgelehnt.
- [ ] Nach dem Speichern zeigt die Karte „Geplant“. Die Reise steht unter „Meine Reisen“.
- [ ] Sie können eine Reise bearbeiten und löschen. Das Ziel bleibt in der Wishlist.
- [ ] Ohne Anmeldung führt `/trips` zum Login und danach zurück.

**Hinweise**

- Das bisherige Startdatum einer Reise darf beim Bearbeiten in der Vergangenheit liegen, wenn es sich nicht ändert. Lesen Sie es aus der Datenbank, nicht aus dem Formular.
- Reisen werden nicht zwischengespeichert. Hier genügt `revalidatePath` für `/trips` und `/wishlist`.
- Geben Sie dem `PlanTripButton` nur die Felder mit, die er braucht. Alles, was Sie einer Client Component übergeben, landet im Browser.
- `findNextTrip(reisen, heute)` aus `trip-dates.ts` liefert die nächste Reise.
- Dokumentation: [Server Actions absichern](https://nextjs.org/docs/app/guides/data-security)

<details>
<summary>Show solution</summary>
<p>

**/src/actions/trip.actions.ts**

```ts
'use server';

/* Imports */
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

import { verifySession } from '@/lib/session';
import { createTripFormSchema, type TripFormInput } from '@/schemas/trip.schema';
import { createTrip, deleteTrip, getTrip, updateTrip } from '@/services/trip.service';
import { toIsoDate } from '@/utils/iso-date';

/* Interfaces / Types */

/** Ergebnis einer Trip-Action; ohne `error` hat alles geklappt. */
export interface TripActionResult {
  error?: string;
}

/** Zustand des Reise-Formulars zwischen zwei Absendevorgängen (`useActionState`). */
export interface TripFormState {
  /** Gespeichert; das Formular ruft `onSuccess` auf. */
  success?: boolean;
  /** Formularweiter Fehler, z. B. Datenbank nicht erreichbar. */
  error?: string;
  /** Fehler je Feld aus der Prüfung auf dem Server. */
  fieldErrors?: Partial<Record<keyof TripFormInput, string>>;
}

/* Functions */

/** Erste Meldung je Feld aus einer fehlgeschlagenen Prüfung. */
function toFieldErrors(
  fieldErrors: Partial<Record<string, string[]>>,
): TripFormState['fieldErrors'] {
  return Object.fromEntries(
    Object.entries(fieldErrors).map(([field, messages]) => [field, messages?.[0]]),
  );
}

/** Seiten, die Reisen anzeigen, als veraltet markieren. */
function revalidateTripPages() {
  revalidatePath('/trips');
  revalidatePath('/wishlist');
}

/* Actions */

/**
 * Plant eine Reise zu einem Ziel aus der Wishlist („Reise planen“).
 *
 * @param _previous - Vorheriger Zustand (von `useActionState`, hier nicht gebraucht)
 * @param input - Rohwerte des Formulars (mit `wishlistId`)
 * @returns Erfolg oder Fehler für das Formular
 */
export async function planTrip(
  _previous: TripFormState,
  input: TripFormInput,
): Promise<TripFormState> {
  const { userId } = await verifySession('/wishlist');

  const parsed = createTripFormSchema({ today: toIsoDate(new Date()) }).safeParse(input);
  if (!parsed.success) {
    return { fieldErrors: toFieldErrors(z.flattenError(parsed.error).fieldErrors) };
  }

  try {
    const trip = await createTrip(userId, parsed.data);
    if (!trip) return { error: 'Dieses Ziel gibt es in deiner Wishlist nicht mehr.' };
  } catch (error) {
    console.error(error);
    return { error: 'Die Reise konnte nicht gespeichert werden. Bitte versuche es erneut.' };
  }

  revalidateTripPages();
  return { success: true };
}

/**
 * Speichert Zeitraum und Notizen einer Reise („Reise bearbeiten“).
 *
 * @param id - ID der Reise (per `bind` gebunden)
 * @param _previous - Vorheriger Zustand (von `useActionState`, hier nicht gebraucht)
 * @param input - Rohwerte des Formulars
 * @returns Erfolg oder Fehler für das Formular
 */
export async function editTrip(
  id: number,
  _previous: TripFormState,
  input: TripFormInput,
): Promise<TripFormState> {
  const { userId } = await verifySession('/trips');

  // Bisheriges Startdatum aus der Datenbank, nie vom Client
  const existing = await getTrip(id, userId);
  if (!existing) return { error: 'Diese Reise gibt es nicht mehr.' };

  const schema = createTripFormSchema({
    today: toIsoDate(new Date()),
    originalStartDate: existing.startDate,
  });
  const parsed = schema.safeParse(input);
  if (!parsed.success) {
    return { fieldErrors: toFieldErrors(z.flattenError(parsed.error).fieldErrors) };
  }

  try {
    const trip = await updateTrip(id, userId, parsed.data);
    if (!trip) return { error: 'Diese Reise gibt es nicht mehr.' };
  } catch (error) {
    console.error(error);
    return { error: 'Die Änderungen konnten nicht gespeichert werden. Bitte versuche es erneut.' };
  }

  revalidateTripPages();
  return { success: true };
}

/**
 * Löscht eine Reise; das Ziel bleibt in der Wishlist.
 *
 * @param id - ID der Reise
 * @returns Fehlermeldung, falls das Löschen nicht geklappt hat
 */
export async function removeTrip(id: number): Promise<TripActionResult> {
  const { userId } = await verifySession('/trips');

  try {
    const removed = await deleteTrip(id, userId);
    if (!removed) return { error: 'Diese Reise gibt es nicht mehr.' };
  } catch (error) {
    console.error(error);
    return { error: 'Die Reise konnte nicht gelöscht werden. Bitte versuche es erneut.' };
  }

  revalidateTripPages();
  return {};
}
```

**/src/app/(main)/(protected)/wishlist/page.tsx**

```diff
 
 import { DestinationGrid } from '@/components/DestinationGrid';
+import { PlanTripButton } from '@/components/trips/PlanTripButton';
+import { TripPlannedHint } from '@/components/trips/TripPlannedHint';
 import { EmptyState } from '@/components/ui/EmptyState';
 import { UrlDestinationFilters } from '@/components/UrlDestinationFilters';
…
 import { verifySession } from '@/lib/session';
 import { toWishlistFormInput } from '@/schemas/wishlist.schema';
+import { getTrips } from '@/services/trip.service';
 import { getWishlist } from '@/services/wishlist.service';
 import { parseFilterParams, type SearchParamsRecord } from '@/utils/destination-filter-params';
 import { collectTags, filterDestinations } from '@/utils/filter-destinations';
+import { toIsoDate } from '@/utils/iso-date';
+import { findNextTrip } from '@/utils/trip-dates';
 
 /* Metadata */
…
   /* Daten */
   const { userId, user } = await verifySession('/wishlist');
-  const [entries, params] = await Promise.all([getWishlist(userId), searchParams]);
+  const [entries, trips, params] = await Promise.all([
+    getWishlist(userId),
+    getTrips(userId),
+    searchParams,
+  ]);
 
   /* Derived Values */
…
   // Tags aus allen Einträgen, damit gewählte Tags beim Filtern nicht verschwinden
   const availableTags = collectTags(entries);
+  // Heutiger Tag vom Server (gleicher Wert für Hinweis und Formular, kein Hydration Mismatch)
+  const today = toIsoDate(new Date());
 
   /* Render */
…
               // Nur Kopien aus dem Katalog haben eine Detailseite
               getHref={(entry) => (entry.destinationId ? `/destinations/${entry.slug}` : undefined)}
-              renderActions={(entry) => (
-                <WishlistEntryActions
-                  id={entry.id}
-                  title={entry.title}
-                  formValues={toWishlistFormInput(entry)}
-                />
-              )}
+              renderActions={(entry) => {
+                const nextTrip = findNextTrip(
+                  trips.filter((trip) => trip.wishlistId === entry.id),
+                  today,
+                );
+                return (
+                  <div className="flex flex-col gap-2 pt-1">
+                    {nextTrip && <TripPlannedHint startDate={nextTrip.startDate} />}
+                    {/* Nur die Kartendaten an den Browser, nicht `details` */}
+                    <PlanTripButton
+                      entry={{
+                        id: entry.id,
+                        title: entry.title,
+                        country: entry.country,
+                        imageUrl: entry.imageUrl,
+                        price: entry.price,
+                        duration: entry.duration,
+                        durationMax: entry.durationMax,
+                      }}
+                      today={today}
+                    />
+                    <WishlistEntryActions
+                      id={entry.id}
+                      title={entry.title}
+                      formValues={toWishlistFormInput(entry)}
+                    />
+                  </div>
+                );
+              }}
             />
           )}
```

**/src/components/AppHeader.tsx**

```diff
               )}
             </NavLink>
-            <button
-              type="button"
-              className="focus-ring cursor-pointer rounded border-b-2 border-transparent pb-1 hover:text-ink"
-            >
-              Meine Reisen
-            </button>
+            <NavLink href="/trips">
+              Meine Reisen
+              {/* Hinweis nur ohne Anmeldung */}
+              {!user && (
+                <span className="ml-1.5 rounded bg-shell px-1.5 py-0.5 font-mono text-[10px] text-ink-mute">
+                  Login nötig
+                </span>
+              )}
+            </NavLink>
           </nav>
         </div>
```

**/src/proxy.ts**

```diff
 export const config = {
   // Nur geschützte Seiten; neue Bereiche unter (protected) hier ergänzen
-  matcher: ['/wishlist/:path*'],
+  matcher: ['/wishlist/:path*', '/trips/:path*'],
 };
```

</p>
</details>

## 17.3 Löschen absichern

Löschen Sie jetzt einen Wishlist-Eintrag mit geplanter Reise, lehnt die Datenbank das ab. Die Oberfläche zeigt nur eine allgemeine Fehlermeldung.

1. Ergänzen Sie im Trip-Service die Funktion `hasTripsForWishlistEntry(wishlistId, userId)`.
2. Prüfen Sie damit in `removeWishlistEntry`, ob noch Reisen geplant sind. Liefern Sie dann die Meldung „Für dieses Ziel sind noch Reisen geplant.“
3. Zwischen Prüfung und Löschen kann jemand in einem zweiten Tab eine Reise planen. Erkennen Sie auch diesen Fall und zeigen Sie dieselbe Meldung.

**Akzeptanzkriterien**

- [ ] Ein Eintrag mit geplanter Reise bleibt erhalten. Die Karte zeigt die Meldung.
- [ ] Nach dem Löschen der Reise lässt sich auch der Eintrag löschen.
- [ ] Kommentieren Sie die Prüfung aus Schritt 2 zum Test aus, erscheint die Meldung trotzdem. Machen Sie die Änderung danach rückgängig.
- [ ] `pnpm build` läuft ohne Fehler durch.

**Hinweise**

- PostgreSQL meldet einen verletzten Fremdschlüssel mit dem Code `23503`. Drizzle legt den ursprünglichen Fehler in `error.cause` ab.
- Dokumentation: [PostgreSQL-Fehlercodes](https://www.postgresql.org/docs/current/errcodes-appendix.html)

<details>
<summary>Show solution</summary>
<p>

**/src/services/trip.service.ts** (Ausschnitt)

```ts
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
```

**/src/actions/wishlist.actions.ts**

```diff
 import { verifySession } from '@/lib/session';
 import { type WishlistFormInput, wishlistFormSchema } from '@/schemas/wishlist.schema';
+import { hasTripsForWishlistEntry } from '@/services/trip.service';
 import {
   addToWishlist,
…
 }
 
+/* Constants */
+
+/** Meldung, wenn für einen Eintrag noch Reisen geplant sind. */
+const WISHLIST_ENTRY_HAS_TRIPS = 'Für dieses Ziel sind noch Reisen geplant.';
+
 /* Functions */
+
+/** Verletzt ein Löschen einen Fremdschlüssel (Postgres-Code 23503)? */
+function isForeignKeyViolation(error: unknown): boolean {
+  // Drizzle verpackt den Fehler des Treibers in `cause`
+  const candidate = error as { code?: string; cause?: { code?: string } } | null;
+  return candidate?.code === '23503' || candidate?.cause?.code === '23503';
+}
 
 /** Erste Meldung je Feld aus einer fehlgeschlagenen Prüfung mit `wishlistFormSchema`. */
…
 
   try {
+    // Einträge mit geplanten Reisen bleiben (verständliche Meldung statt Datenbankfehler)
+    if (await hasTripsForWishlistEntry(id, userId)) return { error: WISHLIST_ENTRY_HAS_TRIPS };
     const removed = await removeFromWishlist(id, userId);
     if (!removed) return { error: 'Dieser Eintrag ist nicht mehr in deiner Wishlist.' };
   } catch (error) {
+    // Reise zwischen Prüfung und Löschen angelegt: Der Fremdschlüssel verhindert das Löschen
+    if (isForeignKeyViolation(error)) return { error: WISHLIST_ENTRY_HAS_TRIPS };
     console.error(error);
     return { error: 'Der Eintrag konnte nicht entfernt werden. Bitte versuche es erneut.' };
```

</p>
</details>

## Lösung vergleichen

Zeigt alle Änderungen dieser Aufgabe:

```bash
git diff origin/solution-16-persoenlichen-bereich-des-travel-planners-schuetzen origin/solution-17-wishlist-absichern-und-reiseplaene-mit-eigentuemerpruefung-ergaenzen
```
