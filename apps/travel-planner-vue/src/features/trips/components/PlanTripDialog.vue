<script setup lang="ts">
/**
 * PlanTripDialog – Modal „Reise planen“ für ein Ziel aus der Wishlist.
 *
 * @remarks
 * Wird von der Wishlist-Karte geöffnet; ist `entry` gesetzt, ist der Dialog
 * offen. Oben steht das Ziel, darunter {@link TripForm}. Nach dem Speichern
 * schließt der Dialog, die Karte zeigt dann „Geplant: …“. Gespeichert wird über
 * die Pinia-Colada-Mutation `usePlanTripMutation`; der Service prüft vorher,
 * dass der Eintrag dem Benutzer gehört.
 */

/* Imports */
import { computed } from 'vue';

import type { TripFormValues } from '@/schemas/trip.schema';
import type { Wishlist } from '@/schemas/wishlist.schema';

import Modal from '@/components/Modal.vue';
import { toIsoDate } from '@/utils/iso-date';

import { usePlanTripMutation } from '../mutations/trips.mutations';
import TripDestinationPreview from './TripDestinationPreview.vue';
import TripForm from './TripForm.vue';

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
const planMutation = usePlanTripMutation();

/* Computed Properties */
/** Fehlermeldung vom Server aus der Mutation. */
const formError = computed(() => planMutation.error.value?.message ?? null);

/* Methods */

/** Speichert die Reise; bei Erfolg schließen, sonst bleibt der Dialog offen. */
async function handleSubmit(values: TripFormValues) {
  try {
    await planMutation.mutateAsync(values);
    emit('close');
  } catch {
    // Fehler zeigt das Formular über `formError`
  }
}

/** Schließen und einen alten Fehler verwerfen. */
function handleClose() {
  planMutation.reset();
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
        :today="toIsoDate(new Date())"
        :duration="entry.duration"
        :duration-max="entry.durationMax"
        :form-error="formError"
        @submit="handleSubmit"
      />
    </div>
  </Modal>
</template>
