<script setup lang="ts">
/**
 * PlanTripDialog – Modal „Reise planen“ für ein Ziel aus der Wishlist.
 *
 * @remarks
 * Wird von der Wishlist-Karte geöffnet; ist `entry` gesetzt, ist der Dialog
 * offen. Oben steht das Ziel, darunter {@link TripForm}. Speichert mit `$fetch`
 * an `POST /api/trips`, danach lädt `refreshNuxtData('trips')` die Reisen neu
 * (die Karte zeigt „Geplant: …“) und der Dialog schließt.
 *
 * Vue-App zum Vergleich: Pinia-Colada-Mutation `usePlanTripMutation`.
 *
 * @workshop nuxt
 * @exercise nuxt/17.3 Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen\Reisen planen und anzeigen
 */

/* Imports */
import type { TripFormInput } from '#shared/schemas/trip.schema';
import type { Wishlist } from '#shared/schemas/wishlist.schema';

/* Props */
defineProps<{
  /** Ziel aus der Wishlist; `null` = Dialog geschlossen. */
  entry: Wishlist | null;
}>();

/* Emits */
const emit = defineEmits<{
  /** Dialog schließen. */
  close: [];
}>();

/* Composables */
const today = useToday();

/* State */

/** Fehlermeldung vom Server. */
const formError = ref<string | null>(null);

/* Methods */

/** Speichert die Reise; bei Erfolg schließen, sonst bleibt der Dialog offen. */
async function handleSubmit(values: TripFormInput) {
  formError.value = null;
  try {
    await $fetch('/api/trips', { method: 'POST', body: values });
    await refreshNuxtData('trips');
    emit('close');
  } catch (error) {
    formError.value = toServerErrorMessage(error);
  }
}

/** Schließen und einen alten Fehler verwerfen. */
function handleClose() {
  formError.value = null;
  emit('close');
}
</script>

<template>
  <Modal
    :open="entry !== null"
    title="Reise planen"
    @close="handleClose"
  >
    <div
      v-if="entry"
      class="flex flex-col gap-6"
    >
      <TripDestinationPreview :destination="entry" />
      <TripForm
        :key="entry.id"
        :default-values="{ wishlistId: entry.id, startDate: '', endDate: '', notes: '' }"
        :today="today"
        :duration="entry.duration"
        :duration-max="entry.durationMax"
        :form-error="formError"
        @submit="handleSubmit"
      />
    </div>
  </Modal>
</template>
