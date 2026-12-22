<script setup lang="ts">
/**
 * AddWishlistEntryDialog – Modal „Ziel hinzufügen“ für eigene Wishlist-Einträge.
 *
 * @remarks
 * Wird vom Header geöffnet. Speichert mit `$fetch` an `POST /api/wishlist`; die
 * Server-Route prüft die Rohwerte mit `wishlistFormSchema` und legt den Eintrag
 * für den angemeldeten Benutzer an. Danach lädt `refreshNuxtData('wishlist')`
 * die gemeinsame Wishlist neu, der Dialog schließt und es geht zur Wishlist.
 *
 * Vue-App zum Vergleich: Pinia-Colada-Mutation `useCreateWishlistEntryMutation`.
 */

/* Imports */
import type { WishlistFormInput } from '#shared/schemas/wishlist.schema';

/* Props */
defineProps<{
  /** Dialog geöffnet. */
  open: boolean;
}>();

/* Emits */
const emit = defineEmits<{
  /** Dialog schließen. */
  close: [];
}>();

/* State */

/** Fehlermeldung vom Server. */
const formError = ref<string | null>(null);

/* Methods */

/** Speichert den Eintrag; bei Erfolg schließen und zur Wishlist wechseln. */
async function handleSubmit(values: WishlistFormInput) {
  formError.value = null;
  try {
    await $fetch('/api/wishlist', { method: 'POST', body: values });
    await refreshNuxtData('wishlist');
    emit('close');
    await navigateTo('/wishlist');
  } catch (error) {
    formError.value = toServerErrorMessage(error);
  }
}

/** Schließen und einen alten Fehler verwerfen, damit er beim nächsten Öffnen nicht mehr steht. */
function handleClose() {
  formError.value = null;
  emit('close');
}
</script>

<template>
  <Modal
    :open="open"
    title="Ziel hinzufügen"
    @close="handleClose"
  >
    <WishlistEntryForm
      submit-label="Zur Wishlist hinzufügen"
      :form-error="formError"
      @submit="handleSubmit"
    />
  </Modal>
</template>
