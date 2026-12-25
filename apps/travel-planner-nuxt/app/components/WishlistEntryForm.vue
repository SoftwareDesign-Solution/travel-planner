<script lang="ts">
/* Imports */
// Alle Importe stehen in diesem Block: Vue behandelt beide Script-Blöcke als ein
// Modul, Importe müssen am Anfang stehen (import/first). `<script setup>` sieht sie.
// Vorher: Typ-Import hier, die übrigen Importe am Anfang von `<script setup>`
// import type { WishlistFormInput } from '#shared/schemas/wishlist.schema';
import { type FieldErrorValue, useForm } from '@vuehookform/core';
import { computed } from 'vue';

import { SEASONS } from '#shared/schemas/destination.schema';
import {
  WISHLIST_MAX_TAGS,
  type WishlistFormInput,
  wishlistFormSchema,
  type WishlistFormValues,
} from '#shared/schemas/wishlist.schema';

import DurationPresets from './DurationPresets.vue';
// Vorher: fester Pfad, jetzt automatischer Import aus dem Layer `ui` (Phase 11b)
// import { toErrorMessage } from '~/utils/form-errors';
// import FormError from './FormError.vue';
// import InputField from './InputField.vue';
// import TextAreaField from './TextAreaField.vue';

/* Constants */

/** Startwerte für einen neuen Eintrag. */
export const EMPTY_WISHLIST_FORM: WishlistFormInput = {
  title: '',
  country: '',
  description: '',
  season: 'Sommer',
  tags: '',
  price: Number.NaN,
  duration: Number.NaN,
  durationMax: undefined,
  imageUrl: '',
};
</script>

<script setup lang="ts">
/**
 * WishlistEntryForm – Formular für eigene Wishlist-Einträge (Anlegen und Bearbeiten).
 *
 * @remarks
 * Vue Hook Form mit `wishlistFormSchema` (Zod). Die Saison wird über Chips
 * (Radiobuttons) gewählt, die Reisedauer wahlweise über {@link DurationPresets}
 * oder direkt in den Zahlenfeldern. Was mit den Werten passiert, entscheidet die
 * aufrufende Komponente über `onSubmit` – so dient dasselbe Formular zum
 * Anlegen und später zum Bearbeiten.
 *
 * `onSubmit` ist eine Funktions-Prop statt eines Emits: Das Formular wartet auf
 * das Speichern (`isSubmitting`). Vue verbindet `@submit="…"` beim Aufruf
 * trotzdem mit dieser Prop.
 *
 * Unterschiede zu react-hook-form: Vue Hook Form setzt beim Registrieren den
 * Wert ins Feld (`el.value`) und liest Zahlenfelder immer als `valueAsNumber`.
 * Radiobuttons (ein Wert, mehrere Felder) und die optionale Höchstdauer (leer =
 * `undefined` statt `NaN`, React: `setValueAs`) laufen deshalb über `setValue`.
 *
 * Nuxt: Kopie aus travel-planner-vue mit einem Unterschied – `onSubmit` bekommt
 * die geprüften Rohwerte (Tags noch als Text) statt der umgewandelten Werte.
 * Die Server-Route prüft sie mit demselben `wishlistFormSchema` erneut und
 * wandelt sie dort um; dem Browser wird nie vertraut (wie bei Next.js).
 */

/* Imports */
// Stehen im ersten Script-Block (siehe dort)

/* Props */
const props = withDefaults(
  defineProps<{
    /** Startwerte, z. B. aus `toWishlistFormInput(entry)` beim Bearbeiten. */
    defaultValues?: WishlistFormInput;
    /** Beschriftung des Absende-Buttons. */
    submitLabel: string;
    /** Speichert die geprüften Rohwerte über die Server-Route; ein Fehler wird als `formError` angezeigt. */
    onSubmit: (values: WishlistFormInput) => Promise<void> | void;
    /** Formularweiter Fehler, z. B. vom Server. */
    formError?: string | null;
  }>(),
  { defaultValues: () => ({ ...EMPTY_WISHLIST_FORM }), formError: null },
);

/* Constants */

/**
 * Startwerte als Kopie, damit das Formular die Werte der Eltern nicht verändert.
 *
 * @remarks
 * Vue Hook Form typisiert die Werte mit dem Ausgabetyp des Schemas (Tags als
 * Liste). Im Formular stehen aber die Eingaben (Tags als Text) – erst
 * `wishlistFormSchema.parse` beim Absenden wandelt sie um. Daher die
 * Typumwandlung (react-hook-form: `useForm<Input, unknown, Output>`).
 */
const initialValues = { ...props.defaultValues } as unknown as Partial<WishlistFormValues>;

/* Composables */
const { register, handleSubmit, setValue, watch, formState } = useForm({
  schema: wishlistFormSchema,
  defaultValues: initialValues,
});

/** Höchstdauer kontrolliert registrieren: Fokus bei Fehlern ja, Wert über `setValue`. */
const { ref: durationMaxRef, onBlur: onDurationMaxBlur } = register('durationMax', {
  controlled: true,
});

