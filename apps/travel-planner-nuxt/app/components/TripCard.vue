<script setup lang="ts">
/**
 * TripCard – Karte einer geplanten Reise auf `/trips`.
 *
 * @remarks
 * Querformat: Bild links, rechts Titel, Zeitraum mit Nächten, Notizen, Tags und
 * die Aktionen über den Slot `actions` (z. B. Bearbeiten/Löschen). Oben rechts
 * steht der Status; eine laufende Reise bekommt einen farbigen Rahmen,
 * vergangene Reisen treten optisch zurück.
 *
 * Nuxt: unverändert aus der Vue-App.
 *
 * @workshop nuxt
 * @exercise nuxt/17.3 Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen\Reisen planen und anzeigen
 */

/* Imports */
import { computed } from 'vue';

import type { Trip } from '#shared/schemas/trip.schema';

import { countNights, formatNights, formatTripRange, type TripStatus } from '~/utils/trip-dates';

import TripStatusBadge from './TripStatusBadge.vue';

/* Props */
const props = defineProps<{
  /** Anzuzeigende Reise. */
  trip: Trip;
  /** Status am heutigen Tag. */
  status: TripStatus;
}>();

/* Slots */
const slots = defineSlots<{
  /** Aktionszeile, z. B. Bearbeiten und Löschen. */
  actions?: () => unknown;
}>();

/* Computed Properties */
const frameClass = computed(
  () =>
    ({
      running: 'border-coral ring-1 ring-coral bg-white',
      upcoming: 'border-line bg-white',
      past: 'border-line bg-white/60',
    })[props.status.kind],
);
</script>

<template>
  <article :class="['grid overflow-hidden rounded-xl border sm:grid-cols-[260px_1fr]', frameClass]">
    <div class="slot relative aspect-video sm:aspect-auto">
      <!-- Ohne Bild (eigene Ziele) bleibt das Streifenmuster aus `slot` sichtbar -->
      <img
        v-if="trip.imageUrl"
        :src="trip.imageUrl"
        :alt="`${trip.title}, ${trip.country}`"
        loading="lazy"
        class="absolute inset-0 size-full object-cover"
      >
      <!-- @exercise-begin nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen -->
      <!-- @solution-start -->
      <ImageSource
        :image-url="trip.imageUrl"
        class="absolute bottom-0 left-0 rounded-tr-md bg-ink/75 px-2 py-0.5 text-[10.5px] text-white"
      />
      <!-- @solution-end -->
      <!-- @exercise-end -->
    </div>

    <div class="flex flex-col gap-2 p-6">
      <div class="flex items-start justify-between gap-4">
        <div>
          <h3 class="font-display text-3xl leading-tight">
            {{ trip.title }}<span class="text-ink-mute">, {{ trip.country }}</span>
          </h3>
          <p class="mt-1 font-mono text-[13px] text-ink-soft">
            {{ formatTripRange(trip.startDate, trip.endDate) }} ·
            {{ formatNights(countNights(trip.startDate, trip.endDate)) }}
          </p>
        </div>
        <TripStatusBadge :status="status" />
      </div>

      <p
        v-if="trip.notes"
        class="max-w-[75ch] whitespace-pre-line text-[14px] leading-relaxed text-ink-soft"
      >
        {{ trip.notes }}
      </p>

      <div class="mt-auto flex flex-wrap items-end justify-between gap-3 border-t border-line/60 pt-3">
        <ul
          v-if="trip.tags.length > 0"
          class="flex flex-wrap gap-1.5"
          aria-label="Tags"
        >
          <li
            v-for="tag in trip.tags.slice(0, 3)"
            :key="tag"
            class="tag"
          >
            {{ tag }}
          </li>
        </ul>
        <span v-else />
        <div
          v-if="slots.actions"
          class="w-full sm:ml-auto sm:w-72"
        >
          <slot name="actions" />
        </div>
      </div>
    </div>
  </article>
</template>
