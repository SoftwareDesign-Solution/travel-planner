- [12. Wishlist nach Änderungen aktualisieren](#12-wishlist-nach-änderungen-aktualisieren)
  - [12.1 Cache Components aktivieren](#121-cache-components-aktivieren)
  - [12.2 Katalog zwischenspeichern](#122-katalog-zwischenspeichern)
  - [12.3 Wishlist gezielt aktualisieren](#123-wishlist-gezielt-aktualisieren)

Bearbeitungszeit: 45 Minuten

The solution branch for the whole lab is `solution-12-wishlist-nach-aenderungen-aktualisieren`

# 12. Wishlist nach Änderungen aktualisieren

In dieser Aufgabe speichern Sie Abfragen zwischen und aktualisieren gezielt nur das, was sich geändert hat. Dafür verwenden Sie die Cache Components von Next.js.

**Ausgangslage**

- Merken, Anlegen, Bearbeiten und Löschen funktionieren.
- Der Katalog fragt die Datenbank bei jeder Anfrage neu ab.
- Nach einer Änderung verwirft `revalidatePath` ganze Seiten.

## 12.1 Cache Components aktivieren

Mit Cache Components besteht eine Seite aus einem festen Teil, der sofort erscheint, und dynamischen Teilen, die nachgeladen werden. Alles, was Daten der Anfrage braucht, muss deshalb in einer `<Suspense>`-Grenze liegen.

1. Aktivieren Sie in `next.config.ts` die Optionen `cacheComponents` und `partialPrefetching`.
2. Führen Sie `pnpm build` aus und lesen Sie die erste Fehlermeldung. Sie nennt die Route und die Ursache.
3. Passen Sie die Stellen an und wiederholen Sie den Build, bis er durchläuft:
   - **Header:** `NavLink` liest mit `usePathname` die aktuelle Adresse. Legen Sie den `AppHeader` in `(main)/layout.tsx` und in `not-found.tsx` in eine Suspense-Grenze. Der Platzhalter ist genauso hoch wie der Header, damit die Seite nicht springt.
   - **Detailseite:** `await params` steht noch außerhalb der Suspense-Grenze. Reichen Sie den Slug als Promise an `DestinationDetail` weiter und warten Sie erst dort darauf.
   - **Katalog:** Warten Sie zuerst auf `searchParams` und fragen Sie danach die Datenbank ab.

**Akzeptanzkriterien**

- [ ] `pnpm build` läuft ohne Fehler durch.
- [ ] In der Ausgabe steht vor `/destinations`, `/destinations/[slug]` und `/wishlist` das Zeichen `◐` für „Partial Prerender“.
- [ ] Der Build läuft auch dann durch, wenn die Datenbank nicht erreichbar ist (`docker compose stop db`). Starten Sie sie danach mit `docker compose start db` wieder.
- [ ] Katalog, Detailseite, Wishlist und die 404-Seite funktionieren wie vorher.

**Hinweise**

- Die Fehlermeldung schlägt mehrere Lösungen vor. `export const instant = false` schaltet die Prüfung für eine Route nur ab. Verwenden Sie hier `<Suspense>`.
- Für Katalog und Wishlist brauchen Sie keine eigene Suspense-Grenze. Sie entsteht durch `loading.tsx`.
- `params.then(({ slug }) => slug)` macht aus dem Promise mit allen Parametern ein Promise mit dem Slug.
- Warum im Katalog die Reihenfolge zählt: Beim Build gibt es keine Suchparameter. Dort endet die Vorbereitung der Seite bei `await searchParams`, und die Datenbank wird nicht gebraucht.
- Beim Wechsel der Seite behält Next.js die vorherige Seite jetzt versteckt im Dokument. Eingaben und Scrollposition sind beim Zurückgehen noch da.
- Dokumentation: [Cache Components](https://nextjs.org/docs/app/getting-started/cache-components), [cacheComponents](https://nextjs.org/docs/app/api-reference/config/next-config-js/cacheComponents)

<details>
<summary>Show solution</summary>
<p>

**/next.config.ts**

```diff
     ],
   },
+
+  // Zwischenspeichern mit 'use cache'; Seiten bestehen aus einem festen und einem dynamischen Teil
+  cacheComponents: true,
+  partialPrefetching: true,
 };
 
```

**/src/app/(main)/layout.tsx**

```diff
 /* Imports */
 import type { ReactNode } from 'react';
+
+import { Suspense } from 'react';
 
 import { AppHeader } from '@/components/AppHeader';
…
       </a>
 
-      <AppHeader />
+      {/* Der Header braucht Daten der Anfrage; bis dahin hält ein leerer Balken den Platz frei */}
+      <Suspense fallback={<div className="h-[77px] border-b border-line bg-white" />}>
+        <AppHeader />
+      </Suspense>
 
       <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
```

**/src/app/not-found.tsx**

```diff
 /* Imports */
 import type { Metadata } from 'next';
+
+import { Suspense } from 'react';
 
 import { AppHeader } from '@/components/AppHeader';
…
       </a>
 
-      <AppHeader />
+      <Suspense fallback={<div className="h-[77px] border-b border-line bg-white" />}>
+        <AppHeader />
+      </Suspense>
 
       <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
```

**/src/app/(main)/destinations/[slug]/page.tsx**

```diff
 
 /* Component */
-export default async function DestinationDetailPage({ params }: DestinationDetailPageProps) {
-  const { slug } = await params;
-
+export default function DestinationDetailPage({ params }: DestinationDetailPageProps) {
   /* Render */
   return (
…
       <SectionErrorBoundary title="Reiseziel konnte nicht geladen werden">
         <Suspense fallback={<LoadingState message="Reiseziel wird geladen …" />}>
-          <DestinationDetail slug={slug} />
+          <DestinationDetail slug={params.then(({ slug }) => slug)} />
         </Suspense>
       </SectionErrorBoundary>
```

**/src/app/(main)/destinations/[slug]/_components/DestinationDetail.tsx**

```diff
 /* Props */
 export interface DestinationDetailProps {
-  // URL-Kennung des Reiseziels
-  slug: string;
+  /** URL-Kennung des Reiseziels; steht erst bei der Anfrage fest. */
+  slug: Promise<string>;
 }
 
 /* Component */
-export async function DestinationDetail({ slug }: DestinationDetailProps) {
+export async function DestinationDetail({ slug: slugPromise }: DestinationDetailProps) {
+  const slug = await slugPromise;
   /* Daten */
   const destination = await getDestination(slug);
```

**/src/app/(main)/destinations/(overview)/page.tsx**

```diff
 export default async function DestinationsPage({ searchParams }: DestinationsPageProps) {
   /* Daten */
-  const [destinations, params, user] = await Promise.all([
-    getDestinations(),
-    searchParams,
-    getCurrentUser(),
-  ]);
+  // Zuerst auf die Suchparameter warten: Alles danach läuft erst bei der Anfrage, nicht beim Build
+  const params = await searchParams;
+  const [destinations, user] = await Promise.all([getDestinations(), getCurrentUser()]);
+  // Gemerkte Reiseziele des Benutzers (Gäste: keine)
   const wishlist = user ? await getWishlist(user.id) : [];
 
```

</p>
</details>

## 12.2 Katalog zwischenspeichern

1. Speichern Sie die Ergebnisse von `getDestinations`, `getDestinationBySlug` und `getDestinationsByIds` für Stunden zwischen. Alle drei bekommen die Markierung `destinations`.
2. Laden Sie den Katalog. Ändern Sie danach in Drizzle Studio den Preis von Lissabon auf 1 € und laden Sie den Katalog neu.
3. Fügen Sie auf der Katalogseite vorübergehend diesen Button ein und klicken Sie ihn an:

   ```tsx
   <form
     action={async () => {
       'use server';
       updateTag('destinations');
     }}
   >
     <button type="submit">Katalog aktualisieren</button>
   </form>
   ```

4. Entfernen Sie den Button wieder und setzen Sie den Preis mit `pnpm db:seed` zurück.

**Akzeptanzkriterien**

- [ ] Nach der Änderung in Drizzle Studio zeigt der Katalog weiterhin den alten Preis.
- [ ] Nach dem Klick auf den Button zeigt er sofort 1 €.
- [ ] `getDestinationById` speichert nichts zwischen. Beim Merken zählt der aktuelle Stand der Datenbank.
- [ ] Der Button ist wieder entfernt.

**Hinweise**

- `'use cache'` ist die erste Anweisung in der Funktion. `cacheLife` und `cacheTag` folgen direkt danach.
- Die Argumente gehören zum Schlüssel. Jeder Slug bekommt also einen eigenen Eintrag.
- Der Zwischenspeicher liegt im Arbeitsspeicher. Nach einem Neustart des Servers ist er leer.
- Nach `pnpm db:seed` zeigt der Katalog noch den alten Stand. Starten Sie dann `pnpm dev` neu.
- `updateTag` funktioniert nur in Server Actions. Für Route Handler gibt es `revalidateTag`.
- Dokumentation: [use cache](https://nextjs.org/docs/app/api-reference/directives/use-cache), [cacheLife](https://nextjs.org/docs/app/api-reference/functions/cacheLife), [updateTag](https://nextjs.org/docs/app/api-reference/functions/updateTag)

<details>
<summary>Show solution</summary>
<p>

**/src/services/destination.service.ts**

```diff
 import { asc, eq, inArray } from 'drizzle-orm';
 import { createSelectSchema } from 'drizzle-zod';
+import { cacheLife, cacheTag } from 'next/cache';
 
 import type { Destination } from '@/schemas/destination.schema';
…
  */
 export async function getDestinations(): Promise<Destination[]> {
+  'use cache';
+  cacheLife('hours');
+  cacheTag('destinations');
 
   const rows = await db.select().from(destinations).orderBy(asc(destinations.id));
…
  */
 export async function getDestinationBySlug(slug: string): Promise<Destination | null> {
+  'use cache';
+  cacheLife('hours');
+  cacheTag('destinations');
+
   const [row] = await db.select().from(destinations).where(eq(destinations.slug, slug));
   return row ? toDestination(row) : null;
…
  */
 export async function getDestinationsByIds(ids: number[]): Promise<Destination[]> {
+  'use cache';
+  cacheLife('hours');
+  cacheTag('destinations');
+
   if (ids.length === 0) return [];
   const rows = await db.select().from(destinations).where(inArray(destinations.id, ids));
```

</p>
</details>

## 12.3 Wishlist gezielt aktualisieren

1. Speichern Sie auch das Ergebnis von `getWishlist` zwischen. Die Markierung enthält die Benutzer-ID, zum Beispiel `wishlist:1`.
2. Ersetzen Sie in allen Wishlist-Actions `revalidatePath` durch `updateTag` mit dieser Markierung.
3. Überlegen Sie: Warum bleibt der zwischengespeicherte Katalog gültig, wenn jemand ein Reiseziel merkt? Und warum zeigt die Katalogkarte trotzdem „✓ In deiner Wishlist“?

**Akzeptanzkriterien**

- [ ] Merken, Anlegen, Bearbeiten und Löschen wirken weiterhin sofort, im Katalog und in der Wishlist.
- [ ] Ändern Sie einen Titel in `wishlist` direkt in Drizzle Studio, erscheint er erst nach der nächsten Änderung über die Oberfläche.
- [ ] In `wishlist.actions.ts` kommt `revalidatePath` nicht mehr vor.
- [ ] `pnpm build` läuft durch.

**Hinweise**

- Persönliche Daten dürfen nur zwischengespeichert werden, wenn der Schlüssel den Benutzer enthält. Hier ist `userId` ein Argument der Funktion.
- In einer Funktion mit `'use cache'` können Sie keine Cookies lesen. Prüfen Sie die Anmeldung deshalb immer außerhalb.
- `updateTag` wirkt sofort: Schon die Antwort auf die Action enthält die neuen Daten.
- Dokumentation: [cacheTag](https://nextjs.org/docs/app/api-reference/functions/cacheTag)

<details>
<summary>Show solution</summary>
<p>

**/src/services/wishlist.service.ts**

```diff
 import { and, asc, eq } from 'drizzle-orm';
 import { createSelectSchema } from 'drizzle-zod';
+import { cacheTag } from 'next/cache';
 
 import type { Destination } from '@/schemas/destination.schema';
…
  */
 export async function getWishlist(userId: number): Promise<Wishlist[]> {
+  'use cache';
+  // Die Benutzer-ID gehört zum Cache-Schlüssel: Jeder bekommt nur seine eigene Wishlist
+  cacheTag(`wishlist:${userId}`);
+
   const rows = await db
     .select()
```

**/src/actions/wishlist.actions.ts**

```diff
 
 /* Imports */
-import { revalidatePath } from 'next/cache';
+import { updateTag } from 'next/cache';
 import { z } from 'zod';
 
…
   }
 
-  // 'layout': Katalog und alle Detailseiten unter /destinations
-  revalidatePath('/destinations', 'layout');
-  revalidatePath('/wishlist');
+  updateTag(`wishlist:${userId}`);
   return {};
 }
…
   }
 
-  revalidatePath('/destinations', 'layout');
-  revalidatePath('/wishlist');
+  updateTag(`wishlist:${userId}`);
   return {};
 }
…
   }
 
-  revalidatePath('/wishlist');
+  updateTag(`wishlist:${userId}`);
   return { success: true };
 }
…
   }
 
-  revalidatePath('/wishlist');
+  updateTag(`wishlist:${userId}`);
   return { success: true };
 }
```

Zur Überlegung: Der Katalog speichert nur die Reiseziele. Ob ein Reiseziel gemerkt ist, kommt aus `getWishlist` und damit aus einem eigenen Eintrag mit eigener Markierung. Nach dem Merken lädt Next.js nur die Wishlist neu und setzt beides zusammen.

</p>
</details>

## Lösung vergleichen

Zeigt alle Änderungen dieser Aufgabe:

```bash
git diff origin/solution-11-formular-fuer-eigene-ziele-mit-validierung-erstellen origin/solution-12-wishlist-nach-aenderungen-aktualisieren
```
