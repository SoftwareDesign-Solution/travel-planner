<script setup lang="ts">
/**
 * LoadingState – Hinweis, solange Daten geladen werden.
 *
 * @remarks
 * Wird von Screenreadern angesagt (`aria-live="polite"`).
 */

/* Imports */

/* Constants */

/* Interfaces / Types */

/* Props */
const props = defineProps<{
    /** Angezeigter Text, z. B. „Reiseziele werden geladen …“. */
    message?: string;
}>();

/* Models */

/* Emits */

/* Slots */

/* Composables */

/* State */

/* Computed Properties */

/* Functions */

/* Watchers */

/* Lifecycle Hooks */

/* Expose */
</script>

<template>
  <section
    aria-live="polite"
    className="rounded-xl border border-teal-line bg-teal-soft p-6"
  >
    <p className="font-semibold text-teal-ink">
      {{ props.message }}
    </p>
  </section>
</template>