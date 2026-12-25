<script setup lang="ts">
/**
 * EmptyState – Hinweis, wenn Daten geladen wurden, aber nichts anzuzeigen ist.
 *
 * @remarks
 * Für leere Ergebnisse (z. B. keine Treffer für die Filter) oder eine leere
 * Wishlist. Über den Slot `action` kann ein Button oder Link ergänzt werden;
 * ohne Slot entfällt der Bereich darunter.
 *
 * Vor Phase 11b: `app/components/EmptyState.vue`.
 */

/* Imports */

/* Constants */

/* Interfaces / Types */

/* Props */
const props = defineProps<{
  /** Überschrift, z. B. „Deine Wishlist ist noch leer“. */
  title: string;
  /** Optionaler Erklärtext unter der Überschrift. */
  description?: string;
}>();

/* Models */

/* Emits */

/* Slots */
const slots = defineSlots<{
  /** Optionale Aktion unter dem Text, z. B. ein Button oder Link. */
  action?: () => unknown;
}>();

/* Composables */

/* State */

/* Computed Properties */

/* Functions */

/* Watchers */

/* Lifecycle Hooks */

/* Expose */
</script>

<template>
  <section class="rounded-xl border border-line bg-white p-8 text-center">
    <h2 class="font-display text-2xl text-ink">
      {{ props.title }}
    </h2>
    
    <p
      v-if="props.description"
      class="mt-2 text-[15px] text-ink-soft"
    >
      {{ props.description }}
    </p>

    <div
      v-if="slots.action"
      class="mt-5"
    >
      <slot name="action" />
    </div>
  </section>
</template>