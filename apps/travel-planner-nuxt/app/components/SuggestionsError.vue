<script setup lang="ts">
/**
 * SuggestionsError – Fehleransicht im Seitenpanel mit „Erneut versuchen“.
 *
 * @workshop nuxt
 * @exercise nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen
 */

/* Props */
defineProps<{
  /** Meldung für den Benutzer. */
  message: string;
}>();

/* Emits */
const emit = defineEmits<{
  /** Dieselbe Anfrage noch einmal schicken. */
  retry: [];
}>();
</script>

<template>
  <section
    role="alert"
    class="flex flex-col items-center gap-4 rounded-xl border border-error-line bg-error-soft px-8 py-10 text-center"
  >
    <h3 class="font-mono text-[12.5px] text-error-deep">
      Vorschläge nicht verfügbar
    </h3>
    <p class="text-[15px] leading-relaxed">
      {{ message }}
    </p>
    <button
      type="button"
      class="btn-error cursor-pointer"
      @click="emit('retry')"
    >
      Erneut versuchen
    </button>
  </section>
</template>
