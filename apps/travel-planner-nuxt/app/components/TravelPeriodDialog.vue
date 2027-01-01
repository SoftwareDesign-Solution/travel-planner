<script setup lang="ts">
/**
 * TravelPeriodDialog – Modal „Reisezeitraum festlegen“ mit Kalender.
 *
 * @remarks
 * Speichert mit `PUT /api/travel-period` bzw. entfernt mit `DELETE`; danach lädt
 * `refreshNuxtData('travel-period')` den Zeitraum neu und der Dialog schließt.
 *
 * Die Auswahl beginnt bei jedem Öffnen mit dem gespeicherten Zeitraum. Hat er schon
 * begonnen, startet der Kalender leer – ein Start in der Vergangenheit ließe sich
 * nicht mehr speichern.
 *
 * @workshop nuxt
 * @exercise nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen
 */

/* Imports */
import type { TravelPeriod, TravelPeriodSelection } from '#shared/schemas/travel-period.schema';

/* Props */
const props = defineProps<{
  /** Dialog geöffnet. */
  open: boolean;
  /** Gespeicherter Zeitraum oder `null`. */
  period: TravelPeriod | null;
  /** Heutiger Tag als `JJJJ-MM-TT`, vom Server vorgegeben. */
  today: string;
}>();

/* Emits */
const emit = defineEmits<{
  /** Dialog schließen. */
  close: [];
}>();

/* State */
const selection = ref<TravelPeriodSelection>({});
const isSaving = ref(false);
/** Fehlermeldung vom Server. */
const formError = ref<string | null>(null);

/* Computed Properties */

/** Vollständige Auswahl; `null`, solange das Ende fehlt. */
const selectedPeriod = computed<TravelPeriod | null>(() => {
  const { startDate, endDate } = selection.value;
  return startDate && endDate ? { startDate, endDate } : null;
});

const statusText = computed(() => {
  if (selectedPeriod.value) {
    const days = formatDuration(countPeriodDays(selectedPeriod.value));
    return `${formatTravelPeriod(selectedPeriod.value)} · ${days}`;
  }
  return selection.value.startDate
    ? 'Wähle jetzt das Ende.'
    : 'Wähle den ersten und den letzten Tag.';
});

/* Methods */

/** Speichert den Zeitraum oder entfernt ihn (`null`). */
async function save(period: TravelPeriod | null) {
  formError.value = null;
  isSaving.value = true;
  try {
    if (period) await $fetch('/api/travel-period', { method: 'PUT', body: period });
    else await $fetch('/api/travel-period', { method: 'DELETE' });
    await refreshNuxtData('travel-period');
    emit('close');
  } catch (error) {
    formError.value = toServerErrorMessage(error);
  } finally {
    isSaving.value = false;
  }
}

/* Watchers */
watch(
  () => props.open,
  (isOpen) => {
    if (!isOpen) return;
    selection.value = props.period && props.period.startDate >= props.today ? { ...props.period } : {};
    formError.value = null;
  },
);
</script>

<template>
  <Modal
    :open="open"
    title="Reisezeitraum festlegen"
    @close="emit('close')"
  >
    <div class="mx-auto flex max-w-md flex-col gap-5">
      <FormError :message="formError" />
      <TravelPeriodCalendar
        v-model="selection"
        :today="today"
      />

      <p
        role="status"
        class="text-center font-mono text-[13px] text-ink-soft"
      >
        {{ statusText }}
      </p>

      <div class="flex flex-wrap items-center gap-2 border-t border-line pt-5">
        <button
          v-if="period"
          type="button"
          :disabled="isSaving"
          class="focus-ring mr-auto cursor-pointer rounded text-[13px] font-medium text-error-deep hover:underline disabled:opacity-60"
          @click="save(null)"
        >
          Zeitraum entfernen
        </button>
        <!-- Zusammen umbrechen, damit beide auf dem Handy nebeneinander bleiben -->
        <div class="ml-auto flex gap-2">
          <button
            type="button"
            class="btn-ghost cursor-pointer"
            @click="emit('close')"
          >
            Abbrechen
          </button>
          <button
            type="button"
            :disabled="!selectedPeriod || isSaving"
            class="btn-primary cursor-pointer disabled:cursor-default disabled:opacity-60"
            @click="save(selectedPeriod)"
          >
            {{ isSaving ? 'Wird gespeichert …' : 'Übernehmen' }}
          </button>
        </div>
      </div>
    </div>
  </Modal>
</template>
