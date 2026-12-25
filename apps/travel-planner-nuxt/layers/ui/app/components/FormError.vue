<script setup lang="ts">
/**
 * FormError – Fehlermeldung über einem Formular, z. B. vom Server beim Login.
 *
 * @remarks
 * Wird von Screenreadern sofort angesagt (`role="alert"`). Ohne Meldung rendert
 * die Komponente nichts.
 *
 * Vor Phase 11b: `app/components/FormError.vue`.
 */

/* Props */
defineProps<{
  /** Anzuzeigende Meldung; leer oder `null` = keine Anzeige. */
  message?: string | null;
}>();
</script>

<template>
  <p
    v-if="message"
    role="alert"
    class="rounded-lg border border-error-line bg-error-soft px-4 py-3 text-[13.5px] font-medium text-error-deep"
  >
    {{ message }}
  </p>
</template>
