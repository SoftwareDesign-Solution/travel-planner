<script setup lang="ts">
/**
 * DestinationFilters – Filterleiste mit Saison, Sortierung, Suche und Tag-Chips.
 *
 * @remarks
 * Kontrollierte Komponente für Katalog und Wishlist: Den Filterzustand hält die
 * Seite und bindet ihn über `v-model` (React: `filter`/`onFilterChange`). Jede
 * Änderung meldet einen neuen Filter, das übergebene Objekt wird nie direkt
 * verändert. Layout wie im Mockup: eine Karte mit sichtbaren Beschriftungen
 * (Suche, Saison, Sortierung, Sortierrichtung), darunter die Tags („Typen“) –
 * gewählte Tags gefüllt mit „×“. Die Überschrift steht wieder in der Seite
 * (früher: Slot `heading`, auskommentiert).
 */

/* Imports */
import { computed, useId, type WritableComputedRef } from 'vue';

import {
  DEFAULT_DESTINATION_FILTER,
  type DestinationFilter,
  SORT_DIRECTION_LABELS,
  SORT_FIELD_LABELS,
  SORT_FIELDS,
} from '#shared/schemas/destination-filter.schema';
import { SEASONS } from '#shared/schemas/destination.schema';

/* Props */
defineProps<{
  /** Auswählbare Tags, z. B. über `collectTags`. */
  availableTags: string[];
}>();

/* Models */
/** Aktueller Filterzustand; die Seite bindet ihn mit `v-model="filter"`. */
const filter = defineModel<DestinationFilter>({ required: true });

/* Slots */
// Vor der Angleichung ans Mockup: Überschrift über den Slot `heading`
// const slots = defineSlots<{
//   /** Überschrift und Einleitung der Seite, links neben den Bedienelementen. */
//   heading?: () => unknown;
// }>();

/* Composables */
// Eindeutige IDs, damit die Komponente mehrfach auf einer Seite stehen kann
const id = useId();

/* Computed Properties */
// Einzelne Felder als beschreibbare Computeds für `v-model` (siehe `fieldModel`)
const season = fieldModel('season');
const sortField = fieldModel('sortField');
const search = fieldModel('search');

/** Weicht der Filter vom Ausgangszustand ab, wird „Filter zurücksetzen“ angeboten. */
const hasActiveFilter = computed(
  () =>
    filter.value.search.trim() !== '' ||
    filter.value.season !== DEFAULT_DESTINATION_FILTER.season ||
    filter.value.tags.length > 0 ||
    filter.value.sortField !== DEFAULT_DESTINATION_FILTER.sortField ||
    filter.value.sortDirection !== DEFAULT_DESTINATION_FILTER.sortDirection,
);

/* Functions */

/** Meldet einen neuen Filter mit den geänderten Feldern (nie das Objekt selbst ändern). */
function update(changes: Partial<DestinationFilter>) {
  filter.value = { ...filter.value, ...changes };
}

/**
 * Zwei-Wege-Bindung für ein einzelnes Feld, damit die Eingaben `v-model` nutzen
 * können – Lesen aus dem Filter, Schreiben über `update`.
 */
function fieldModel<K extends keyof DestinationFilter>(
  key: K,
): WritableComputedRef<DestinationFilter[K]> {
  return computed({
    get: () => filter.value[key],
    set: (value) => update({ [key]: value } as Partial<DestinationFilter>),
  });
}

/** Ist der Tag ausgewählt? */
function isSelected(tag: string): boolean {
  return filter.value.tags.includes(tag);
}

/** Tag an- bzw. abwählen (UND-Verknüpfung in `filterDestinations`). */
function toggleTag(tag: string) {
  update({
    tags: isSelected(tag)
      ? filter.value.tags.filter((selected) => selected !== tag)
      : [...filter.value.tags, tag],
  });
}

/** Sortierrichtung zwischen auf- und absteigend umschalten. */
function toggleSortDirection() {
  update({ sortDirection: filter.value.sortDirection === 'asc' ? 'desc' : 'asc' });
}

/** Alle Filter auf den Ausgangszustand (eigene Kopie, auch für die Tags). */
function reset() {
  filter.value = { ...DEFAULT_DESTINATION_FILTER, tags: [] };
}
</script>

