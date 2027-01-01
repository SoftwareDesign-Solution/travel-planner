<script setup lang="ts">
/**
 * SuggestionsLoading – Ladeansicht: fertige Vorschläge und Platzhalter für den Rest.
 *
 * @remarks
 * Jeder Treffer erscheint, sobald er gestreamt ist. Wie viele es am Ende werden, steht
 * vorher nicht fest (bis zu drei je Gruppe), deshalb zählt die Statuszeile nur mit.
 *
 * @workshop nuxt
 * @exercise nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen
 */

import type { PartialSuggestResponse } from '~/utils/suggestions-reducer';

/* Imports */
import { MAX_HITS } from '#shared/schemas/suggestion.schema';

/* Props */
const props = defineProps<{
  /** Antwort, soweit sie schon da ist. */
  partial: PartialSuggestResponse;
}>();

/* Computed Properties */
const items = computed(() => [...props.partial.existing, ...props.partial.suggestions]);
const placeholderCount = computed(() => Math.max(0, MAX_HITS - items.value.length));
</script>

<template>
  <div class="flex flex-col gap-4">
    <p
      role="status"
      class="flex items-center gap-2.5 font-mono text-[13px] text-teal-ink"
    >
      <span
        aria-hidden="true"
        class="size-2 rounded-full bg-teal motion-safe:animate-pulse"
      />
      Suche passende Ziele …{{ items.length > 0 ? ` ${items.length} gefunden` : '' }}
    </p>

    <SuggestionCard
      v-for="item in items"
      :key="getSuggestionKey(item)"
      :item="item"
    />

    <div
      v-for="index in placeholderCount"
      :key="index"
      aria-hidden="true"
      class="flex gap-4 rounded-xl border border-line bg-white p-4 motion-safe:animate-pulse"
    >
      <div class="slot aspect-[4/3] w-24 shrink-0 rounded-lg" />
      <div class="flex flex-1 flex-col gap-2">
        <div class="h-5 w-2/3 rounded bg-shell" />
        <div class="h-3.5 w-1/2 rounded bg-shell" />
        <div class="h-3.5 w-full rounded bg-shell" />
      </div>
    </div>
  </div>
</template>
