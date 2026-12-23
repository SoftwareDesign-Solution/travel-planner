<script setup lang="ts">
/**
 * DestinationCard – Karte eines Reiseziels für Katalog und Wishlist.
 *
 * @remarks
 * Eine Komponente für beide Listen: Der Katalog übergibt den „Zur Wishlist“-Button,
 * die Wishlist „Bearbeiten“/„Löschen“ über den Slot `actions`. Preis und Dauer
 * werden über `formatPrice` und `formatDuration` formatiert. `to` macht den Titel
 * zum Link, z. B. auf die Detailseite; ohne `to` bleibt er Text (eigene
 * Wishlist-Einträge).
 */

/* Imports */
import { computed } from 'vue';

import type { CardDestination } from '@/schemas/destination.schema';

import { formatDuration } from '@/utils/format-duration';
import { formatPrice } from '@/utils/format-price';

/* Constants */

/* Interfaces / Types */

/* Props */
const props = withDefaults(
  defineProps<{
    /** Anzuzeigendes Reiseziel bzw. Wishlist-Eintrag. */
    destination: CardDestination;
    /** Saison zusätzlich in der Meta-Zeile zeigen (Wishlist). */
    showSeasonInMeta?: boolean;
    /** Maximale Anzahl angezeigter Tags. */
    maxTags?: number;
    /** Ziel des Titel-Links, z. B. die Detailseite; ohne Angabe ist der Titel Text. */
    to?: string;
  }>(),
  {
    showSeasonInMeta: false,
    maxTags: 3,
    // Ohne Link: Titel als Text (vue/require-default-prop)
    to: undefined,
  },
);

/* Models */

/* Emits */

/* Slots */
defineSlots<{
  /** Aktionszeile unter dem Karteninhalt (max. zwei Buttons). */
  actions?: () => unknown;
}>();

/* Composables */

/* State */

/* Computed Properties */
const formattedPrice = computed(() => formatPrice(props.destination.price, { from: true }));
const formattedDuration = computed(() =>
  formatDuration(props.destination.duration, props.destination.durationMax),
);
const visibleTags = computed(() => props.destination.tags.slice(0, props.maxTags));

/* Functions */

/* Watchers */

/* Lifecycle Hooks */

/* Expose */
</script>

<template>
  <article
    class="flex flex-col overflow-hidden rounded-xl border border-line bg-white transition-shadow hover:shadow-lg"
  >
    <div class="relative">
      <img
        :src="destination.imageUrl"
        :alt="`${destination.title}, ${destination.country}`"
        loading="lazy"
        class="slot aspect-video w-full object-cover"
      >
      <span
        class="absolute right-3 top-3 rounded-full bg-ink px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.06em] text-white"
      >
        {{ destination.season }}
      </span>
    </div>

    <div class="flex flex-1 flex-col gap-2 p-4.5">
      <h3 class="font-display text-xl leading-tight">
        <!-- Vor dem Routing: normales <a> (lädt beim Klick die ganze Seite neu)
        <a
          v-if="to"
          :href="to"
          class="focus-ring rounded hover:underline hover:decoration-line hover:underline-offset-4"
        >
          {{ destination.title }}<span class="text-ink-mute">, {{ destination.country }}</span>
        </a>
        -->
        <RouterLink
          v-if="to"
          :to="to"
          class="focus-ring rounded hover:underline hover:decoration-line hover:underline-offset-4"
        >
          {{ destination.title }}<span class="text-ink-mute">, {{ destination.country }}</span>
        </RouterLink>
        <template v-else>
          {{ destination.title }}<span class="text-ink-mute">, {{ destination.country }}</span>
        </template>
      </h3>

      <p class="line-clamp-2 text-[13.5px] leading-relaxed text-ink-soft">
        {{ destination.description }}
      </p>

      <ul
        v-if="visibleTags.length > 0"
        class="flex flex-wrap gap-1.5"
        aria-label="Tags"
      >
        <li
          v-for="tag in visibleTags"
          :key="tag"
          class="tag"
        >
          {{ tag }}
        </li>
      </ul>

      <p
        class="mt-auto flex gap-4 border-t border-line/60 pt-2.5 font-mono text-[12.5px] text-ink-soft"
      >
        <span>{{ formattedPrice }}</span>
        <span>{{ formattedDuration }}</span>
        <span v-if="showSeasonInMeta">{{ destination.season }}</span>
      </p>

      <slot name="actions" />
    </div>
  </article>
</template>
