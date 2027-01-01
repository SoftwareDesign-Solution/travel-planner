<script setup lang="ts">
/**
 * SuggestionsStartForm – Startansicht: Datenquelle wählen und Wunsch formulieren.
 *
 * @remarks
 * Der Absende-Button steht im Fuß des Panels und ist über die `id` mit dem Formular
 * verbunden (Attribut `form`). Vue Hook Form braucht es hier nicht: Beide Felder
 * sind optional, geprüft wird nur die Länge – das kann `maxlength`.
 *
 * @workshop nuxt
 * @exercise nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen
 */

/* Imports */
import type { SuggestMode } from '#shared/schemas/suggestion.schema';
import type { SuggestSelection } from '~/utils/suggestions-reducer';

import { WISH_MAX_LENGTH } from '#shared/schemas/suggestion.schema';

/* Props */
defineProps<{
  /** ID des Formulars für den Button im Fuß. */
  id: string;
  /** Aktuelle Auswahl; `null`, solange die Angaben des Servers laden. */
  selection: Required<SuggestSelection> | null;
}>();

/* Models */

/** Freitext-Wunsch. */
const wish = defineModel<string>('wish', { required: true });

/* Emits */
const emit = defineEmits<{
  /** Neue Datenquelle gewählt. */
  changeMode: [mode: SuggestMode];
  /** Formular abgeschickt. */
  submit: [];
}>();
</script>

<template>
  <form
    :id="id"
    class="flex flex-col gap-6"
    @submit.prevent="emit('submit')"
  >
    <SuggestModeField
      :selection="selection"
      @change="emit('changeMode', $event)"
    />
    <TextAreaField
      label="Was wünschst du dir? (optional)"
      placeholder="z. B. Städtereise in Südeuropa, gern am Wasser."
      :value="wish"
      :maxlength="WISH_MAX_LENGTH"
      @input="wish = ($event.target as HTMLTextAreaElement).value"
    />
  </form>
</template>