const season = watch('season');
const duration = watch('duration');
const durationMax = watch('durationMax');
const description = watch('description');

/* Computed Properties */
const errors = computed(() => formState.value.errors);
const isSubmitting = computed(() => formState.value.isSubmitting);
/** Nach dem ersten Absenden bei jeder Eingabe neu prüfen (wie `reValidateMode: 'onChange'`). */
const shouldValidate = computed(() => formState.value.submitCount > 0);

/* Methods */

/** Eine Kachel setzt zwei Felder; danach beide neu prüfen. */
function handlePresetSelect(min: number, max: number) {
  setValue('duration', min, { shouldValidate: true });
  setValue('durationMax', max, { shouldValidate: true });
}

/** Chip gewählt: Saison setzen (Radiobuttons nicht über `register`, s. o.). */
function handleSeasonChange(value: (typeof SEASONS)[number]) {
  setValue('season', value, { shouldValidate: shouldValidate.value });
}

/** Leere Höchstdauer als „nicht gesetzt“ werten (React: `setValueAs: toOptionalNumber`). */
function handleDurationMaxInput(event: Event) {
  const text = (event.target as HTMLInputElement).value;
  setValue('durationMax', text === '' ? undefined : Number(text), {
    shouldValidate: shouldValidate.value,
  });
}

/** Geprüfte Rohwerte (Tags noch als Text, s. o.) an die Server-Route weitergeben. */
const submit = handleSubmit(async (values) => {
  await props.onSubmit(values as unknown as WishlistFormInput);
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
        label="Titel"
        placeholder="z. B. Gardasee"
        :error="toErrorMessage(errors.title)"
        v-bind="register('title')"
      />
      <InputField
        label="Land"
        placeholder="z. B. Italien"
        autocomplete="country-name"
        :error="toErrorMessage(errors.country)"
        v-bind="register('country')"
      />
    </div>

    <TextAreaField
      label="Beschreibung"
      placeholder="Was macht das Ziel besonders?"
      :error="toErrorMessage(errors.description)"
      v-bind="register('description')"
    >
      <template #hint>
        <p class="text-right font-mono text-[11px] text-ink-mute">
          {{ description?.length ?? 0 }} / 500
        </p>
      </template>
    </TextAreaField>

    <fieldset>
      <legend class="label-cap mb-2">
        Saison
      </legend>
      <div class="flex flex-wrap gap-2">
        <!-- Radiobutton als Chip: Tastatur (Pfeiltasten) und Screenreader wie bei normalen Radios -->
        <label
          v-for="option in SEASONS"
          :key="option"
          class="chip has-checked:border-teal has-checked:bg-teal-soft has-checked:text-teal-ink has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-teal"
        >
          <input
            type="radio"
            name="season"
            :value="option"
            :checked="season === option"
            class="sr-only"
            @change="handleSeasonChange(option)"
          >
          {{ option }}
        </label>
      </div>
      <p
        v-if="errors.season"
        role="alert"
        class="error-msg"
      >
        <span aria-hidden="true">!</span> {{ toErrorMessage(errors.season) }}
      </p>
    </fieldset>

    <DurationPresets
      :duration="duration"
      :duration-max="durationMax"
      @select="handlePresetSelect"
    />

    <div class="grid gap-4 sm:grid-cols-3">
      <InputField
        label="Dauer (Tage)"
        type="number"
        min="1"
        inputmode="numeric"
        :error="toErrorMessage(errors.duration)"
        v-bind="register('duration')"
      />
      <InputField
        :ref="durationMaxRef"
        label="Höchstdauer (optional)"
        type="number"
        name="durationMax"
        min="1"
        inputmode="numeric"
        :value="durationMax ?? ''"
        :error="toErrorMessage(errors.durationMax)"
        @input="handleDurationMaxInput"
        @blur="onDurationMaxBlur"
      />
      <InputField
        label="Preis ab (€)"
        type="number"
        min="0"
        step="1"
        inputmode="numeric"
        :error="toErrorMessage(errors.price)"
        v-bind="register('price')"
      />
    </div>

    <InputField
      :label="`Tags (kommagetrennt, höchstens ${WISHLIST_MAX_TAGS})`"
      placeholder="z. B. See, Sport, Kulinarik"
      :error="toErrorMessage(errors.tags as FieldErrorValue | undefined)"
      v-bind="register('tags')"
    />

    <!-- Vor Phase 11a: label="Bild-URL" (Pflichtfeld) -->
    <InputField
      label="Bild-URL (optional)"
      type="url"
      placeholder="https://…"
      :error="toErrorMessage(errors.imageUrl)"
      v-bind="register('imageUrl')"
    />

    <button
      type="submit"
      :disabled="isSubmitting"
      class="btn-primary cursor-pointer py-4.5 text-[15px] disabled:opacity-60"
    >
      {{ isSubmitting ? 'Wird gespeichert …' : submitLabel }}
    </button>
  </form>
</template>
