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
 *
 * „Prüfen & hinzufügen“ öffnet {@link AddWishlistEntryDialog} über dem Panel.
 *
 * @workshop nuxt
 * @exercise nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen
 */

/* Imports */
import type { NewSuggestion } from '#shared/schemas/suggestion.schema';

/* Composables */
const { loggedIn } = useUserSession();
const route = useRoute();
const suggestions = useSuggestions();

/* State */

/** Seitenpanel geöffnet. */
const isOpen = ref(false);
/** Neues Ziel, das gerade im Formular geprüft wird. */
const reviewed = shallowRef<NewSuggestion | null>(null);

/* Computed Properties */
const reviewedValues = computed(() =>
  reviewed.value ? toSuggestionFormInput(reviewed.value) : undefined,
);
/** Slug und Zusatzinformationen für die Detailseite; stehen nicht im Formular. */
const reviewedExtras = computed(() => {
  if (!reviewed.value) return undefined;
  const { slug, details } = reviewed.value;
  return { slug, details };
});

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

/** Neues Ziel gespeichert: Die Karte zeigt danach „In deiner Wishlist“. */
function handleReviewSuccess() {
  if (reviewed.value) suggestions.markAsAdded(reviewed.value);
}

/* Watchers */

// Seite verlassen (z. B. Zurück-Taste): Panel schließen, damit es die neue Seite nicht verdeckt
watch(
  () => route.path,
  () => {
    isOpen.value = false;
    reviewed.value = null;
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
    @review="reviewed = $event"
  />
  <AddWishlistEntryDialog
    :open="reviewed !== null"
    :default-values="reviewedValues"
    :extras="reviewedExtras"
    hint="Die Angaben der KI sind Schätzungen. Bitte prüfe sie und ergänze, was fehlt."
    submit-label="Ziel speichern"
    @success="handleReviewSuccess"
    @close="reviewed = null"
  />
</template>
