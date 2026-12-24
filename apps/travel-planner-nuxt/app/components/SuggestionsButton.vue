<script setup lang="ts">
/**
 * SuggestionsButton – „✦ KI-Vorschläge“ im Header mit dem Seitenpanel dazu.
 *
 * @remarks
 * Steht im Header und damit im Layout, das beim Seitenwechsel erhalten bleibt.
 * Der Button ist auf jeder Seite zu sehen, und das Composable {@link useSuggestions}
 * behält die letzten Ergebnisse auch nach einem Seitenwechsel.
 *
 * Ohne Anmeldung führt der Klick zum Login und danach zurück auf dieselbe Seite, wie bei
 * „Zur Wishlist“. Die API prüft die Sitzung trotzdem selbst.
 */

/* Composables */
const { loggedIn } = useUserSession();
const route = useRoute();
const suggestions = useSuggestions();

/* State */

/** Seitenpanel geöffnet. */
const isOpen = ref(false);

/* Functions */
async function handleOpen() {
  if (!loggedIn.value) {
    // `fullPath` nimmt die Filter in der Adresse mit
    await navigateTo({ path: '/login', query: { redirect: route.fullPath } });
    return;
  }
  isOpen.value = true;
  await suggestions.loadInfo();
}

/* Watchers */

// Seite verlassen (z. B. Zurück-Taste): Panel schließen, damit es die neue Seite nicht verdeckt
watch(
  () => route.path,
  () => {
    isOpen.value = false;
  },
);
</script>

<template>
  <button
    type="button"
    class="btn-ghost cursor-pointer"
    @click="handleOpen"
  >
    <span aria-hidden="true">✦ </span>KI-Vorschläge
  </button>
  <SuggestionsPanel
    :open="isOpen"
    :suggestions="suggestions"
    @close="isOpen = false"
  />
</template>
