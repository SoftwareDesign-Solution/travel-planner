<script setup lang="ts">
/**
 * SimilarDestinations – kleine Karten „Ähnliche Ziele“ auf der Detailseite.
 *
 * @remarks
 * Bekommt die Reiseziele bereits aufgelöst (aus `similarDestinationIds`), damit
 * die Komponente nichts laden muss. Jede Karte verlinkt per `NuxtLink` auf die
 * Detailseite; ohne Einträge rendert sie nichts.
 *
 * Nuxt: Kopie aus travel-planner-vue; `formatDuration` und `formatPrice`
 * kommen automatisch aus `app/utils/`.
 *
 * @workshop nuxt
 * @exercise nuxt/07.2 Reiseziele über die REST-API laden\Detailseite laden
 */

/* Imports */
import type { Destination } from '#shared/schemas/destination.schema';

/* Props */
defineProps<{
  /** Anzuzeigende Reiseziele. */
  destinations: Destination[];
}>();
</script>

<template>
  <ul
    v-if="destinations.length > 0"
    class="grid gap-4 sm:grid-cols-3"
  >
    <li
      v-for="destination in destinations"
      :key="destination.id"
    >
      <NuxtLink
        :to="`/destinations/${destination.slug}`"
        class="focus-ring flex items-center gap-3.5 rounded-xl border border-line bg-white p-3 hover:shadow-md"
      >
        <img
          :src="destination.imageUrl"
          alt=""
          loading="lazy"
          class="slot size-16 shrink-0 rounded-lg object-cover"
        >
        <span>
          <span class="block font-display text-xl leading-tight">{{ destination.title }}</span>
          <span class="block font-mono text-[12px] text-ink-soft">
            {{ formatDuration(destination.duration, destination.durationMax) }} ·
            {{ formatPrice(destination.price, { from: true }) }}
          </span>
        </span>
      </NuxtLink>
    </li>
  </ul>
</template>
