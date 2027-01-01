- [2. Reisezielübersicht und Detailseiten erstellen](#2-reisezielübersicht-und-detailseiten-erstellen)
  - [2.1 Reiseziele anzeigen](#21-reiseziele-anzeigen)
  - [2.2 Filter mit der Adresse verknüpfen](#22-filter-mit-der-adresse-verknüpfen)
  - [2.3 Detailseite anlegen](#23-detailseite-anlegen)

Bearbeitungszeit: 45 Minuten

The solution branch for the whole lab is `solution-2-reisezieluebersicht-und-detailseiten-erstellen`

# 2. Reisezielübersicht und Detailseiten erstellen

In dieser Aufgabe zeigen Sie die Reiseziele als Karten an, verknüpfen die Filter mit der Adresse und legen für jedes Ziel eine Detailseite an.

**Ausgangslage**

- Die Seite `/destinations` enthält nur die Überschrift.
- Zwölf Reiseziele stehen in `server/db/seed/destinations.json`. Eine Datenbank gibt es noch nicht.
- Vorhanden sind die Komponenten `DestinationCard`, `DestinationFilters`, `EmptyState` und `MonthlyRatingChart`, die Funktionen in `app/utils` und das Schema `destinationSchema` in `shared/schemas`.
- Im Lab-Ordner liegt `destination-detail.html` mit dem fertigen HTML der Detailseite.

## 2.1 Reiseziele anzeigen

1. Importieren Sie die JSON-Datei in der Katalogseite und prüfen Sie die Daten mit `destinationSchema.array().parse(…)`.
2. Geben Sie für jedes Reiseziel eine `DestinationCard` in einer Liste aus. Die Karte führt zu `/destinations/<slug>`.
3. Laden Sie die Bilder der ersten drei Karten sofort (`eager`), die übrigen erst beim Scrollen.

**Akzeptanzkriterien**

- [ ] `/destinations` zeigt zwölf Karten.
- [ ] Im Quelltext der Seite (Rechtsklick, „Seitenquelltext anzeigen“) steht „Lissabon“.

**Hinweise**

- `~~/` zeigt auf den Hauptordner des Projekts, `~/` auf den Ordner `app`, `#shared` auf den Ordner `shared`.
- Die Daten kommen nur vorläufig aus der Datei. In Aufgabe 7 lädt die Seite sie über eine API.
- Dokumentation: [Ordner shared](https://nuxt.com/docs/4.x/directory-structure/shared)

<details>
<summary>Show solution</summary>
<p>

**/app/pages/(main)/destinations/index.vue**

```diff
 <script setup lang="ts">
+/* Imports */
+
+import { destinationSchema } from '#shared/schemas/destination.schema';
+import data from '~~/server/db/seed/destinations.json';
+
+/* Data */
+// Vorläufig aus der JSON-Datei, geprüft mit dem Schema
+const destinations = ref(destinationSchema.array().parse(data));
+
+/* Computed Properties */
+const visibleDestinations = computed(() => destinations.value);
 </script>

 <template>
…
     <h1 class="mb-8 font-display text-4xl">
       Ziele entdecken
     </h1>
+
+      <ul
+        v-if="visibleDestinations.length > 0"
+        class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
+      >
+        <li
+          v-for="(destination, index) in visibleDestinations"
+          :key="destination.id"
+          class="grid"
+        >
+          <DestinationCard
+            :destination="destination"
+            :to="`/destinations/${destination.slug}`"
+            :eager="index < 3"
+          />
+        </li>
+      </ul>
   </section>
 </template>
```

</p>
</details>

## 2.2 Filter mit der Adresse verknüpfen

Die Filter sollen in der Adresse stehen. So lässt sich eine Auswahl neu laden, verschicken und als Lesezeichen speichern.

1. Binden Sie `DestinationFilters` über der Liste ein. Die Tags zur Auswahl liefert `collectTags`.
2. Erstellen Sie ein beschreibbares `computed` mit dem Namen `filter`:
   - `get` liest den Filter mit `parseFilterParams` aus `route.query`.
   - `set` schreibt ihn mit `toFilterParams` in die Adresse.
3. Zeigen Sie nur die Ziele an, die `filterDestinations` liefert.
4. Passt nichts, erscheint `EmptyState` mit dem Button „Filter zurücksetzen“.

**Akzeptanzkriterien**

- [ ] `/destinations?tags=Strand&season=Sommer` zeigt drei Reiseziele.
- [ ] Nach der Suche nach „kyoto“ steht `search=kyoto` in der Adresse. Nach dem Neuladen ist das Ergebnis dasselbe.
- [ ] `/destinations?season=Quatsch` zeigt alle zwölf Ziele.
- [ ] Die Zurück-Taste des Browsers springt nicht durch jeden einzelnen Buchstaben der Suche.

**Hinweise**

- Verwenden Sie `router.replace` statt `router.push`. Sonst entsteht bei jedem Tastendruck ein Eintrag im Verlauf.
- Sammeln Sie die Tags aus **allen** Zielen, nicht aus den gefilterten. Sonst verschwinden gewählte Tags.
- Dokumentation: [useRoute](https://nuxt.com/docs/4.x/api/composables/use-route), [Beschreibbare Computeds](https://vuejs.org/guide/essentials/computed.html#writable-computed)

<details>
<summary>Show solution</summary>
<p>

**/app/pages/(main)/destinations/index.vue**

```diff
 <script setup lang="ts">
 /* Imports */
+import type { DestinationFilter } from '#shared/schemas/destination-filter.schema';

 import { destinationSchema } from '#shared/schemas/destination.schema';
 import data from '~~/server/db/seed/destinations.json';
+
+const route = useRoute();
+const router = useRouter();

 /* Data */
 // Vorläufig aus der JSON-Datei, geprüft mit dem Schema
 const destinations = ref(destinationSchema.array().parse(data));

 /* Computed Properties */
-const visibleDestinations = computed(() => destinations.value);
+
+/** Filter aus der Adresse; Änderungen landen dort statt in einem eigenen `ref`. */
+const filter = computed<DestinationFilter>({
+  get: () => parseFilterParams(route.query),
+  set: (value) => {
+    // replace statt push: nicht jeder Tastendruck im Suchfeld als eigener Verlaufseintrag
+    void router.replace({ query: Object.fromEntries(toFilterParams(value)) });
+  },
+});
+
+const visibleDestinations = computed(() => filterDestinations(destinations.value, filter.value));
+// Tags aus allen Reisezielen, damit gewählte Tags beim Filtern nicht verschwinden
+const availableTags = computed(() => collectTags(destinations.value));
+
+/* Functions */
+
+/** Alle Filter zurücksetzen: Adresse ohne Suchparameter. */
+function resetFilter() {
+  void router.replace({ query: {} });
+}
 </script>

 <template>
…
     <h1 class="mb-8 font-display text-4xl">
       Ziele entdecken
     </h1>
+
+      <DestinationFilters
+        v-model="filter"
+        :available-tags="availableTags"
+      />
+
+      <EmptyState
+        v-if="visibleDestinations.length === 0"
+        title="Keine passenden Reiseziele"
+        description="Ändere die Suche oder setze die Filter zurück."
+      >
+        <template #action>
+          <button
+            type="button"
+            class="btn-primary cursor-pointer"
+            @click="resetFilter"
+          >
+            Filter zurücksetzen
+          </button>
+        </template>
+      </EmptyState>

       <ul
         v-if="visibleDestinations.length > 0"
```

</p>
</details>

## 2.3 Detailseite anlegen

1. Erstellen Sie die Seite `app/pages/(main)/destinations/[slug].vue` und suchen Sie das Reiseziel zum `slug` aus der Adresse.
2. Übernehmen Sie das HTML aus `destination-detail.html` und ersetzen Sie die festen Texte durch die Daten des Reiseziels.
3. Formatieren Sie Preis, Dauer und Koordinaten mit den Funktionen aus `app/utils`.
4. Ergänzen Sie über dem Artikel einen Link zurück zum Katalog.

**Akzeptanzkriterien**

- [ ] Ein Klick auf die Karte von Kyoto öffnet `/destinations/kyoto-jp`.
- [ ] Die Seite zeigt Tags, Eckdaten, das Diagramm zur besten Reisezeit, drei Höhepunkte und die Kosten.
- [ ] `/destinations/lissabon-pt` und `/destinations/bali-id` zeigen verschiedene Inhalte.

**Hinweise**

- `route.params.slug` steht erst fest, wenn die Seite geladen wird. Lesen Sie den Wert in einem `computed`.
- Eine unbekannte Adresse zeigt vorerst nur den Link zum Katalog. Die passende Meldung folgt in Aufgabe 8.
- `formatPrice(betrag, { from: true })` stellt „ab“ voran.
- Dokumentation: [Dynamische Routen](https://nuxt.com/docs/4.x/directory-structure/app/pages#dynamic-routes)

<details>
<summary>Show solution</summary>
<p>

**/app/pages/(main)/destinations/[slug].vue**

```vue
<script setup lang="ts">
/* Imports */
import { destinationSchema } from '#shared/schemas/destination.schema';
import data from '~~/server/db/seed/destinations.json';

/* Composables */
const route = useRoute();
const slug = computed(() => String(route.params.slug));

/* Data */
// Vorläufig aus der JSON-Datei, geprüft mit dem Schema
const destinations = destinationSchema.array().parse(data);
const destination = computed(() => destinations.find((entry) => entry.slug === slug.value));

/* Computed Properties */
const details = computed(() => destination.value?.details);

/** Einträge der Faktenleiste unter der Beschreibung. */
const facts = computed(() =>
  destination.value
    ? [
        { label: 'Beste Saison', value: destination.value.season },
        {
          label: 'Dauer',
          value: formatDuration(destination.value.duration, destination.value.durationMax),
        },
        { label: 'Flugzeit', value: details.value?.flightTime },
        { label: 'Sprache', value: details.value?.language },
      ]
    : [],
);
</script>

<template>
  <section class="page-container py-10">
    <NuxtLink
      to="/destinations"
      class="focus-ring mb-6 inline-block rounded text-[13px] font-medium text-teal-ink hover:underline"
    >
      ← Alle Reiseziele
    </NuxtLink>

    <article v-if="destination && details">
      <div class="slot relative aspect-[21/9] overflow-hidden rounded-xl border border-line">
        <img
          :src="destination.imageUrl"
          :alt="`${destination.title}, ${destination.country}`"
          class="absolute inset-0 size-full object-cover"
        >
      </div>

      <div class="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
        <div class="min-w-0">
          <ul
            class="flex flex-wrap items-center gap-1.5"
            aria-label="Saison und Tags"
          >
            <li
              class="rounded-full bg-ink px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.06em] text-white"
            >
              {{ destination.season }}
            </li>
            <li
              v-for="tag in destination.tags"
              :key="tag"
              class="tag"
            >
              {{ tag }}
            </li>
          </ul>

          <h1 class="mt-3 font-display text-5xl leading-tight">
            {{ destination.title }}, {{ destination.country }}
          </h1>
          <p class="mt-3 max-w-[62ch] text-[16px] leading-relaxed text-ink-soft">
            {{ destination.description }}
          </p>

          <dl
            class="mt-6 grid grid-cols-2 overflow-hidden rounded-xl border border-line bg-white sm:grid-cols-4"
          >
            <div
              v-for="fact in facts"
              :key="fact.label"
              class="border-line px-4 py-3.5 not-last:border-r"
            >
              <dt class="label-cap">
                {{ fact.label }}
              </dt>
              <dd class="mt-1 font-display text-xl">
                {{ fact.value }}
              </dd>
            </div>
          </dl>

            <h2 class="mt-10 font-display text-3xl">
              Beste Reisezeit
            </h2>
            <div class="mt-4">
              <MonthlyRatingChart :ratings="details.monthlyRatings" />
            </div>

          <h2 class="mt-10 font-display text-3xl">
            Höhepunkte
          </h2>
          <ul class="mt-4 grid gap-4 sm:grid-cols-3">
            <li
              v-for="highlight in details.highlights"
              :key="highlight.title"
              class="overflow-hidden rounded-xl border border-line bg-white"
            >
              <div class="slot relative aspect-[4/3]">
                <img
                  :src="highlight.imageUrl"
                  :alt="highlight.title"
                  loading="lazy"
                  class="absolute inset-0 size-full object-cover"
                >
              </div>
              <div class="p-4">
                <h3 class="text-[15px] font-semibold">
                  {{ highlight.title }}
                </h3>
                <p class="mt-1 text-[13.5px] text-ink-soft">
                  {{ highlight.description }}
                </p>
              </div>
            </li>
          </ul>
        </div>

        <aside class="flex h-fit flex-col gap-4">
          <section class="rounded-xl border border-line bg-white p-6">
            <h2 class="label-cap">
              Richtwert pro Person
            </h2>
            <p class="mt-1 font-display text-4xl">
              {{ formatPrice(destination.price, { from: true }) }}
            </p>
            <p class="mt-1 text-[13.5px] text-ink-soft">
              {{ details.priceDescription }}
            </p>

            <dl class="mt-5 space-y-2.5 border-t border-line/60 pt-5 text-[13.5px]">
              <div
                v-for="cost in details.costs"
                :key="cost.label"
                class="flex justify-between gap-4"
              >
                <dt class="text-ink-soft">
                  {{ cost.label }}
                </dt>
                <dd class="font-mono">
                  {{ cost.value }}
                </dd>
              </div>
            </dl>
          </section>

          <section class="overflow-hidden rounded-xl border border-line bg-white">
            <h2 class="sr-only">
              Lage
            </h2>
            <div class="slot aspect-[16/10] font-mono text-[12px] text-ink-soft">
              Karte – Lage {{ destination.title }}
            </div>
            <p class="px-4 py-3 font-mono text-[13px]">
              {{ formatCoordinates(details.coordinates) }}
            </p>
          </section>
        </aside>
      </div>
    </article>
  </section>
</template>
```

</p>
</details>

## Lösung vergleichen

Zeigt alle Änderungen dieser Aufgabe:

```bash
git diff origin/solution-1-grundgeruest-des-travel-planners-erstellen origin/solution-2-reisezieluebersicht-und-detailseiten-erstellen
```
