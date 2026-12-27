<script setup lang="ts">
/**
 * ErrorState – Fehlermeldung, wenn Daten nicht geladen werden konnten.
 *
 * @remarks
 * Mit `onRetry` erscheint ein Button „Erneut versuchen“.
 * Wird von Screenreadern sofort angesagt (`role="alert"`).
 *
 * Vor Phase 11b: `app/components/ErrorState.vue`.
 */

/* Imports */

/* Constants */

/* Interfaces / Types */

/* Props */
const props = defineProps<{
    /** Überschrift, z. B. „Reiseziele konnten nicht geladen werden“. */
    title: string;
    /** Optionale Detailmeldung, z. B. die Fehlermeldung der API. */
    message?: string;
}>();

/* Models */

/* Emits */
const emit = defineEmits<{
    /** Wird beim Klick auf „Erneut versuchen“ aufgerufen. */
    (e: 'retry'): void;
}>();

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
    role="alert"
    class="rounded-xl border border-error-line bg-error-soft p-6"
  >
    <h2 class="font-semibold text-error-deep">
      {{ props.title }}
    </h2>

    <p
      v-if="props.message"
      class="mt-2 text-[13.5px] text-ink-soft"
    >
      {{ props.message }}
    </p>

    <button
      type="button"
      class="btn-error mt-4"
      @click="emit('retry')"
    >
      Erneut versuchen
    </button>
  </section>
</template>