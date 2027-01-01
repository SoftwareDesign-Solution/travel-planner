<script setup lang="ts">
/**
 * SuggestionSources – „Quellen der KI“ unter den neuen Zielen.
 *
 * @remarks
 * Erscheint nur, wenn der Provider Quellen liefert (Websuche). Sie gelten für die
 * ganze Recherche: Welche Angabe woher stammt, meldet das Modell nicht zuverlässig.
 *
 * @workshop nuxt
 * @exercise nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen
 */

/* Imports */
import type { SuggestSource } from '#shared/schemas/suggestion.schema';

/* Props */
defineProps<{
  /** Gefundene Webseiten, vom Schema auf http(s) geprüft. */
  sources: SuggestSource[];
}>();
</script>

<template>
  <section
    v-if="sources.length > 0"
    aria-label="Quellen der KI"
    class="rounded-xl border border-line bg-paper p-4"
  >
    <h3 class="label-cap">
      Quellen der KI
    </h3>
    <ul class="mt-2 flex flex-col gap-1">
      <li
        v-for="{ title, url } in sources"
        :key="url"
        class="truncate"
      >
        <a
          :href="url"
          target="_blank"
          rel="noopener noreferrer"
          class="focus-ring rounded text-[13.5px] text-coral underline underline-offset-2 hover:text-coral-deep"
        >
          {{ title }}<span class="sr-only"> (öffnet in neuem Tab)</span>
        </a>
      </li>
    </ul>
    <p class="mt-2 text-[12.5px] text-ink-mute">
      Gelten für die gesamte Recherche, nicht für einzelne Angaben.
    </p>
  </section>
</template>
