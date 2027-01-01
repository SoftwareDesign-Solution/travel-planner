<script setup lang="ts">
/**
 * TripDestinationPreview – Ziel der Reise oben im Modal „Reise planen“.
 *
 * @remarks
 * Kleines Bild, Titel mit Land, Preis und empfohlene Dauer. Nimmt einen
 * Wishlist-Eintrag (neue Reise) oder eine Reise (Bearbeiten) – beide haben
 * dieselben Kartendaten.
 *
 * @workshop nuxt
 * @exercise nuxt/17.3 Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen\Reisen planen und anzeigen
 */

/* Imports */
import type { Trip } from '#shared/schemas/trip.schema';


/* Props */
defineProps<{
  /** Kartendaten des Ziels. */
  destination: Pick<Trip, 'title' | 'country' | 'imageUrl' | 'price' | 'duration' | 'durationMax'>;
}>();
</script>

<template>
  <div class="flex items-center gap-4 rounded-xl border border-line bg-paper p-3">
    <img
      v-if="destination.imageUrl"
      :src="destination.imageUrl"
      alt=""
      class="slot aspect-[4/3] w-20 shrink-0 rounded-lg object-cover"
    >
    <!-- Ohne Bild (eigene Ziele) nur das Streifenmuster aus `slot` -->
    <div
      v-else
      class="slot aspect-[4/3] w-20 shrink-0 rounded-lg"
    />
    <div class="min-w-0">
      <p class="font-display text-2xl leading-tight">
        {{ destination.title }}<span class="text-ink-mute">, {{ destination.country }}</span>
      </p>
      <p class="mt-1 font-mono text-[12.5px] text-ink-soft">
        {{ formatPrice(destination.price, { from: true }) }} ·
        {{ formatDuration(destination.duration, destination.durationMax) }}
      </p>
      <!-- @exercise-begin nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen -->
      <!-- @solution-start -->
      <ImageSource
        :image-url="destination.imageUrl"
        class="mt-0.5 text-[11px] text-ink-mute"
      />
      <!-- @solution-end -->
      <!-- @exercise-end -->
    </div>
  </div>
</template>
