<script setup lang="ts">
/**
 * TripForm – Formular „Reise planen“ bzw. „Reise bearbeiten“.
 *
 * @remarks
 * Vue Hook Form mit dem Schema aus `createTripFormSchema`. Das Schema hängt vom
 * heutigen Tag ab und beim Bearbeiten vom bisherigen Startdatum (dann gilt
 * „liegt in der Vergangenheit“ nur bei einer Änderung). Datumsfelder sind native
 * `type="date"`-Felder; die Anzeige (TT.MM.JJJJ) folgt der Browsersprache, der
 * Wert ist immer `JJJJ-MM-TT`.
 *
 * Unter den Notizen steht ein Hinweis zu Nächten und empfohlener Dauer, der sich
 * beim Ändern der Daten sofort aktualisiert. `onSubmit` ist wie im
 * Wishlist-Formular eine Funktions-Prop, damit das Formular auf das Speichern
 * wartet (`isSubmitting`).
 *
 * Nuxt: `onSubmit` bekommt die Rohwerte (Notizen als Text); die Server-Route
 * prüft sie mit demselben Schema erneut, den heutigen Tag gibt dort der Server
 * vor (Vue: umgewandelte Werte, die Mock-API prüft nicht).
 */

/* Imports */
import { useForm } from '@vuehookform/core';
import { computed } from 'vue';

import {
  createTripFormSchema,
  isoDateSchema,
  type TripFormInput,
  type TripFormValues,
} from '#shared/schemas/trip.schema';
import { countNights, formatNights, getDurationFit } from '~/utils/trip-dates';

// Vorher: fester Pfad, jetzt automatischer Import aus dem Layer `ui` (Phase 11b)
// import { toErrorMessage } from '~/utils/form-errors';
// import { formatDuration } from '~/utils/format-duration';
// import FormError from './FormError.vue';
// import InputField from './InputField.vue';
// import TextAreaField from './TextAreaField.vue';

/* Props */
const props = withDefaults(
  defineProps<{
    /** Startwerte, z. B. `{ wishlistId, startDate: '', endDate: '', notes: '' }`. */
    defaultValues: TripFormInput;
    /** Heutiger Tag als `JJJJ-MM-TT` (Prüfung „Startdatum in der Vergangenheit“). */
    today: string;
    /** Bisheriges Startdatum beim Bearbeiten. */
    originalStartDate?: string;
    /** Empfohlene Dauer des Ziels in Tagen (für den Hinweis unter den Notizen). */
    duration: number;
    /** Optionale Höchstdauer des Ziels in Tagen. */
    durationMax?: number;
    /** Speichert die geprüften Rohwerte über die Server-Route; ein Fehler wird als `formError` angezeigt. */
    onSubmit: (values: TripFormInput) => Promise<void> | void;
    /** Formularweiter Fehler, z. B. vom Server. */
    formError?: string | null;
  }>(),
  { originalStartDate: undefined, durationMax: undefined, formError: null },
);

/* Constants */
// Schema einmal je Formular: Ein neuer Tag oder eine andere Reise bekommt über `key` ein neues Formular
const schema = createTripFormSchema({
  today: props.today,
  originalStartDate: props.originalStartDate,
});

/* Composables */
const { register, handleSubmit, watch, formState } = useForm({
  schema,
  // Rohwerte (Notizen als Text) statt der umgewandelten Ausgabe, wie im Wishlist-Formular
  defaultValues: { ...props.defaultValues } as unknown as Partial<TripFormValues>,
});

const startDate = watch('startDate');
const endDate = watch('endDate');

/* Computed Properties */
const errors = computed(() => formState.value.errors);
const isSubmitting = computed(() => formState.value.isSubmitting);

/** Nächte, sobald beide Daten gültig sind; sonst `null` (kein Hinweis). */
const nights = computed(() => {
  const start = startDate.value ?? '';
  const end = endDate.value ?? '';
  if (!isoDateSchema.safeParse(start).success || !isoDateSchema.safeParse(end).success) {
    return null;
  }
  return countNights(start, end);
});

/** Hinweis zur empfohlenen Dauer, z. B. „passt zur empfohlenen Dauer“. */
const durationHint = computed(() => {
  if (nights.value === null || nights.value <= 0) return '';
  const recommended = formatDuration(props.duration, props.durationMax);
  return {
    fits: 'passt zur empfohlenen Dauer',
    shorter: `kürzer als empfohlen (${recommended})`,
    longer: `länger als empfohlen (${recommended})`,
  }[getDurationFit(nights.value, props.duration, props.durationMax)];
});

/* Methods */

/** Geprüfte Rohwerte weitergeben; die Server-Route prüft und wandelt sie selbst um. */
const submit = handleSubmit(async (values) => {
  // Vue-App: umgewandelte Werte
  // await props.onSubmit(schema.parse(values));
  await props.onSubmit(values as unknown as TripFormInput);
});
</script>

<template>
  <form
    class="flex flex-col gap-5"
    novalidate
    @submit="submit"
  >
    <FormError :message="formError" />

    <div class="grid gap-4 sm:grid-cols-2">
      <InputField
        label="Startdatum"
        type="date"
        :error="toErrorMessage(errors.startDate)"
        v-bind="register('startDate')"
      />
      <!-- Kalender öffnet frühestens am Starttag (nur Hilfe, geprüft wird im Schema) -->
      <InputField
        label="Enddatum"
        type="date"
        :min="startDate || undefined"
        :error="toErrorMessage(errors.endDate)"
        v-bind="register('endDate')"
      />
    </div>

    <TextAreaField
      label="Notizen"
      placeholder="Unterkunft, Anreise, Ideen vor Ort …"
      :error="toErrorMessage(errors.notes)"
      v-bind="register('notes')"
    />

    <!-- Hinweis zu Nächten und empfohlener Dauer; aria-live liest Änderungen vor -->
    <p
      aria-live="polite"
      class="font-mono text-[12.5px]"
    >
      <span
        v-if="nights !== null && nights > 0"
        class="text-teal-ink"
      >
        <span aria-hidden="true">✓ </span>{{ formatNights(nights) }} · {{ durationHint }}
      </span>
      <span
        v-else-if="nights !== null"
        class="text-error-deep"
      >
        <span aria-hidden="true">! </span>– Nächte · Zeitraum bitte prüfen
      </span>
    </p>

    <button
      type="submit"
      :disabled="isSubmitting"
      class="btn-primary cursor-pointer py-4.5 text-[15px] disabled:opacity-60"
    >
      {{ isSubmitting ? 'Wird gespeichert …' : 'Reise speichern' }}
    </button>
  </form>
</template>
