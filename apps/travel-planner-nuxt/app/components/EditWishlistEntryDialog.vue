<script setup lang="ts">
/**
 * EditWishlistEntryDialog – Modal „Eintrag bearbeiten“ für einen Wishlist-Eintrag.
 *
 * @remarks
 * Dasselbe {@link WishlistEntryForm} wie „Ziel hinzufügen“, mit den Werten des
 * Eintrags als Startwerten (`toWishlistFormInput`). Ist `entry` gesetzt, ist
 * der Dialog offen. Speichert mit `$fetch` an `PUT /api/wishlist/:id`, danach
 * lädt `refreshNuxtData('wishlist')` die Wishlist neu und der Dialog schließt.
 *
 * Vue-App zum Vergleich: Pinia-Colada-Mutation `useEditWishlistEntryMutation`.
 *
 * @workshop nuxt
 * @exercise nuxt/12.3 Formular für eigene Ziele mit Validierung erstellen\Einträge bearbeiten
 */

/* Imports */
import {
  toWishlistFormInput,
  type Wishlist,
  type WishlistFormInput,
} from '#shared/schemas/wishlist.schema';

/* Props */
const props = defineProps<{
  /** Zu bearbeitender Eintrag; `null` = Dialog geschlossen. */
  entry: Wishlist | null;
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

/** Speichert die Änderungen; bei Erfolg schließen, sonst bleibt der Dialog offen. */
async function handleSubmit(values: WishlistFormInput) {
  if (!props.entry) return;
  formError.value = null;
  try {
    await $fetch(`/api/wishlist/${props.entry.id}`, { method: 'PUT', body: values });
    /** @exercise-begin nuxt/13.2 Wishlist nach Änderungen aktualisieren\Nach Änderungen neu laden */
    /** @solution-start */
    await refreshNuxtData('wishlist');
    /** @solution-end */
    /** @exercise-end */
    emit('close');
  } catch (error) {
    formError.value = toServerErrorMessage(error);
  }
}

/** Schließen und einen alten Fehler verwerfen. */
function handleClose() {
  formError.value = null;
  emit('close');
}
</script>

<template>
  <Modal
    :open="entry !== null"
    title="Eintrag bearbeiten"
    @close="handleClose"
  >
    <!-- Neuer Eintrag = neues Formular mit dessen Startwerten -->
    <WishlistEntryForm
      v-if="entry"
      :key="entry.id"
      :default-values="toWishlistFormInput(entry)"
      submit-label="Änderungen speichern"
      :form-error="formError"
      @submit="handleSubmit"
    />
  </Modal>
</template>
