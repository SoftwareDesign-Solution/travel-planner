<script setup lang="ts">
/**
 * EditDeleteActions – Aktionszeile eines Wishlist-Eintrags: „Bearbeiten“ und „Löschen“ mit Rückfrage.
 *
 * @remarks
 * „Löschen“ fragt in derselben Zeile nach („Wirklich entfernen?“), statt einen
 * Browser-Dialog zu öffnen; der Fokus springt dabei auf „Abbrechen“, damit ein
 * versehentliches Enter nichts löscht. „Bearbeiten“ ist bis zu den Formularen
 * (Phase 10) gesperrt, solange `editable` nicht gesetzt ist (React: ohne `onEdit`).
 *
 * Seit Phase 11 in `src/components`, weil Wishlist und Reisen sie nutzen;
 * `confirmHint` ergänzt die Rückfrage, z. B. „Das Ziel bleibt in deiner Wishlist.“
 */

/* Imports */
import { nextTick, ref, useTemplateRef, watch } from 'vue';

/* Props */
withDefaults(
  defineProps<{
    /** Name des Eintrags für den Screenreader, z. B. „Kyoto“. */
    title: string;
    /** „Bearbeiten“ ist bedienbar; sonst gesperrt. */
    editable?: boolean;
    /** Löschen läuft gerade. */
    deleting?: boolean;
    /** Zusatz zur Rückfrage „Wirklich entfernen?“. */
    confirmHint?: string;
  }>(),
  { editable: false, deleting: false, confirmHint: undefined },
);

/* Emits */
const emit = defineEmits<{
  /** Klick auf „Bearbeiten“ (React: `onEdit`). */
  edit: [];
  /** Löschen wurde bestätigt (React: `onDelete`). */
  delete: [];
}>();

/* Composables */
const cancelButton = useTemplateRef<HTMLButtonElement>('cancelButton');

/* State */
const isConfirming = ref(false);

/* Functions */

function handleConfirm() {
  isConfirming.value = false;
  emit('delete');
}

/* Watchers */
// Sicherer Standard: Fokus auf „Abbrechen“, sobald die Rückfrage erscheint
// (`nextTick`: erst nach dem Rendern existiert der Button)
watch(isConfirming, async (confirming) => {
  if (!confirming) return;
  await nextTick();
  cancelButton.value?.focus();
});
</script>

<template>
  <div
    v-if="isConfirming"
    role="group"
    :aria-label="`${title} entfernen?`"
    class="flex items-center gap-2 pt-1"
  >
    <!-- Vor Phase 11: ohne Zusatz
    <span class="flex-1 text-[13px] font-medium text-ink">Wirklich entfernen?</span>
    -->
    <span class="flex-1 text-[13px] font-medium text-ink">
      Wirklich entfernen?
      <span
        v-if="confirmHint"
        class="font-normal text-ink-soft"
      > {{ confirmHint }}</span>
    </span>
    <button
      ref="cancelButton"
      type="button"
      class="btn-ghost cursor-pointer px-3 py-2"
      @click="isConfirming = false"
    >
      Abbrechen
    </button>
    <button
      type="button"
      class="btn-error cursor-pointer px-3 py-2"
      @click="handleConfirm"
    >
      Entfernen
    </button>
  </div>

  <div
    v-else
    class="flex gap-2 pt-1"
  >
    <button
      type="button"
      :disabled="!editable"
      :aria-label="`${title} bearbeiten`"
      :title="editable ? undefined : 'Bearbeiten folgt'"
      class="focus-ring flex-1 cursor-pointer rounded-lg border border-field bg-paper py-2.5 text-[13px] font-semibold hover:bg-shell disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-paper"
      @click="emit('edit')"
    >
      Bearbeiten
    </button>
    <button
      type="button"
      :disabled="deleting"
      :aria-label="`${title} löschen`"
      class="focus-ring cursor-pointer rounded-lg border border-field bg-white px-3.5 py-2.5 text-[13px] font-medium text-coral hover:border-coral disabled:cursor-wait disabled:opacity-60"
      @click="isConfirming = true"
    >
      {{ deleting ? 'Wird entfernt …' : 'Löschen' }}
    </button>
  </div>
</template>
