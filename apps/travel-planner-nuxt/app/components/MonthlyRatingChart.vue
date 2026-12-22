<script setup lang="ts">
/**
 * MonthlyRatingChart – Balkendiagramm „Beste Reisezeit“ mit einer Bewertung je Monat.
 *
 * @remarks
 * Zwölf Balken (Januar bis Dezember), Höhe und Farbe nach Bewertung 1 bis 5.
 * Für Screenreader steht jede Bewertung als Text im Balken („April: 5 von 5“),
 * die sichtbare Grafik ist dafür ausgeblendet.
 */

/* Constants */

/** Monatsnamen für Screenreader und Initialen für die Achse. */
const MONTHS = [
  'Januar',
  'Februar',
  'März',
  'April',
  'Mai',
  'Juni',
  'Juli',
  'August',
  'September',
  'Oktober',
  'November',
  'Dezember',
] as const;

/** Farbe je Bewertung (Index = Bewertung 1–5). */
const RATING_COLORS = ['', 'bg-line', 'bg-line', 'bg-teal-line', 'bg-teal', 'bg-teal-dark'];

/* Props */
const props = defineProps<{
  /** Zwölf Bewertungen von 1 (ungünstig) bis 5 (ideal), Januar bis Dezember. */
  ratings: number[];
}>();

/* Functions */

/** Bewertung eines Monats; fehlt sie, gilt 1. */
function ratingOf(index: number): number {
  return props.ratings[index] ?? 1;
}
</script>

<template>
  <ol
    class="grid h-28 grid-cols-12 items-end gap-1.5"
    aria-label="Bewertung der Reisezeit je Monat"
  >
    <li
      v-for="(month, index) in MONTHS"
      :key="month"
      class="flex h-full flex-col justify-end gap-1.5"
    >
      <!-- Mindesthöhe, damit auch Bewertung 1 als Balken erkennbar bleibt -->
      <span
        aria-hidden="true"
        class="block rounded-sm"
        :class="RATING_COLORS[ratingOf(index)] ?? 'bg-line'"
        :style="{ height: `${Math.max(ratingOf(index), 1) * 16}%` }"
      />
      <span
        aria-hidden="true"
        class="text-center font-mono text-[11px] text-ink-mute"
      >
        {{ month.charAt(0) }}
      </span>
      <span class="sr-only">{{ month }}: {{ ratingOf(index) }} von 5</span>
    </li>
  </ol>
</template>
