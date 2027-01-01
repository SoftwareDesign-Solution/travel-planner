<script setup lang="ts">
/**
 * SuggestDevRules – Tab „Berechnung“ der Entwickleransicht beim Provider `rules`.
 *
 * @remarks
 * Formel, Schwellen und Punkte je Ziel; die ausgewählten Ziele sind hervorgehoben.
 *
 * @workshop nuxt
 * @exercise nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen
 */

/* Imports */
import type { SuggestDebug } from '#shared/schemas/suggestion.schema';

/* Constants */
const integerFormat = new Intl.NumberFormat('de-DE');
/** Punkte mit mindestens einer Nachkommastelle, damit die Spalten vergleichbar sind. */
const pointsFormat = new Intl.NumberFormat('de-DE', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 2,
});

/** Spalten mit Zahlen, rechtsbündig. */
const NUMBER_COLUMNS = ['Reisezeit', 'Tags', 'ähnlich', 'Summe'];

/* Props */
defineProps<{
  /** Rechenweg der letzten Anfrage. */
  debug: Extract<SuggestDebug, { kind: 'rules' }>;
}>();
</script>

<template>
  <div class="flex flex-col gap-4">
    <div>
      <h4 class="text-paper/60">
        Formel
      </h4>
      <p class="mt-1 leading-relaxed">
        {{ debug.formula }}
      </p>
      <p class="mt-1">
        <span class="text-paper/60">Einstufung</span>
        ≥ {{ integerFormat.format(debug.thresholds.veryGood) }} passt sehr gut ·
        ≥ {{ integerFormat.format(debug.thresholds.good) }} passt gut · sonst mit Abstrichen
      </p>
    </div>

    <!-- tabindex: schmaler als die Tabelle, per Tastatur seitlich scrollbar -->
    <div
      tabindex="0"
      role="region"
      aria-label="Punkte je Ziel"
      class="overflow-x-auto"
    >
      <table class="w-full text-left text-[11px]">
        <thead class="text-paper/60">
          <tr>
            <th
              scope="col"
              class="py-1.5 pr-3 font-normal"
            >
              Ziel
            </th>
            <th
              v-for="column in NUMBER_COLUMNS"
              :key="column"
              scope="col"
              class="px-1.5 text-right font-normal"
            >
              {{ column }}
            </th>
            <th
              scope="col"
              class="pl-1.5 font-normal"
            >
              Ergebnis
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="row in debug.rows"
            :key="row.destinationId"
            :class="['border-t border-paper/15', row.picked ? 'bg-teal/35' : 'text-paper/75']"
          >
            <th
              scope="row"
              class="py-1.5 pr-3 pl-1 font-normal"
            >
              {{ row.title }}
            </th>
            <td class="px-1.5 text-right">
              {{ pointsFormat.format(row.season) }}
            </td>
            <td class="px-1.5 text-right">
              {{ pointsFormat.format(row.tags) }}
            </td>
            <td class="px-1.5 text-right">
              {{ row.similarTo ? `+1 ${row.similarTo}` : '–' }}
            </td>
            <td class="px-1.5 text-right font-semibold">
              {{ pointsFormat.format(row.total) }}
            </td>
            <td class="pr-1 pl-1.5 whitespace-nowrap">
              {{ row.note }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="leading-relaxed text-paper/75">
      <p>Ausgeschlossen: {{ debug.excluded.join(', ') || 'keine' }}</p>
      <p>Gleichstand → höhere Reisezeit, dann kleinere id</p>
      <p>Dauer länger als der Zeitraum → Warnung</p>
    </div>
  </div>
</template>
