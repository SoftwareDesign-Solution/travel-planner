<script setup lang="ts">
/**
 * CompareButton – merkt ein Reiseziel für den Vergleich vor.
 *
 * @workshop nuxt
 * @exercise nuxt/05.2 Reiseziele für einen Vergleich vormerken\Auswahl anzeigen
 */

/* Props */
const props = defineProps<{
  /** ID des Reiseziels. */
  id: number;
  /** Name des Reiseziels für den Screenreader, z. B. „Kyoto“. */
  title: string;
}>();

/* Composables */
const { ids, toggle } = useComparison();

/* Computed Properties */
const isSelected = computed(() => ids.value.includes(props.id));
</script>

<template>
  <button
    type="button"
    :aria-pressed="isSelected"
    :aria-label="`${title} vergleichen`"
    class="btn-ghost w-full cursor-pointer"
    @click="toggle(id)"
  >
    {{ isSelected ? '✓ Im Vergleich' : 'Vergleichen' }}
  </button>
</template>
