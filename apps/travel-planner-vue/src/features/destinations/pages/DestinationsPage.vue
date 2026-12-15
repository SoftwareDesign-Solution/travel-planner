<script setup lang="ts">
/**
 * DestinationsPage – Katalogseite „Reiseziele entdecken“ mit allen Reisezielen.
 *
 * @remarks
 * Zeigt Lade-, Fehler- und Leerzustand. Basics: Laden mit `onMounted` und `ref`,
 * Zustände direkt im Template (auskommentiert). Advanced: `useDestinationsQuery`
 * (Pinia Colada) mit gemeinsamem Cache unter dem Key `['destinations']` und
 * `DestinationList` für die Zustandsanzeige. Das Suchfeld filtert nach Titel, Land
 * und Beschreibung, dazu Saison- und Tag-Filter (`filterDestinations`, Tags
 * UND-verknüpft); ohne Treffer zeigt die Liste einen eigenen Leerzustand. Die
 * Bedienelemente stecken in `DestinationFilters` (gebunden über `v-model`), die
 * Seite hält nur den Filterzustand.
 */

/* Imports */
//import { useQuery } from '@pinia/colada'
//import { onMounted, ref } from 'vue'
import { computed, ref } from 'vue'

//import DestinationCard from '@/components/DestinationCard.vue'
//import EmptyState from '@/components/EmptyState.vue'
//import ErrorState from '@/components/ErrorState.vue'
//import LoadingState from '@/components/LoadingState.vue'
//import { type Destination } from '@/schemas/destination.schema'
//import { getDestinations } from '@/services/destination.service'
// Vor dem Auslagern in DestinationFilters
//import {
//  DEFAULT_DESTINATION_FILTER,
//  type DestinationFilter,
//  SORT_DIRECTION_LABELS,
//  SORT_FIELD_LABELS,
//  SORT_FIELDS,
//  type SortField,
//} from '@/schemas/destination-filter.schema'
//import { SEASONS } from '@/schemas/destination.schema'
import DestinationFilters from '@/components/DestinationFilters.vue'
import {
  DEFAULT_DESTINATION_FILTER,
  type DestinationFilter,
} from '@/schemas/destination-filter.schema'
import { collectTags, filterDestinations } from '@/utils/filter-destinations'

import DestinationList from '../components/DestinationList.vue'
import { useDestinationsQuery } from '../queries/destinations.query'

/* Constants */

/* Interfaces / Types */

/* Props */

/* Models */

/* Emits */

/* Slots */

/* Composables */
//const {
//    state: destinations,
//    error,
//    isPending,
//    refetch: loadDestinations,
//} = useQuery({
//    key: ['destinations'],
//    query: getDestinations,
//});

const { 
    data: destinations, 
    error, 
    isPending, 
    refetch: loadDestinations
} = useDestinationsQuery();

/* State */
// Kopie, damit Eingaben die Standardwerte nicht verändern
const filter = ref<DestinationFilter>({ ...DEFAULT_DESTINATION_FILTER })

//const destinations = ref<Destination[]>([])
//const error = ref<string | null>(null)
//const isLoading = ref<boolean>(true)

/* Computed Properties */
/**
 * Reiseziele nach Suche, Saison und Tags gefiltert und sortiert. Vor dem ersten
 * Laden `undefined`, damit die Liste den Ladezustand zeigt.
 */
const visibleDestinations = computed(() =>
  destinations.value ? filterDestinations(destinations.value, filter.value) : undefined,
)

/**
 * Es gibt Reiseziele, aber keine passt zu den Filtern – unterscheidet den
 * Leerzustand „keine Treffer“ von „keine Daten“.
 */
const hasNoMatches = computed(
  () => (destinations.value?.length ?? 0) > 0 && visibleDestinations.value?.length === 0,
)

/**
 * Alle Tags der geladenen Reiseziele, alphabetisch und ohne Doppelte – für die
 * Tag-Chips. Aus allen Zielen statt nur den gefilterten, damit gewählte Tags nicht
 * verschwinden; vor dem ersten Laden leer.
 */
const availableTags = computed(() =>
  destinations.value ? collectTags(destinations.value) : [],
)

// Vor dem Auslagern: jetzt in DestinationFilters
//const hasActiveFilter = computed(
//  () =>
//    filter.value.search !== DEFAULT_DESTINATION_FILTER.search ||
//    filter.value.season !== DEFAULT_DESTINATION_FILTER.season ||
//    filter.value.sortField !== DEFAULT_DESTINATION_FILTER.sortField ||
//    filter.value.sortDirection !== DEFAULT_DESTINATION_FILTER.sortDirection ||
//    filter.value.tags.length > 0,
//);

/* Functions */

// Vor dem Auslagern: jetzt in DestinationFilters
///** Ist der Tag ausgewählt? */
//function isSelected(tag: string): boolean {
//  return filter.value.tags.includes(tag)
//}
//
///** Tag an- bzw. abwählen (UND-Verknüpfung in `filterDestinations`). */
//function toggleTag(tag: string) {
//  filter.value.tags = isSelected(tag)
//    ? filter.value.tags.filter((selected) => selected !== tag)
//    : [...filter.value.tags, tag]
//}
//
///** Sortierrichtung zwischen auf- und absteigend umschalten. */
//function toggleSortDirection() {
//  filter.value.sortDirection = filter.value.sortDirection === 'asc' ? 'desc' : 'asc'
//}

