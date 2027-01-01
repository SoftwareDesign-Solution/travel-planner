<script setup lang="ts">
/**
 * SuggestModeField – Auswahl der Datenquelle für die KI-Vorschläge.
 *
 * @remarks
 * Echte Radiobuttons in Karten: Pfeiltasten und Screenreader funktionieren ohne
 * eigenen Code. Was der Provider nicht kann, ist gesperrt – `rules` kennt nur den
 * Katalog.
 *
 * @workshop nuxt
 * @exercise nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen
 */

/* Imports */
import type { SuggestMode } from '#shared/schemas/suggestion.schema';
import type { SuggestSelection } from '~/utils/suggestions-reducer';

import { PROVIDER_MODES, SUGGEST_MODES } from '#shared/schemas/suggestion.schema';

/* Props */
const props = defineProps<{
  /** Aktuelle Auswahl; `null`, solange die Angaben des Servers laden. */
  selection: Required<SuggestSelection> | null;
}>();

/* Emits */
const emit = defineEmits<{
  /** Neue Datenquelle gewählt. */
  change: [mode: SuggestMode];
}>();

/* Computed Properties */
const options = computed(() => {
  const availableModes: readonly SuggestMode[] = props.selection
    ? PROVIDER_MODES[props.selection.provider]
    : [];
  return SUGGEST_MODES.map((mode) => ({
    mode,
    isAvailable: availableModes.includes(mode),
    isDefault: mode === availableModes[0],
  }));
});
</script>

<template>
  <fieldset>
    <legend class="label-cap mb-2">
      Datenquelle
    </legend>
    <div class="flex flex-col gap-2">
      <label
        v-for="{ mode, isAvailable, isDefault } in options"
        :key="mode"
        class="flex cursor-pointer gap-3 rounded-xl border border-line bg-white px-4 py-3 has-checked:border-teal has-checked:bg-teal-soft has-checked:ring-1 has-checked:ring-teal has-disabled:cursor-default has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-teal"
      >
        <input
          type="radio"
          name="suggest-mode"
          :value="mode"
          :checked="selection?.mode === mode"
          :disabled="!isAvailable"
          class="mt-1 size-3.5 shrink-0 accent-teal outline-none"
          @change="emit('change', mode)"
        >
        <span :class="{ 'opacity-55': selection && !isAvailable }">
          <span class="flex items-center gap-2 text-[15px] font-semibold">
            {{ MODE_LABELS[mode] }}
            <span
              v-if="isDefault"
              class="rounded bg-teal px-1.5 py-0.5 font-mono text-[10.5px] font-normal text-white"
            >
              Standard
            </span>
            <span
              v-if="selection && !isAvailable"
              class="rounded bg-shell px-1.5 py-0.5 font-mono text-[10.5px] font-normal text-ink-soft"
            >
              Braucht KI
            </span>
          </span>
          <span class="mt-0.5 block text-[13.5px] text-ink-soft">
            {{ MODE_DESCRIPTIONS[mode] }}
          </span>
        </span>
      </label>
    </div>
  </fieldset>
</template>
