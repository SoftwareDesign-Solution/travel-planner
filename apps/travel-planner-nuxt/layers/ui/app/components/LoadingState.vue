<script setup lang="ts">
/**
 * LoadingState – Hinweis, solange Daten geladen werden.
 *
 * @remarks
 * Wird von Screenreadern angesagt (`aria-live="polite"`).
 *
 * Vor Phase 11b: `app/components/LoadingState.vue`.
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
    class="rounded-xl border border-teal-line bg-teal-soft p-6"
  >
    <p class="font-semibold text-teal-ink">
      {{ props.message }}
    </p>
  </section>
</template>