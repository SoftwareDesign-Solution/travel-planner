<script setup lang="ts">
/**
 * AddWishlistEntryDialog – Modal „Ziel hinzufügen“ für eigene Wishlist-Einträge.
 *
 * @remarks
 * Wird vom Header geöffnet. Speichert mit `$fetch` an `POST /api/wishlist`; die
 * Server-Route prüft die Rohwerte mit `wishlistFormSchema` und legt den Eintrag
 * für den angemeldeten Benutzer an. Danach lädt `refreshNuxtData('wishlist')`
 * die gemeinsame Wishlist neu, und der Dialog schließt. Wie es weitergeht, entscheidet
 * die aufrufende Komponente über `success`: Vom Header aus geht es zur Wishlist.
 *
 * Ab Phase 11a öffnet auch das Seitenpanel „KI-Vorschläge“ diesen Dialog, um neue
 * Ziele vor dem Speichern zu prüfen: mit Startwerten und Hinweis. Dort bleibt nach
 * `success` das Panel offen.
 *
 * Vue-App zum Vergleich: Pinia-Colada-Mutation `useCreateWishlistEntryMutation`.
 */

/* Imports */
import type { SuggestionExtras } from '#shared/schemas/destination-details.schema';
import type { WishlistFormInput } from '#shared/schemas/wishlist.schema';

/* Props */
// Vor Phase 11a: nur `open`
const props = withDefaults(
  defineProps<{
    /** Dialog geöffnet. */
    open: boolean;
    /** Startwerte; ohne Angabe beginnt das Formular leer. */
    defaultValues?: WishlistFormInput;
    /** Slug und Zusatzinformationen eines KI-Vorschlags für die Detailseite. */
    extras?: SuggestionExtras;
    /** Hinweis über dem Formular. */
    hint?: string;
    /** Beschriftung des Absende-Buttons. */
    submitLabel?: string;
  }>(),
  {
    defaultValues: undefined,
    extras: undefined,
    hint: undefined,
    submitLabel: 'Zur Wishlist hinzufügen',
  },
);

/* Emits */
const emit = defineEmits<{
  /** Dialog schließen. */
  close: [];
  /** Eintrag gespeichert; kommt vor `close`. */
  success: [];
}>();

/* State */

/** Fehlermeldung vom Server. */
const formError = ref<string | null>(null);

/* Methods */

/** Speichert den Eintrag; bei Erfolg melden und schließen. */
async function handleSubmit(values: WishlistFormInput) {
  formError.value = null;
  try {
    // Vor Phase 11a: body: values; ohne `extras` fehlt das Feld in der Anfrage
    await $fetch('/api/wishlist', { method: 'POST', body: { ...values, extras: props.extras } });
    await refreshNuxtData('wishlist');
    emit('success');
    emit('close');
    // Vor Phase 11a: immer zur Wishlist, jetzt über `success` im Header
    // await navigateTo('/wishlist');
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
    <p
      v-if="hint"
      class="mb-5 rounded-lg border border-line bg-paper px-4 py-3 text-[13.5px] text-ink-soft"
    >
      {{ hint }}
    </p>
    <WishlistEntryForm
      :default-values="defaultValues"
      :submit-label="submitLabel"
      :form-error="formError"
      @submit="handleSubmit"
    />
  </Modal>
</template>
