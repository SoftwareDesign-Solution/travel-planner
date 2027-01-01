<script setup lang="ts">
/**
 * EditTripDialog – Modal „Reise bearbeiten“.
 *
 * @remarks
 * Dasselbe {@link TripForm} wie „Reise planen“, mit den Werten der Reise als
 * Startwerten. Das bisherige Startdatum geht als `originalStartDate` an das
 * Formular; die Server-Route liest es für ihre Prüfung selbst aus der Datenbank.
 * Speichert mit `$fetch` an `PUT /api/trips/:id`, danach `refreshNuxtData('trips')`.
 *
 * Vue-App zum Vergleich: Pinia-Colada-Mutation `useEditTripMutation`.
 *
 * @workshop nuxt
 * @exercise nuxt/17.3 Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen\Reisen planen und anzeigen
 */

/* Imports */
import { toTripFormInput, type Trip, type TripFormInput } from '#shared/schemas/trip.schema';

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
const today = useToday();

/* State */

/** Fehlermeldung vom Server. */
const formError = ref<string | null>(null);

/* Methods */

/** Speichert die Änderungen; bei Erfolg schließen, sonst bleibt der Dialog offen. */
async function handleSubmit(values: TripFormInput) {
  if (!props.trip) return;
  formError.value = null;
  try {
    await $fetch(`/api/trips/${props.trip.id}`, { method: 'PUT', body: values });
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
        :today="today"
        :original-start-date="trip.startDate"
        :duration="trip.duration"
        :duration-max="trip.durationMax"
        :form-error="formError"
        @submit="handleSubmit"
      />
    </div>
  </Modal>
</template>
