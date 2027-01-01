<script setup lang="ts">
/**
 * TripPlannedHint – Hinweis „Geplant: April 2027“ auf der Wishlist-Karte.
 *
 * @remarks
 * Zeigt den Monat der nächsten Reise zu diesem Ziel (läuft gerade oder beginnt
 * als nächste) und verlinkt auf `/trips`. Sind alle Reisen vorbei, erscheint
 * kein Hinweis. „Reise planen“ bleibt trotzdem aktiv – dasselbe Ziel kann
 * mehrmals bereist werden.
 *
 * Nuxt: aus der Vue-App, `NuxtLink` statt `RouterLink`.
 *
 * @workshop nuxt
 * @exercise nuxt/17.3 Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen\Reisen planen und anzeigen
 */

/* Imports */
import { formatTripMonth } from '~/utils/trip-dates';

/* Props */
defineProps<{
  /** Startdatum der nächsten Reise als `JJJJ-MM-TT`. */
  startDate: string;
}>();
</script>

<template>
  <p
    class="flex items-center justify-between gap-3 rounded-lg border border-teal-line bg-teal-soft px-3.5 py-2.5 text-[13px] text-teal-ink"
  >
    <span class="flex items-center gap-2 font-mono">
      <span
        aria-hidden="true"
        class="size-1.5 rounded-full bg-teal"
      />
      Geplant: {{ formatTripMonth(startDate) }}
    </span>
    <NuxtLink
      to="/trips"
      class="focus-ring rounded font-medium hover:underline"
    >
      Zur Reise <span aria-hidden="true">→</span>
    </NuxtLink>
  </p>
</template>
