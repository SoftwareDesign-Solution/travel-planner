<script setup lang="ts">
/**
 * SelectField – Auswahlfeld mit Label und Fehlermeldung, z. B. für die Saison.
 *
 * @remarks
 * Alle übrigen Attribute gehen an das `<select>` (`inheritAttrs: false`), daher
 * funktioniert es direkt mit Vue Hook Form:
 * `<SelectField label="Saison" :options="SEASONS" v-bind="register('season')" />`.
 * Den `ref` aus `register` bekommt die Komponente; Vue Hook Form sucht darin das
 * erste Feld (`input`, `select` oder `textarea`). Die Optionen sind einfache
 * Texte; Wert und Anzeige sind gleich.
 *
 * Vor Phase 11b: `app/components/SelectField.vue`.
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
  /** Auswählbare Werte, z. B. `SEASONS`. */
  options: readonly string[];
}>();
</script>

<template>
  <FieldShell
    :label="label"
    :error="error"
  >
    <template #default="{ id, describedBy }">
      <select
        :id="id"
        v-bind="$attrs"
        :aria-invalid="error ? true : undefined"
        :aria-describedby="describedBy"
        :class="['field cursor-pointer', { 'field-error': error }]"
      >
        <option
          v-for="option in options"
          :key="option"
          :value="option"
        >
          {{ option }}
        </option>
      </select>
    </template>
  </FieldShell>
</template>
