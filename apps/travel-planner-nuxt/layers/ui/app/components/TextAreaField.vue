<script setup lang="ts">
/**
 * TextAreaField – mehrzeiliges Textfeld mit Label und Fehlermeldung, z. B. für die Beschreibung.
 *
 * @remarks
 * Alle übrigen Attribute gehen an das `<textarea>` (`inheritAttrs: false`), daher
 * funktioniert es direkt mit Vue Hook Form:
 * `<TextAreaField label="Beschreibung" v-bind="register('description')" />`.
 * Optional zeigt der Slot `hint` einen Zusatz unter dem Feld, etwa einen
 * Zeichenzähler (React: Prop `hint`).
 *
 * Vor Phase 11b: `app/components/TextAreaField.vue`.
 */

/* Imports */
import FieldShell from './FieldShell.vue';

defineOptions({ inheritAttrs: false });

/* Props */
withDefaults(
  defineProps<{
    /** Sichtbares Label über dem Feld. */
    label: string;
    /** Fehlermeldung unter dem Feld. */
    error?: string;
    /** Sichtbare Zeilen. */
    rows?: number;
  }>(),
  // error: ohne Fehler keine Meldung (vue/require-default-prop)
  { rows: 4, error: undefined },
);

/* Slots */
const slots = defineSlots<{
  /** Zusätzlicher Inhalt unter dem Feld, z. B. ein Zeichenzähler. */
  hint?: () => unknown;
}>();
</script>

<template>
  <FieldShell
    :label="label"
    :error="error"
  >
    <template #default="{ id, describedBy }">
      <textarea
        :id="id"
        :rows="rows"
        v-bind="$attrs"
        :aria-invalid="error ? true : undefined"
        :aria-describedby="describedBy"
        :class="['field resize-y text-sm leading-relaxed', { 'field-error': error }]"
      />
    </template>

    <template
      v-if="slots.hint"
      #hint
    >
      <slot name="hint" />
    </template>
  </FieldShell>
</template>