//const loadDestinations = async () => {
//    
//    isLoading.value = true
//    error.value = null
//
//    getDestinations()
//        .then((data) => {
//            destinations.value = data
//        })
//        .catch((err) => {
//            error.value = err.message || 'Fehler beim Laden der Reiseziele'
//        })
//        .finally(() => {
//            isLoading.value = false
//        })
//    
//    /*
//    try {
//        destinations.value = await getDestinations();
//    } catch (err) {
//        error.value = err instanceof Error ? err.message : 'Fehler beim Laden der Reiseziele';
//    } finally {
//        isLoading.value = false;
//    }
//    */
//
//}

/* Watchers */

/* Lifecycle Hooks */
//onMounted(() => {
//    void loadDestinations()
//})

/* Expose */
</script>

<template>
  <section class="page-container py-10">
    <!-- Vor dem Auslagern in DestinationFilters
    <header class="mb-8 flex flex-wrap items-end justify-between gap-6">
      <div>
        <h1 class="font-display text-4xl">
          Reiseziele entdecken
        </h1>
        <p class="mt-2 text-[15px] text-ink-soft">
          Stöbern geht ohne Konto. Zum Speichern in der eigenen Wishlist meldest du dich an.
        </p>
      </div>

      <div class="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
        <label
          for="destination-season"
          class="sr-only"
        >
          Saison
        </label>
        <select
          id="destination-season"
          v-model="filter.season"
          class="field cursor-pointer sm:w-48"
        >
          <option :value="null">
            Alle Saisons
          </option>
          <option
            v-for="season in SEASONS"
            :key="season"
            :value="season"
          >
            {{ season }}
          </option>
        </select>

        <label
          for="destination-sort"
          class="sr-only"
        >
          Sortieren nach
        </label>

        <select
          id="destination-sort"
          v-model="filter.sortField"
          class="field cursor-pointer sm:w-44"
        >
          <option
            v-for="field in SORT_FIELDS"
            :key="field"
            :value="field"
          >
            Sortieren: {{ SORT_FIELD_LABELS[field] }}
          </option>
        </select>

        <button
          type="button"
          :aria-label="`Sortierrichtung: ${SORT_DIRECTION_LABELS[filter.sortDirection]}, umschalten`"
          :title="SORT_DIRECTION_LABELS[filter.sortDirection]"
          class="btn-ghost cursor-pointer px-3.5"
          @click="toggleSortDirection"
        >
          <span aria-hidden="true">{{ filter.sortDirection === 'asc' ? '↑' : '↓' }}</span>
        </button>

        <label
          for="destination-search"
          class="sr-only"
        >Ziel suchen</label>
        <input
          id="destination-search"
          v-model="filter.search"
          type="search"
          placeholder="Ziel suchen"
          class="field"
        >
      </div>
    </header>

    <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
      <ul
        v-if="availableTags.length > 0"
        class="mb-6 flex flex-wrap gap-2"
        aria-label="Nach Tags filtern"
      >
        <li
          v-for="tag in availableTags"
          :key="tag"
        >
          <button
            type="button"
            :aria-pressed="isSelected(tag)"
            :class="isSelected(tag) ? 'chip border-teal bg-teal-soft text-teal-ink' : 'chip'"
            @click="toggleTag(tag)"
          >
            {{ tag }}
          </button>
        </li>
      </ul>

      <button
        v-if="hasActiveFilter"
        type="button"
        class="focus-ring shrink-0 cursor-pointer rounded py-1.5 text-[13px] font-medium text-teal-ink underline underline-offset-4 hover:text-teal-dark"
        @click="filter = { ...DEFAULT_DESTINATION_FILTER }"
      >
        Filter zurücksetzen
      </button>
    </div>
    -->

    <!-- Vor der Angleichung ans Mockup: Überschrift über den Slot `heading`
    <DestinationFilters
      v-model="filter"
      :available-tags="availableTags"
    >
      <template #heading>
        <h1 class="font-display text-4xl">
          Reiseziele entdecken
        </h1>
        <p class="mt-2 text-[15px] text-ink-soft">
          Stöbern geht ohne Konto. Zum Speichern in der eigenen Wishlist meldest du dich an.
        </p>
      </template>
    </DestinationFilters>
    -->
    <header class="mb-8">
      <h1 class="font-display text-4xl">
        Reiseziele entdecken
      </h1>
      <p class="mt-2 text-[15px] text-ink-soft">
        Stöbern geht ohne Konto. Zum Speichern in der eigenen Wishlist meldest du dich an.
      </p>
    </header>

    <DestinationFilters
      v-model="filter"
      :available-tags="availableTags"
    />

    <!-- Basics: Zustände direkt in der Seite
    <LoadingState
      v-if="isPending"
      message="Reiseziele werden geladen …"
    />

    <ErrorState
      v-else-if="error"
      title="Reiseziele konnten nicht geladen werden"
      :message="error.message"
      @retry="loadDestinations"
    />

    <EmptyState
      v-else-if="destinations?.length === 0"
      title="Keine Reiseziele gefunden"
      description="Es sind aktuell keine Reiseziele verfügbar. Bitte versuche es später erneut."
    />

    <ul
      v-else
      class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
    >
      <li
        v-for="destination in destinations"
        :key="destination.id"
        class="grid"
      >
        <DestinationCard :destination="destination" />
      </li>
    </ul>
    -->

    <DestinationList
      :destinations="visibleDestinations"
      :get-link="(destination) => `/destinations/${destination.slug}`"
      :is-loading="isPending"
      :error="error?.message ?? null"
      :empty-title="hasNoMatches ? 'Keine passenden Reiseziele' : 'Keine Reiseziele gefunden'"
      :empty-description="
        hasNoMatches
          ? 'Passe die Suche oder die Filter an, um mehr Ziele zu sehen.'
          : 'Es sind aktuell keine Reiseziele verfügbar. Bitte versuche es später erneut.'
      "
      @retry="loadDestinations()"
    />
  </section>
</template>