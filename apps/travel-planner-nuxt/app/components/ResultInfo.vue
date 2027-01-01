<script setup lang="ts">
/**
 * ResultInfo – Ergebniszeile über dem Raster: „Ziele 5–8 von 12“ und „Pro Seite“.
 *
 * @remarks
 * Die Links von `WishlistPagination` springen hierher (`#ergebnisse`). Nach dem
 * Blättern bekommt der Text den Fokus (`tabindex="-1"`), mit der Tastatur geht es
 * an den Ergebnissen weiter. `aria-live` sagt Änderungen an, auch beim Filtern.
 *
 * „Pro Seite“ schreibt `pageSize` in die Adresse und beginnt wieder bei Seite 1;
 * die Filter bleiben. Die Seite lädt dann über die reaktive `query` neu.
 *
 * Next.js zum Vergleich: `ResultInfo`, `PageSizeSelect` und `FocusOnPageChange`
 * sind dort getrennt, weil nur die letzten beiden im Browser laufen.
 *
 * @workshop nuxt
 * @exercise nuxt/22.2 Filterung der Wishlist mit einem KI-Agenten auf den Server verlagern\Paginierung ergänzen
 */

/* Props */
const props = defineProps<{
  /** Aktuelle Seite, ab 1. */
  page: number;
  /** Treffer pro Seite. */
  pageSize: number;
  /** Anzahl aller Treffer. */
  total: number;
}>();

/* Composables */
const route = useRoute();
const id = useId();
const rowElement = useTemplateRef('row');
const resultElement = useTemplateRef('result');

/* Computed Properties */

/** Auswahl; `pageSize=1` steht nicht darin, muss aber sichtbar sein, wenn es in der Adresse steht. */
const options = computed(() =>
  PAGE_SIZES.some((size) => size === props.pageSize)
    ? [...PAGE_SIZES]
    : [props.pageSize, ...PAGE_SIZES],
);

/* Functions */

/** Andere Seitengröße: zurück auf Seite 1, Filter bleiben. */
function handlePageSizeChange(event: Event) {
  const pageSize = (event.target as HTMLSelectElement).value;
  void navigateTo({ query: { ...route.query, pageSize, page: 1 }, hash: route.hash });
}

/* Watchers */

// Nach dem Blättern Fokus auf die Ergebniszeile. Wer gerade „Pro Seite“ bedient, behält ihn dort.
watch(
  () => props.page,
  () => {
    if (!route.hash || rowElement.value?.contains(document.activeElement)) return;
    resultElement.value?.focus({ preventScroll: true });
  },
  { flush: 'post' },
);
</script>

<template>
  <div
    ref="row"
    class="mb-6 flex items-center justify-between gap-4 border-b border-line pb-3"
  >
    <p
      id="ergebnisse"
      ref="result"
      tabindex="-1"
      aria-live="polite"
      class="scroll-mt-6 font-mono text-[13px] text-ink-soft outline-none"
    >
      Ziele
      <strong class="font-semibold text-ink">{{ resultRange(page, pageSize, total) }}</strong>
      von
      <strong class="font-semibold text-ink">{{ total }}</strong>
    </p>
    <div class="flex shrink-0 items-center gap-2">
      <label
        :for="id"
        class="font-mono text-[13px] text-ink-soft"
      >
        Pro Seite
      </label>
      <select
        :id="id"
        :value="pageSize"
        class="field w-20 cursor-pointer py-1.5"
        @change="handlePageSizeChange"
      >
        <option
          v-for="size in options"
          :key="size"
          :value="size"
        >
          {{ size }}
        </option>
      </select>
    </div>
  </div>
</template>
