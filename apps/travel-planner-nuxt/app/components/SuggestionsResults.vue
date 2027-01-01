<script setup lang="ts">
/**
 * SuggestionsResults – Ergebnisansicht, gruppiert nach Katalog und neuen Zielen.
 *
 * @remarks
 * Oben steht, was berücksichtigt wurde. Zeitraum und Typen stammen aus dem Moment der
 * Anfrage (`snapshot`) und ändern sich nicht mit, wenn man danach die Wishlist
 * bearbeitet. Gruppen ohne Treffer entfallen.
 *
 * @workshop nuxt
 * @exercise nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen
 */

/* Imports */
import type { SuggestResponse } from '#shared/schemas/suggestion.schema';
import type { RequestSnapshot } from '~/composables/useSuggestions';
import type { SuggestionItem } from '~/utils/suggestion-item';

/* Interfaces / Types */

/** Gruppe mit Überschrift, Anzahl und Herkunft. */
interface ResultGroup {
  title: string;
  info: string;
  items: SuggestionItem[];
}

/* Props */
const props = defineProps<{
  /** Vollständige Antwort. */
  data: SuggestResponse;
  /** Zeitraum und Typen zum Zeitpunkt der Anfrage. */
  snapshot: RequestSnapshot | null;
  /** Erkennt ausgeblendete Vorschläge. */
  isHidden: (item: SuggestionItem) => boolean;
}>();

/* Emits */
const emit = defineEmits<{
  /** „Anpassen“: zurück zum Start, die Eingaben bleiben. */
  adjust: [];
}>();

/* Slots */
defineSlots<{
  /** Aktionszeile je Karte. */
  actions?: (props: { item: SuggestionItem }) => unknown;
}>();

/* Computed Properties */
const visible = computed(() => ({
  existing: props.data.existing.filter((hit) => !props.isHidden(hit)),
  suggestions: props.data.suggestions.filter((suggestion) => !props.isHidden(suggestion)),
}));

const groups = computed<ResultGroup[]>(() => {
  const { existing, suggestions } = visible.value;
  const suggestionCount =
    suggestions.length === 1 ? '1 Vorschlag' : `${suggestions.length} Vorschläge`;
  return [
    { title: 'Aus dem Katalog', info: `${existing.length} Treffer · Datenbank`, items: existing },
    { title: 'Neue Ziele', info: `${suggestionCount} · extern`, items: suggestions },
  ].filter(({ items }) => items.length > 0);
});

/** Hinweis, wenn keine Karte (mehr) da ist. */
const emptyText = computed(() => {
  const { existing, suggestions } = props.data;
  return existing.length > 0 || suggestions.length > 0
    ? {
        title: 'Alle Vorschläge ausgeblendet',
        description: 'Über „Neue Vorschläge“ bekommst du andere Ziele.',
      }
    : {
        title: 'Keine weiteren Ziele gefunden',
        description: 'Passe Datenquelle oder Wunsch an, um andere Vorschläge zu bekommen.',
      };
});
</script>

<template>
  <div class="flex flex-col gap-6">
    <section
      aria-label="Berücksichtigt"
      class="rounded-xl border border-line bg-paper p-4"
    >
      <div class="flex items-center justify-between gap-4">
        <h3 class="label-cap">
          Berücksichtigt
        </h3>
        <button
          type="button"
          class="focus-ring cursor-pointer rounded text-[13px] font-medium text-coral hover:text-coral-deep hover:underline"
          @click="emit('adjust')"
        >
          Anpassen
        </button>
      </div>
      <ul class="mt-2.5 flex flex-wrap items-center gap-1.5">
        <li class="rounded-full bg-ink px-2.5 py-1 font-mono text-[11.5px] text-white">
          Quelle: {{ MODE_LABELS[data.mode] }}
        </li>
        <li
          v-if="snapshot?.period"
          class="rounded-full border border-line bg-white px-2.5 py-1 font-mono text-[11.5px] text-ink-soft"
        >
          {{ formatTravelPeriod(snapshot.period) }} ·
          {{ formatDuration(countPeriodDays(snapshot.period)) }}
        </li>
        <li
          v-for="tag in snapshot?.topTags"
          :key="tag"
          class="tag"
        >
          {{ tag }}
        </li>
      </ul>
    </section>

    <EmptyState
      v-if="groups.length === 0"
      :title="emptyText.title"
      :description="emptyText.description"
    />

    <section
      v-for="{ title, info, items } in groups"
      :key="title"
      :aria-label="title"
      class="flex flex-col gap-3"
    >
      <div class="flex items-baseline justify-between gap-4">
        <h3 class="label-cap">
          {{ title }}
        </h3>
        <p class="font-mono text-[12px] text-ink-mute">
          {{ info }}
        </p>
      </div>
      <SuggestionCard
        v-for="item in items"
        :key="getSuggestionKey(item)"
        :item="item"
      >
        <template #actions>
          <slot
            name="actions"
            :item="item"
          />
        </template>
      </SuggestionCard>
    </section>

    <!-- Ohne neue Ziele gehören die Quellen zu nichts -->
    <SuggestionSources
      v-if="visible.suggestions.length > 0"
      :sources="data.sources"
    />
  </div>
</template>
