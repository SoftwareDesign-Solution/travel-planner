<script setup lang="ts">
/**
 * CopyButton – kopiert einen Text in die Zwischenablage und bestätigt das kurz.
 *
 * @workshop nuxt
 * @exercise nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen
 */

/* Constants */

/** So lange steht „Kopiert“ auf dem Button. */
const FEEDBACK_MS = 2_000;

/* Props */
const props = defineProps<{
  /** Beschriftung, z. B. „JSON kopieren“. */
  label: string;
  /** Text für die Zwischenablage. */
  text: string;
}>();

/* State */
const feedback = ref<string | null>(null);
let timeout: ReturnType<typeof setTimeout> | undefined;

/* Functions */
async function handleCopy() {
  try {
    await navigator.clipboard.writeText(props.text);
    feedback.value = 'Kopiert';
  } catch {
    // Ohne HTTPS oder ohne Erlaubnis gibt es keine Zwischenablage
    feedback.value = 'Nicht möglich';
  }
  clearTimeout(timeout);
  timeout = setTimeout(() => {
    feedback.value = null;
  }, FEEDBACK_MS);
}

/* Lifecycle Hooks */
onBeforeUnmount(() => clearTimeout(timeout));
</script>

<template>
  <button
    type="button"
    class="cursor-pointer rounded-md border border-paper/40 px-2.5 py-1 hover:border-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paper"
    @click="handleCopy"
  >
    <!-- aria-live statt role="status": Mit der Rolle hätte der Button keinen Namen -->
    <span aria-live="polite">{{ feedback ?? label }}</span>
  </button>
</template>
