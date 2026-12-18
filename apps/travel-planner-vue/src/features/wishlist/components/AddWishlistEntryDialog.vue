<script setup lang="ts">
/**
 * AddWishlistEntryDialog – Modal „Ziel hinzufügen“ für eigene Wishlist-Einträge.
 *
 * @remarks
 * Wird vom Header geöffnet. Nach dem Speichern schließt der Dialog und führt zur
 * Wishlist, wo der neue Eintrag erscheint. Basics: direkter Aufruf des Service
 * mit lokalem Fehlerzustand, Benutzer aus dem Sitzungsspeicher (auskommentiert).
 * Advanced: zuerst über den Pinia-Store (`createWishlistEntry`, auskommentiert),
 * dann – aktiv – über die Pinia-Colada-Mutation `useCreateWishlistEntryMutation`,
 * die den Eintrag direkt in die geladene Wishlist übernimmt.
 */

/* Imports */
import { computed } from 'vue';
import { useRouter } from 'vue-router';

import type { WishlistFormValues } from '@/schemas/wishlist.schema';

import Modal from '@/components/Modal.vue';
import { useAuthStore } from '@/features/auth';

import { useCreateWishlistEntryMutation } from '../mutations/wishlist.mutations';
// import { useWishlistStore } from '../store/wishlist.store';
import WishlistEntryForm from './WishlistEntryForm.vue';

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

/* Composables */
const router = useRouter();
const authStore = useAuthStore();

// Basics: Service direkt aufrufen, Fehler lokal, Benutzer aus dem Sitzungsspeicher
// import { ref } from 'vue';
// import { loadSession } from '@/utils/auth-storage';
// import { createOwnWishlistEntry } from '../services/wishlist.service';
// import { toApiError } from '@/services/api-client';
// const formError = ref<string | null>(null);
//
// async function handleSubmit(values: WishlistFormValues) {
//   const user = loadSession()?.user;
//   if (!user) return;
//   formError.value = null;
//   try {
//     await createOwnWishlistEntry(values, user.id);
//     emit('close');
//     await router.push('/wishlist');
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
// const formError = computed(() => wishlistStore.createError);
//
// async function handleSubmit(values: WishlistFormValues) {
//   if (!authStore.currentUser) return;
//   if (await wishlistStore.createWishlistEntry(values, authStore.currentUser.id)) {
//     emit('close');
//     await router.push('/wishlist');
//   }
// }
//
// function handleClose() {
//   wishlistStore.clearCreateError();
//   emit('close');
// }

/** Advanced: Anfrage und Fehler über Pinia Colada. */
const createMutation = useCreateWishlistEntryMutation();

/* Computed Properties */
/** Fehlermeldung vom Server aus der Mutation. */
const formError = computed(() => createMutation.error.value?.message ?? null);

/* Methods */

/** Speichert den Eintrag; bei Erfolg schließen und zur Wishlist wechseln. */
async function handleSubmit(values: WishlistFormValues) {
  if (!authStore.currentUser) return;
  try {
    await createMutation.mutateAsync({ values, userId: authStore.currentUser.id });
    emit('close');
    await router.push('/wishlist');
  } catch {
    // Fehler zeigt das Formular über `formError`; der Dialog bleibt offen
  }
}

/** Schließen und einen alten Fehler verwerfen, damit er beim nächsten Öffnen nicht mehr steht. */
function handleClose() {
  createMutation.reset();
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
