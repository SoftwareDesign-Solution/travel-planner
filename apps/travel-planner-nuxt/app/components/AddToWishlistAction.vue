<script setup lang="ts">
/**
 * AddToWishlistAction – Aktionszeile einer Katalogkarte: „Zur Wishlist“ bzw. „In deiner Wishlist“.
 *
 * @remarks
 * Wird über den Slot `actions` der `DestinationList` bzw. `DestinationCard`
 * eingesetzt. Bereits gemerkte Reiseziele zeigen einen gesperrten Hinweis;
 * während des Speicherns ist der Button gesperrt. Mit `disabled` bleibt er
 * gesperrt, solange noch unklar ist, ob das Ziel schon gemerkt ist (Wishlist
 * lädt noch).
 *
 * @workshop nuxt
 * @exercise nuxt/11.3 CRUD-Funktionen für die Wishlist implementieren\Wishlist-Seite und Merken-Button verbinden
 */

/* Props */
withDefaults(
  defineProps<{
    /** Reiseziel ist schon in der Wishlist. */
    added: boolean;
    /** Speichern läuft gerade. */
    pending?: boolean;
    /** Vorübergehend gesperrt, z. B. solange die Wishlist noch lädt. */
    disabled?: boolean;
    /** Name des Reiseziels für den Screenreader, z. B. „Kyoto“. */
    title: string;
  }>(),
  { pending: false, disabled: false },
);

/* Emits */
const emit = defineEmits<{
  /** Klick auf „Zur Wishlist“ (React: `onAdd`). */
  add: [];
}>();
</script>

<template>
  <button
    v-if="added"
    type="button"
    disabled
    class="w-full rounded-lg border border-teal-line bg-teal-soft py-3 text-[13px] font-semibold text-teal-ink"
  >
    <span aria-hidden="true">✓ </span>In deiner Wishlist
  </button>
  <button
    v-else
    type="button"
    :disabled="pending || disabled"
    :aria-label="`${title} zur Wishlist hinzufügen`"
    class="btn-primary w-full cursor-pointer py-3 disabled:cursor-wait disabled:opacity-60"
    @click="emit('add')"
  >
    {{ pending ? 'Wird gemerkt …' : '+ Zur Wishlist' }}
  </button>
</template>
