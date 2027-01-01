<script lang="ts">
/** Vorauswahl für die Reisedauer in Tagen. */
export const DURATION_PRESETS = [
  { label: 'Wochenende', min: 2, max: 3 },
  { label: 'Kurzurlaub', min: 4, max: 6 },
  { label: 'Eine Woche', min: 7, max: 9 },
  { label: 'Zwei Wochen', min: 12, max: 16 },
  { label: 'Große Reise', min: 19, max: 23 },
  { label: 'Langer Aufenthalt', min: 25, max: 35 },
] as const;
</script>

<script setup lang="ts">
/**
 * DurationPresets – Kacheln zur schnellen Wahl der Reisedauer (z. B. „Kurzurlaub · 4–6 Tage“).
 *
 * @remarks
 * Eine Kachel setzt zwei Formularfelder auf einmal: `duration` und
 * `durationMax`. Die Felder darunter bleiben frei änderbar; die Kachel ist
 * aktiv, solange beide Werte genau passen. Die Konstante `DURATION_PRESETS`
 * steht im zweiten (normalen) `<script>`-Block, damit sie exportiert werden kann.
 *
 * @workshop nuxt
 * @exercise nuxt/12.2 Formular für eigene Ziele mit Validierung erstellen\Eigenes Ziel anlegen
 */

/* Props */
defineProps<{
  /** Aktuelle Mindestdauer. */
  duration?: number;
  /** Aktuelle Höchstdauer. */
  durationMax?: number;
}>();

/* Emits */
const emit = defineEmits<{
  /** Mindest- und Höchstdauer der gewählten Kachel. */
  select: [duration: number, durationMax: number];
}>();
</script>

<template>
  <fieldset>
    <legend class="label-cap mb-2">
      Reisedauer
    </legend>
    <div class="grid grid-cols-2 gap-2 sm:grid-cols-3">
      <button
        v-for="{ label, min, max } in DURATION_PRESETS"
        :key="label"
        type="button"
        :aria-pressed="duration === min && durationMax === max"
        :class="[
          'focus-ring cursor-pointer rounded-lg border px-3 py-2.5 text-center',
          duration === min && durationMax === max
            ? 'border-teal bg-teal-soft text-teal-ink'
            : 'border-line bg-shell text-ink hover:border-teal-line',
        ]"
        @click="emit('select', min, max)"
      >
        <span class="block text-[13px] font-semibold">{{ label }}</span>
        <span class="block font-mono text-[11px] text-ink-soft">{{ min }}–{{ max }} Tage</span>
      </button>
    </div>
  </fieldset>
</template>
