<script setup lang="ts" generic="T extends string">
/**
 * SegmentedField – Auswahl als zusammenhängende Schaltflächen, für dunklen Hintergrund.
 *
 * @remarks
 * Technisch Radiobuttons: Pfeiltasten, Gruppenname und Sperren einzelner Werte
 * bringt der Browser mit. `generic` macht aus den Optionen einen Typ: `change` liefert
 * genau einen der Werte, nicht irgendeinen Text.
 *
 * @workshop nuxt
 * @exercise nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen
 */

/* Props */
defineProps<{
  /** Beschriftung vor den Schaltflächen. */
  label: string;
  /** Alle Werte in der Reihenfolge der Anzeige. */
  options: readonly T[];
  /** Gewählter Wert; `undefined`, solange er nicht feststeht. */
  value: T | undefined;
  /** Ist ein Wert gerade wählbar? */
  isAvailable: (option: T) => boolean;
}>();

/* Emits */
const emit = defineEmits<{
  /** Anderer Wert gewählt. */
  change: [value: T];
}>();

/* Composables */
const id = useId();
</script>

<template>
  <div class="flex flex-wrap items-center gap-x-3 gap-y-1.5">
    <span
      :id="id"
      class="w-24 text-paper/60"
    >
      {{ label }}
    </span>
    <div
      role="radiogroup"
      :aria-labelledby="id"
      class="flex rounded-lg border border-paper/25 p-0.5"
    >
      <label
        v-for="option in options"
        :key="option"
        class="cursor-pointer rounded-md px-2.5 py-1 text-paper/80 has-checked:bg-teal has-checked:text-white has-disabled:cursor-not-allowed has-disabled:text-paper/35 has-disabled:line-through has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-paper"
      >
        <input
          type="radio"
          :name="id"
          :value="option"
          :checked="value === option"
          :disabled="!isAvailable(option)"
          class="sr-only"
          @change="emit('change', option)"
        >
        {{ option }}
      </label>
    </div>
  </div>
</template>
