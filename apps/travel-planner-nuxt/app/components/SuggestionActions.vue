<script setup lang="ts">
/**
 * SuggestionActions – Aktionszeile eines Vorschlags.
 *
 * @remarks
 * - Katalogziel: „+ Zur Wishlist“ speichert sofort über dieselbe Server-Route wie im
 *   Katalog (`POST /api/wishlist`).
 * - Neues Ziel: „Prüfen & hinzufügen“ öffnet nur das Formular. Angaben der KI
 *   landen nie ungeprüft in der Wishlist.
 *
 * Nach dem Übernehmen zeigt die Zeile „✓ In deiner Wishlist“, das Panel bleibt offen.
 *
 * @workshop nuxt
 * @exercise nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen
 */

/* Imports */
import type { NewSuggestion } from '#shared/schemas/suggestion.schema';
import type { SuggestionItem } from '~/utils/suggestion-item';

/* Props */
const props = defineProps<{
  /** Vorschlag, zu dem die Aktionen gehören. */
  item: SuggestionItem;
  /** Vorschlag steht schon in der Wishlist. */
  added: boolean;
}>();

/* Emits */
const emit = defineEmits<{
  /** Katalogziel gespeichert. */
  added: [];
  /** Neues Ziel im Formular prüfen. */
  review: [suggestion: NewSuggestion];
  /** Karte ausblenden. */
  hide: [];
}>();

/* State */
const isPending = ref(false);
/** Fehlermeldung vom Server. */
const error = ref<string | null>(null);

/* Computed Properties */
const title = computed(() =>
  isExistingHit(props.item) ? props.item.destination.title : props.item.title,
);

/* Functions */
async function handleAdd() {
  if (!isExistingHit(props.item)) {
    emit('review', props.item);
    return;
  }
  const { id: destinationId } = props.item.destination;
  error.value = null;
  isPending.value = true;
  try {
    await $fetch('/api/wishlist', { method: 'POST', body: { destinationId } });
    // Die Seite hinter dem Panel zeigt den neuen Eintrag sofort
    await refreshNuxtData('wishlist');
    emit('added');
  } catch (cause) {
    error.value = toServerErrorMessage(cause);
  } finally {
    isPending.value = false;
  }
}
</script>

<template>
  <div>
    <div class="flex gap-2">
      <div class="flex-1">
        <AddToWishlistAction
          v-if="isExistingHit(item) || added"
          :added="added"
          :pending="isPending"
          :title="title"
          @add="handleAdd"
        />
        <button
          v-else
          type="button"
          :aria-label="`${title} prüfen und hinzufügen`"
          class="btn-primary w-full cursor-pointer py-3"
          @click="handleAdd"
        >
          Prüfen & hinzufügen
        </button>
      </div>
      <button
        type="button"
        :aria-label="`${title} ausblenden`"
        class="btn-ghost shrink-0 cursor-pointer"
        @click="emit('hide')"
      >
        Ausblenden
      </button>
    </div>
    <p
      v-if="error"
      role="alert"
      class="error-msg"
    >
      <span aria-hidden="true">!</span> {{ error }}
    </p>
  </div>
</template>
