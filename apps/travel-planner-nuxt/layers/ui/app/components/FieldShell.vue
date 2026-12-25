<script setup lang="ts">
/**
 * FieldShell – gemeinsamer Rahmen für Formularfelder: Label, Feld, Hinweis, Fehler.
 *
 * @remarks
 * Vergibt eine eindeutige ID per `useId` und verknüpft Label, Feld und
 * Fehlermeldung (`for`, `aria-describedby`). Das eigentliche Feld kommt über den
 * Scoped Slot (React: Render-Funktion `children(id, describedBy)`), damit Input,
 * Select und Textarea denselben Rahmen nutzen können.
 *
 * Vor Phase 11b: `app/components/FieldShell.vue`.
 */

/* Imports */
import { computed, useId } from 'vue';

/* Props */
const props = defineProps<{
  /** Sichtbares Label über dem Feld. */
  label: string;
  /** Fehlermeldung unter dem Feld, z. B. aus Vue Hook Form. */
  error?: string;
}>();

/* Slots */
defineSlots<{
  /** Das Feld; bekommt ID und `aria-describedby` für die Fehlermeldung. */
  default: (props: { id: string; describedBy?: string }) => unknown;
  /** Zusätzlicher Inhalt unter dem Feld, z. B. eine Passwortstärke-Anzeige. */
  hint?: () => unknown;
}>();

/* Composables */
const id = useId();

/* Computed Properties */

/** ID der Fehlermeldung, nur wenn es eine gibt. */
const errorId = computed(() => (props.error ? `${id}-error` : undefined));
</script>

<template>
  <div class="flex flex-col gap-1.5">
    <label
      :for="id"
      class="label-cap"
    >{{ label }}</label>

    <slot
      :id="id"
      :described-by="errorId"
    />

    <slot name="hint" />

    <p
      v-if="error"
      :id="errorId"
      role="alert"
      class="error-msg"
    >
      <span aria-hidden="true">!</span> {{ error }}
    </p>
  </div>
</template>
