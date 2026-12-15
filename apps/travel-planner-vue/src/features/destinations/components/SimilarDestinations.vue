<script setup lang="ts">
/**
 * SimilarDestinations – kleine Karten „Ähnliche Ziele“ auf der Detailseite.
 *
 * @remarks
 * Bekommt die Reiseziele bereits aufgelöst (aus `similarDestinationIds`), damit
 * die Komponente nichts laden muss. Jede Karte verlinkt per `RouterLink` auf die
 * Detailseite; ohne Einträge rendert sie nichts.
 */

/* Imports */
import type { Destination } from '@/schemas/destination.schema';

import { formatDuration } from '@/utils/format-duration';
import { formatPrice } from '@/utils/format-price';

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
      <RouterLink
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
      </RouterLink>
    </li>
  </ul>
</template>
