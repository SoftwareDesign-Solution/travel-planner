<script setup lang="ts">
/**
 * EditWishlistEntryDialog – Modal „Eintrag bearbeiten“ für einen Wishlist-Eintrag.
 *
 * @remarks
 * Nutzt dasselbe {@link WishlistEntryForm} wie „Ziel hinzufügen“, mit den Werten
 * des Eintrags als Startwerten (`toWishlistFormInput`). Ist `entry` gesetzt, ist
 * der Dialog offen. Basics: direkter Aufruf des Service mit lokalem
 * Fehlerzustand (auskommentiert). Advanced: zuerst über den Pinia-Store
 * (`editWishlistEntry`, auskommentiert), dann – aktiv – über die
 * Pinia-Colada-Mutation `useEditWishlistEntryMutation`.
 */

/* Imports */
import { computed } from 'vue';

import {
  toWishlistFormInput,
  type Wishlist,
  type WishlistFormValues,
} from '@/schemas/wishlist.schema';

import Modal from '@/components/Modal.vue';

import { useEditWishlistEntryMutation } from '../mutations/wishlist.mutations';
// import { useWishlistStore } from '../store/wishlist.store';
import WishlistEntryForm from './WishlistEntryForm.vue';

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

/* Composables */

// Basics: Service direkt aufrufen, Fehler lokal
// import { ref } from 'vue';
// import { toApiError } from '@/services/api-client';
// import { replaceWishlistEntry } from '../services/wishlist.service';
// const formError = ref<string | null>(null);
//
// async function handleSubmit(values: WishlistFormValues) {
//   if (!props.entry) return;
//   formError.value = null;
//   try {
//     await replaceWishlistEntry({ ...props.entry, ...values });
//     emit('close');
//   } catch (cause) {
//     formError.value = toApiError(cause).message;
//   }
// }
//
// function handleClose() {
//   formError.value = null;
//   emit('close');
// }

// Advanced (vor Pinia Colada): über den Wishlist-Store
// const wishlistStore = useWishlistStore();
// const formError = computed(() => wishlistStore.editError);
//
// async function handleSubmit(values: WishlistFormValues) {
//   if (!props.entry) return;
//   if (await wishlistStore.editWishlistEntry(props.entry, values)) {
//     emit('close');
//   }
// }
//
// function handleClose() {
//   wishlistStore.clearEditError();
//   emit('close');
// }

/** Advanced: Anfrage und Fehler über Pinia Colada. */
const editMutation = useEditWishlistEntryMutation();

/* Computed Properties */
/** Fehlermeldung vom Server aus der Mutation. */
const formError = computed(() => editMutation.error.value?.message ?? null);

/* Methods */

/** Speichert die Änderungen; bei Erfolg schließen, sonst bleibt der Dialog offen. */
async function handleSubmit(values: WishlistFormValues) {
  if (!props.entry) return;
  try {
    await editMutation.mutateAsync({ entry: props.entry, values });
    emit('close');
  } catch {
    // Fehler zeigt das Formular über `formError`
  }
}

/** Schließen und einen alten Fehler verwerfen. */
function handleClose() {
  editMutation.reset();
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
