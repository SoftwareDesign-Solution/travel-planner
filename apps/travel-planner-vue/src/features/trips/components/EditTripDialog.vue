<script setup lang="ts">
/**
 * EditTripDialog – Modal „Reise bearbeiten“.
 *
 * @remarks
 * Dasselbe {@link TripForm} wie „Reise planen“, mit den Werten der Reise als
 * Startwerten. Das bisherige Startdatum geht als `originalStartDate` mit: Bleibt
 * es unverändert, lassen sich auch laufende und vergangene Reisen bearbeiten.
 */

/* Imports */
import { computed } from 'vue';

import { type Trip, type TripFormValues, toTripFormInput } from '@/schemas/trip.schema';

import Modal from '@/components/Modal.vue';
import { toIsoDate } from '@/utils/iso-date';

import { useEditTripMutation } from '../mutations/trips.mutations';
import TripDestinationPreview from './TripDestinationPreview.vue';
import TripForm from './TripForm.vue';

/* Props */
const props = defineProps<{
  /** Zu bearbeitende Reise; `null` = Dialog geschlossen. */
  trip: Trip | null;
}>();

/* Emits */
const emit = defineEmits<{
  /** Dialog schließen. */
  close: [];
}>();

/* Composables */
const editMutation = useEditTripMutation();

/* Computed Properties */
/** Fehlermeldung vom Server aus der Mutation. */
const formError = computed(() => editMutation.error.value?.message ?? null);

/* Methods */

/** Speichert die Änderungen; bei Erfolg schließen, sonst bleibt der Dialog offen. */
async function handleSubmit(values: TripFormValues) {
  if (!props.trip) return;
  try {
    await editMutation.mutateAsync({ trip: props.trip, values });
    emit('close');
  } catch {
    // Fehler zeigt das Formular über `formError`
  }
}

/** Schließen und einen alten Fehler verwerfen. */
function handleClose() {
  editMutation.reset();
  emit('close');
}
</script>

<template>
  <Modal
    :open="trip !== null"
    title="Reise bearbeiten"
    @close="handleClose"
  >
    <div
      v-if="trip"
      class="flex flex-col gap-6"
    >
      <TripDestinationPreview :destination="trip" />
      <TripForm
        :key="trip.id"
        :default-values="toTripFormInput(trip)"
        :today="toIsoDate(new Date())"
        :original-start-date="trip.startDate"
        :duration="trip.duration"
        :duration-max="trip.durationMax"
        :form-error="formError"
        @submit="handleSubmit"
      />
    </div>
  </Modal>
</template>
