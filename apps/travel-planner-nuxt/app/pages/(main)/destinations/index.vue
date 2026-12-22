<script setup lang="ts">
/**
 * Katalog-Übersicht `/destinations` – alle Reiseziele.
 *
 * @remarks
 * `useFetch('/api/destinations')` lädt den Katalog von der eigenen Server-Route.
 * Beim ersten Aufruf rendert Nuxt die Seite auf dem Server: Die Daten kommen
 * dabei direkt aus der Route und reisen im HTML mit zum Browser, der sie beim
 * Hydrieren übernimmt, statt sie erneut zu laden. Bei einem Seitenwechsel im
 * Browser lädt `useFetch` per HTTP; dann ist `status` kurz `'pending'`.
 *
 * Lade-, Fehler- und Leerzustand entscheidet die Seite selbst; „Erneut
 * versuchen“ ruft `refresh()` auf (Vue: `onMounted` und `ref` bzw.
 * `useDestinationsQuery`, Next.js: `loading.tsx` und `error.tsx`).
 *
 * Filter, Suche und Sortierung stehen in der Adresse
 * (`/destinations?season=Sommer&sort=price`): Der Filter ist ein beschreibbares
 * `computed` – lesen aus `route.query`, schreiben per `router.replace`. So
 * bindet die unveränderte `DestinationFilters` aus Vue ihn mit `v-model`.
 * Gefiltert wird im Browser bzw. beim Server-Rendern mit denselben Funktionen
 * wie in den anderen Apps; die Server-Route liefert immer den ganzen Katalog,
 * deshalb löst eine Filteränderung keine neue Anfrage aus (Next.js: Filtern auf
 * dem Server über `searchParams`).
 */

/* Imports */
import type { DestinationFilter } from '#shared/schemas/destination-filter.schema';

/* Composables */
useHead({ title: 'Ziele entdecken' });
const route = useRoute();
const router = useRouter();

const { data: destinations, status, refresh } = await useFetch('/api/destinations', {
  // Ohne Daten (z. B. nach einem Fehler) eine leere Liste statt `undefined`
  default: () => [],
});

/* Computed Properties */

/** Filter aus der Adresse; Änderungen landen dort statt in einem eigenen `ref`. */
const filter = computed<DestinationFilter>({
  get: () => parseFilterParams(route.query),
  set: (value) => {
    // replace statt push: nicht jeder Tastendruck im Suchfeld als eigener Verlaufseintrag
    void router.replace({ query: Object.fromEntries(toFilterParams(value)) });
  },
});

const visibleDestinations = computed(() => filterDestinations(destinations.value, filter.value));
// Tags aus allen Reisezielen, damit gewählte Tags beim Filtern nicht verschwinden
const availableTags = computed(() => collectTags(destinations.value));

/* Functions */

/** Alle Filter zurücksetzen: Adresse ohne Suchparameter. */
function resetFilter() {
  void router.replace({ query: {} });
}
</script>

<template>
  <section class="page-container py-10">
    <!-- Vor dem Laden: Platzhalter
    <h1>Destinations</h1>
    -->
    <h1 class="mb-8 font-display text-4xl">
      Ziele entdecken
    </h1>

    <LoadingState
      v-if="status === 'pending'"
      message="Reiseziele werden geladen …"
    />

    <ErrorState
      v-else-if="status === 'error'"
      title="Reiseziele konnten nicht geladen werden"
      message="Bitte versuche es in einem Moment noch einmal."
      @retry="refresh()"
    />

    <!-- Leerer Katalog: mit pnpm next:db:seed bzw. pnpm nuxt:db:seed befüllen -->
    <EmptyState
      v-else-if="destinations.length === 0"
      title="Noch keine Reiseziele"
      description="Sobald Reiseziele im Katalog stehen, erscheinen sie hier."
    />

    <template v-else>
      <DestinationFilters
        v-model="filter"
        :available-tags="availableTags"
      />

      <EmptyState
        v-if="visibleDestinations.length === 0"
        title="Keine passenden Reiseziele"
        description="Ändere die Suche oder setze die Filter zurück."
      >
        <template #action>
          <button
            type="button"
            class="btn-primary cursor-pointer"
            @click="resetFilter"
          >
            Filter zurücksetzen
          </button>
        </template>
      </EmptyState>

      <!-- Vor den Filtern: alle Reiseziele (destinations statt visibleDestinations) -->
      <ul
        v-else
        class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
      >
        <li
          v-for="(destination, index) in visibleDestinations"
          :key="destination.id"
          class="grid"
        >
          <DestinationCard
            :destination="destination"
            :to="`/destinations/${destination.slug}`"
            :eager="index < 3"
          />
        </li>
      </ul>
    </template>
  </section>
</template>
