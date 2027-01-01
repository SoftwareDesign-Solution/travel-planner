<script setup lang="ts">
/**
 * WishlistSummary – Leiste über der Wishlist mit Reisezeitraum und Anzahl der Ziele.
 *
 * @remarks
 * „Zeitraum festlegen“ bzw. „Ändern“ öffnet {@link TravelPeriodDialog}. Der Zeitraum
 * gilt für die KI-Vorschläge und ist unabhängig von den geplanten Reisen.
 * Ist er vorbei, sagt die Leiste das dazu, statt ihn stillschweigend auszublenden.
 *
 * @workshop nuxt
 * @exercise nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen
 */

/* Imports */
import type { TravelPeriod } from '#shared/schemas/travel-period.schema';

/* Props */
const props = defineProps<{
  /** Reisezeitraum oder `null`, wenn keiner festgelegt ist. */
  period: TravelPeriod | null;
  /** Anzahl aller Einträge, unabhängig von den Filtern. */
  entryCount: number;
  /** Heutiger Tag als `JJJJ-MM-TT`, vom Server vorgegeben. */
  today: string;
}>();

/* State */

/** Dialog mit dem Kalender geöffnet. */
const isDialogOpen = ref(false);

/* Computed Properties */
const isOver = computed(() => props.period !== null && props.period.endDate < props.today);
</script>

<template>
  <section
    aria-label="Übersicht"
    class="mb-6 flex flex-wrap gap-x-12 gap-y-5 rounded-xl border border-line bg-white px-6 py-5"
  >
    <div>
      <h2 class="label-cap">
        Reisezeitraum
      </h2>
      <div class="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <p
          v-if="period"
          :class="{ 'text-ink-mute': isOver }"
        >
          <span class="font-display text-2xl">{{ formatTravelPeriodWithMonths(period) }}</span>
          <span class="text-[13.5px] text-ink-mute">
            · {{ isOver ? 'vorbei' : formatDuration(countPeriodDays(period)) }}
          </span>
        </p>
        <p
          v-else
          class="font-display text-2xl text-ink-mute"
        >
          Noch offen
        </p>
        <button
          type="button"
          :aria-label="period ? 'Reisezeitraum ändern' : undefined"
          class="focus-ring cursor-pointer rounded text-[13px] font-medium text-coral hover:text-coral-deep hover:underline"
          @click="isDialogOpen = true"
        >
          {{ period ? 'Ändern' : 'Zeitraum festlegen' }}
        </button>
      </div>
    </div>

    <div>
      <h2 class="label-cap">
        Ziele
      </h2>
      <p class="mt-1 font-display text-2xl">
        {{ entryCount }} gespeichert
      </p>
    </div>

    <TravelPeriodDialog
      :open="isDialogOpen"
      :period="period"
      :today="today"
      @close="isDialogOpen = false"
    />
  </section>
</template>
