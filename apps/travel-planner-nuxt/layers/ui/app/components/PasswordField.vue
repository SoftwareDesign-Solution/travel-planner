<script setup lang="ts">
/**
 * PasswordField – Passwortfeld mit „zeigen / verbergen“.
 *
 * @remarks
 * Baut auf `InputField` auf und schaltet nur den `type` zwischen `password` und
 * `text` um. Übrige Attribute (z. B. aus `register('password')`) fallen auf das
 * `InputField` durch und landen dort am `<input>`.
 *
 * Vor Phase 11b: `app/components/PasswordField.vue`.
 */

/* Imports */
import { ref } from 'vue';

import InputField from './InputField.vue';

/* Props */
defineProps<{
  /** Sichtbares Label über dem Feld. */
  label: string;
  /** Fehlermeldung unter dem Feld. */
  error?: string;
}>();

/* Slots */
const slots = defineSlots<{
  /** Zusätzlicher Inhalt unter dem Feld, z. B. die Passwortstärke. */
  hint?: () => unknown;
}>();

/* State */
const isVisible = ref(false);
</script>

<template>
  <InputField
    :label="label"
    :error="error"
    :type="isVisible ? 'text' : 'password'"
  >
    <template #trailing>
      <button
        type="button"
        :aria-label="isVisible ? 'Passwort verbergen' : 'Passwort anzeigen'"
        :aria-pressed="isVisible"
        class="focus-ring cursor-pointer rounded font-mono text-xs text-teal-ink"
        @click="isVisible = !isVisible"
      >
        {{ isVisible ? 'verbergen' : 'zeigen' }}
      </button>
    </template>

    <template
      v-if="slots.hint"
      #hint
    >
      <slot name="hint" />
    </template>
  </InputField>
</template>
