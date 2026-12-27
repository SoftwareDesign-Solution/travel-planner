<script setup lang="ts">
/**
 * InputField – Textfeld mit Label, Fehlermeldung und optionalem Element rechts im Feld.
 *
 * @remarks
 * Alle übrigen Attribute gehen an das `<input>` (`inheritAttrs: false`), daher
 * funktioniert es direkt mit Vue Hook Form:
 * `<InputField label="E-Mail" v-bind="register('email')" :error="…" />`. Den
 * `ref` aus `register` bekommt die Komponente; Vue Hook Form sucht darin das
 * erste `<input>`.
 *
 * Vor Phase 11b: `app/components/InputField.vue`.
 */

/* Imports */
import FieldShell from './FieldShell.vue';

defineOptions({ inheritAttrs: false });

/* Props */
defineProps<{
  /** Sichtbares Label über dem Feld. */
  label: string;
  /** Fehlermeldung unter dem Feld. */
  error?: string;
}>();

/* Slots */
const slots = defineSlots<{
  /** Element rechts im Feld, z. B. „zeigen“ beim Passwort. */
  trailing?: () => unknown;
  /** Zusätzlicher Inhalt unter dem Feld. */
  hint?: () => unknown;
}>();
</script>

<template>
  <FieldShell
    :label="label"
    :error="error"
  >
    <template #default="{ id, describedBy }">
      <div class="relative">
        <input
          :id="id"
          v-bind="$attrs"
          :aria-invalid="error ? true : undefined"
          :aria-describedby="describedBy"
          :class="['field', { 'field-error': error, 'pr-24': slots.trailing }]"
        >
        <div
          v-if="slots.trailing"
          class="absolute right-3.5 top-1/2 -translate-y-1/2"
        >
          <slot name="trailing" />
        </div>
      </div>
    </template>

    <template
      v-if="slots.hint"
      #hint
    >
      <slot name="hint" />
    </template>
  </FieldShell>
</template>
