<script setup lang="ts">
/**
 * SuggestionsLimit – Hinweis im Seitenpanel, wenn das Tageslimit erreicht ist.
 *
 * @workshop nuxt
 * @exercise nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen
 */

/* Props */
defineProps<{
  /** Tageslimit; fehlt, solange die Angaben des Servers nicht geladen sind. */
  dailyLimit?: number;
}>();

/* Emits */
const emit = defineEmits<{
  /** Klick auf „Zum Katalog“, um das Panel zu schließen. */
  navigate: [];
}>();
</script>

<template>
  <section class="rounded-xl border border-line bg-paper p-6">
    <h3 class="label-cap">
      Tageslimit erreicht
    </h3>
    <p class="mt-2 text-[15px] leading-relaxed text-ink-soft">
      {{
        dailyLimit === undefined
          ? 'Du hast heute alle Vorschläge genutzt.'
          : `Du hast heute ${dailyLimit} von ${dailyLimit} Vorschlägen genutzt.`
      }}
      Morgen geht’s weiter – bis dahin hilft der Katalog mit Filtern.
    </p>
    <NuxtLink
      to="/destinations"
      class="btn-ghost mt-4 inline-block"
      @click="emit('navigate')"
    >
      Zum Katalog
    </NuxtLink>
  </section>
</template>
