<script setup lang="ts">
/**
 * TripCalendarButton – lädt eine Reise als Kalender-Datei (`.ics`) herunter.
 *
 * @remarks
 * Das Modul `trip-calendar` meldet die Komponente mit `addComponent` an. Sieht
 * aus wie ein Button, ist aber ein Link: Er führt zu einer Adresse, und der
 * Browser schickt das Sitzungs-Cookie von selbst mit. `<a>` statt `<NuxtLink>`,
 * weil das Ziel eine Server-Route ist und keine Seite. Den Dateinamen gibt der
 * Server vor (`Content-Disposition`).
 *
 * @workshop nuxt
 * @exercise nuxt/19.2 Kalender-Export als Modul und UI-Komponenten als Layer bereitstellen\Kalender-Datei ausliefern
 */

/* Imports */
import type { Trip } from '#shared/schemas/trip.schema';

/* Props */
const props = defineProps<{
  /** Reise, die im Kalender landen soll. */
  trip: Pick<Trip, 'id' | 'title'>;
}>();

/* Composables */
const href = useTripCalendarLink(() => props.trip);
</script>

<template>
  <a
    :href="href"
    download
    :aria-label="`In den Kalender: Reise nach ${trip.title}`"
    class="btn-ghost block text-center"
  >
    In den Kalender
  </a>
</template>
