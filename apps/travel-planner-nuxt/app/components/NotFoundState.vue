<script setup lang="ts">
/**
 * NotFoundState – Hinweis, wenn eine Seite oder ein Eintrag nicht existiert.
 *
 * @remarks
 * Für unbekannte URLs (Catch-all-Route) und für Einträge, die die API mit 404
 * beantwortet, z. B. ein Reiseziel mit unbekanntem Slug. Bietet immer einen Weg
 * zurück zum Katalog.
 *
 * Nuxt: Kopie aus travel-planner-vue mit `NuxtLink` statt `RouterLink`;
 * genutzt auf der Detailseite und in `app/error.vue`.
 *
 * @workshop nuxt
 * @exercise nuxt/08.2 Ladezustände und Fehlerseiten implementieren\Unbekannte Reiseziele melden
 */

/* Props */
defineProps<{
  /** Überschrift, z. B. „Reiseziel nicht gefunden“. */
  title: string;
  /** Optionaler Erklärtext. */
  description?: string;
}>();
</script>

<template>
  <section class="rounded-xl border border-line bg-white p-10 text-center">
    <p class="font-mono text-[13px] text-ink-mute">
      404
    </p>
    <h1 class="mt-2 font-display text-3xl text-ink">
      {{ title }}
    </h1>

    <p
      v-if="description"
      class="mt-2 text-[15px] text-ink-soft"
    >
      {{ description }}
    </p>

    <NuxtLink
      to="/destinations"
      class="btn-primary mt-6 inline-block"
    >
      Zu allen Reisezielen
    </NuxtLink>
  </section>
</template>