<template>
  <section
    aria-label="Filter"
    class="mb-6 rounded-xl border border-line bg-white p-6"
  >
    <!-- Vor der Angleichung ans Mockup: Bedienelemente im Seitenkopf neben dem Slot `heading`
  <header class="mb-8 flex flex-wrap items-end justify-between gap-6">
    <div v-if="slots.heading">
      <slot name="heading" />
    </div>

    <div class="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
      <label :for="`${id}-season`" class="sr-only">Saison</label>
      <select :id="`${id}-season`" v-model="season" class="field cursor-pointer sm:w-48">
        <option :value="null">Alle Saisons</option>
        <option v-for="option in SEASONS" :key="option" :value="option">
          {{ option }}
        </option>
      </select>

      <label :for="`${id}-sort`" class="sr-only">Sortieren nach</label>
      <select :id="`${id}-sort`" v-model="sortField" class="field cursor-pointer sm:w-44">
        <option v-for="field in SORT_FIELDS" :key="field" :value="field">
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

      <label :for="`${id}-search`" class="sr-only">Ziel suchen</label>
      <input
        :id="`${id}-search`"
        v-model="search"
        type="search"
        placeholder="Ziel suchen"
        class="field sm:w-64"
      />
    </div>
  </header>

  <div v-if="availableTags.length > 0" class="mb-6 flex flex-wrap items-start justify-between gap-4">
    <ul class="flex flex-wrap gap-2" aria-label="Nach Tags filtern">
      <li v-for="tag in availableTags" :key="tag">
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
      @click="reset"
    >
      Filter zurücksetzen
    </button>
  </div>
    -->

    <div class="grid gap-4 sm:grid-cols-[2fr_1fr_1fr_auto] sm:items-end">
      <div>
        <label
          :for="`${id}-search`"
          class="label-cap mb-2 block"
        >Suche</label>
        <input
          :id="`${id}-search`"
          v-model="search"
          type="search"
          placeholder="Name, Land oder Beschreibung"
          class="field h-12"
        >
      </div>

      <div>
        <label
          :for="`${id}-season`"
          class="label-cap mb-2 block"
        >Saison</label>
        <!-- v-model mit :value="null": „Alle Saisons“ setzt direkt null, ohne Umwandlung -->
        <select
          :id="`${id}-season`"
          v-model="season"
          class="field h-12 cursor-pointer"
        >
          <option :value="null">
            Alle Saisons
          </option>
          <option
            v-for="option in SEASONS"
            :key="option"
            :value="option"
          >
            {{ option }}
          </option>
        </select>
      </div>

      <div>
        <label
          :for="`${id}-sort`"
          class="label-cap mb-2 block"
        >Sortierung</label>
        <select
          :id="`${id}-sort`"
          v-model="sortField"
          class="field h-12 cursor-pointer"
        >
          <option
            v-for="field in SORT_FIELDS"
            :key="field"
            :value="field"
          >
            {{ SORT_FIELD_LABELS[field] }}
          </option>
        </select>
      </div>

      <button
        type="button"
        :aria-label="`Sortierrichtung: ${SORT_DIRECTION_LABELS[filter.sortDirection]}, umschalten`"
        :title="SORT_DIRECTION_LABELS[filter.sortDirection]"
        class="btn-ghost h-12 cursor-pointer px-4 text-[15px]"
        @click="toggleSortDirection"
      >
        <span aria-hidden="true">{{ filter.sortDirection === 'asc' ? '↑' : '↓' }}</span>
      </button>
    </div>

    <div
      v-if="availableTags.length > 0 || hasActiveFilter"
      class="mt-5 flex items-start gap-4"
    >
      <template v-if="availableTags.length > 0">
        <span
          aria-hidden="true"
          class="label-cap shrink-0 pt-2.5"
        >Typen</span>
        <ul
          class="flex flex-1 flex-wrap gap-2"
          aria-label="Nach Tags filtern"
        >
          <li
            v-for="tag in availableTags"
            :key="tag"
          >
            <button
              type="button"
              :aria-pressed="isSelected(tag)"
              :class="
                isSelected(tag)
                  ? 'chip border-coral bg-coral text-white hover:border-coral-deep hover:bg-coral-deep hover:text-white'
                  : 'chip'
              "
              @click="toggleTag(tag)"
            >
              {{ tag }}
              <!-- „×“ nur als Hinweis „abwählbar“; der Name bleibt der Tag -->
              <span
                v-if="isSelected(tag)"
                aria-hidden="true"
                class="ml-1.5"
              >×</span>
            </button>
          </li>
        </ul>
      </template>

      <button
        v-if="hasActiveFilter"
        type="button"
        class="focus-ring ml-auto shrink-0 cursor-pointer rounded py-1.5 text-[13px] font-medium text-teal-ink underline underline-offset-4 hover:text-teal-dark"
        @click="reset"
      >
        Filter zurücksetzen
      </button>
    </div>
  </section>
</template>
