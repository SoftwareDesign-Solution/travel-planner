- [7. Reiseziele über die REST-API laden](#7-reiseziele-über-die-rest-api-laden)
  - [7.1 Katalog laden](#71-katalog-laden)
  - [7.2 Detailseite laden](#72-detailseite-laden)

Bearbeitungszeit: 20 Minuten

The solution branch for the whole lab is `solution-7-reiseziele-ueber-die-rest-api-laden`

# 7. Reiseziele über die REST-API laden

In dieser Aufgabe laden Katalog und Detailseite ihre Daten über die API aus Aufgabe 6. Der Server rendert weiterhin die fertige Seite.

**Ausgangslage**

- Die drei Endpunkte unter `/api/destinations` funktionieren.
- Beide Seiten importieren noch die JSON-Datei.
- Kopieren Sie den Inhalt von `files` aus dem Lab-Ordner in Ihr Projekt. Neu ist die Komponente `SimilarDestinations`.

## 7.1 Katalog laden

1. Ersetzen Sie in der Katalogseite den Import der JSON-Datei durch `useFetch`.
2. Sorgen Sie dafür, dass die Liste auch ohne Antwort ein leeres Array ist.

**Akzeptanzkriterien**

- [ ] Der Katalog zeigt zwölf Karten, auch im Seitenquelltext.
- [ ] Laden Sie `/destinations` neu, erscheint im Netzwerk-Tab **keine** Anfrage an `/api/destinations`.
- [ ] Wechseln Sie über den Link von einer Detailseite zum Katalog, erscheint die Anfrage.

**Hinweise**

- Beim ersten Aufruf lädt der Server die Daten und überträgt sie mit der Seite. Der Browser fragt deshalb nicht noch einmal nach.
- Mit `$fetch` direkt im Setup würden Server **und** Browser laden. `$fetch` verwenden Sie erst für Klicks, ab Aufgabe 11.
- Die Option `default` legt den Wert fest, solange es keine Daten gibt.
- Dokumentation: [Daten laden](https://nuxt.com/docs/4.x/getting-started/data-fetching), [useFetch](https://nuxt.com/docs/4.x/api/composables/use-fetch)

<details>
<summary>Show solution</summary>
<p>

**/app/pages/(main)/destinations/index.vue**

```diff
 <script setup lang="ts">
 /* Imports */
 import type { DestinationFilter } from '#shared/schemas/destination-filter.schema';
-
-import { destinationSchema } from '#shared/schemas/destination.schema';
-import data from '~~/server/db/seed/destinations.json';

 /* Composables */
 useHead({ title: 'Ziele entdecken' });
…
 const router = useRouter();

 /* Data */
-// Vorläufig aus der JSON-Datei, geprüft mit dem Schema
-const destinations = ref(destinationSchema.array().parse(data));
+const {
+  data: destinations,
+} = await useFetch('/api/destinations', {
+  // Ohne Daten (z. B. nach einem Fehler) eine leere Liste statt `undefined`
+  default: () => [],
+});

 /* Computed Properties */

```

</p>
</details>

## 7.2 Detailseite laden

1. Laden Sie das Reiseziel auf der Detailseite mit `useFetch`. Ändert sich der `slug`, lädt die Seite neu.
2. Laden Sie die ähnlichen Ziele getrennt. Die Seite soll nicht darauf warten.
3. Zeigen Sie die ähnlichen Ziele unter den Höhepunkten mit `SimilarDestinations` an.

**Akzeptanzkriterien**

- [ ] `/destinations/lissabon-pt` zeigt den Abschnitt „Ähnliche Ziele“.
- [ ] Ein Klick auf ein ähnliches Ziel wechselt den Inhalt der Seite.
- [ ] `destinations.json` kommt im Ordner `app` nicht mehr vor.

**Hinweise**

- Übergeben Sie die Adresse als Funktion. Dann lädt `useFetch` neu, sobald sich ein Wert darin ändert.
- Mit `lazy: true` blockiert die Abfrage den Seitenwechsel nicht.
- Dokumentation: [useLazyFetch](https://nuxt.com/docs/4.x/api/composables/use-lazy-fetch)

<details>
<summary>Show solution</summary>
<p>

**/app/pages/(main)/destinations/[slug].vue**

```diff
 <script setup lang="ts">
 /* Imports */
-import { destinationSchema } from '#shared/schemas/destination.schema';
-import data from '~~/server/db/seed/destinations.json';

 /* Composables */
 const route = useRoute();
 const slug = computed(() => String(route.params.slug));

 /* Data */
-// Vorläufig aus der JSON-Datei, geprüft mit dem Schema
-const destinations = destinationSchema.array().parse(data);
-const destination = computed(() => destinations.find((entry) => entry.slug === slug.value));
+const {
+  data: destination,
+} = await useFetch(() => `/api/destinations/${slug.value}`);
+
+// lazy: Die Seite wartet nicht auf die ähnlichen Ziele, der Abschnitt erscheint später
+const { data: similarDestinations } = useFetch(
+  () => `/api/destinations/${slug.value}/similar`,
+  { lazy: true, default: () => [] },
+);

 /* Computed Properties */
 const details = computed(() => destination.value?.details);
…
               </div>
             </li>
           </ul>
+
+          <template v-if="similarDestinations.length > 0">
+            <h2 class="mt-10 font-display text-3xl">
+              Ähnliche Ziele
+            </h2>
+            <div class="mt-4">
+              <SimilarDestinations :destinations="similarDestinations" />
+            </div>
+          </template>
         </div>

         <aside class="flex h-fit flex-col gap-4">
```

</p>
</details>

## Lösung vergleichen

Zeigt alle Änderungen dieser Aufgabe:

```bash
git diff origin/solution-6-rest-api-fuer-reiseziele-erstellen origin/solution-7-reiseziele-ueber-die-rest-api-laden
```
