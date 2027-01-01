<script setup lang="ts">
/**
 * WishlistPagination – Seitennavigation mit `UPagination` aus Nuxt UI.
 *
 * @remarks
 * `:to` macht aus jedem Button einen Link mit eigener Adresse: Neuladen zeigt
 * dieselbe Seite, und die Zurück-Taste des Browsers führt zur vorherigen. Filter
 * und Seitengröße bleiben über `...route.query` erhalten.
 *
 * Seitenzahlen, Auslassungen und `aria-label` kommen von `UPagination` (Sprache:
 * `<UApp>` in `app.vue`), Farbe und Größe aus der `app.config.ts` des Layers `ui`.
 * Die Slots ersetzen nur die Icons durch die Zeichen des Entwurfs.
 *
 * Unter `sm` erscheint die kompakte Variante mit „Zurück“ und „Weiter“. Bei nur
 * einer Seite rendert die Komponente nichts.
 *
 * Next.js zum Vergleich: dort ist die ganze Pagination selbst gebaut.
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
  /** Sortierung als Text, z. B. „Name“. */
  sortLabel: string;
}>();

/* Composables */
const route = useRoute();

/* Computed Properties */
const pageCount = computed(() => Math.max(1, Math.ceil(props.total / props.pageSize)));

/* Functions */

/** Ziel eines Links: andere Seite, gleiche Filter, Sprung zur Ergebniszeile. */
function linkTo(page: number) {
  return { query: { ...route.query, page }, hash: '#ergebnisse' };
}
</script>

<template>
  <div
    v-if="pageCount > 1"
    class="mt-6 border-t border-line pt-4"
  >
    <!-- Kompakt für schmale Bildschirme -->
    <nav
      aria-label="Seitennavigation"
      class="flex items-center justify-between gap-3 sm:hidden"
    >
      <ULink
        raw
        :to="linkTo(page - 1)"
        :disabled="page === 1"
        aria-label="Vorherige Seite"
        class="btn-ghost aria-disabled:opacity-50"
      >
        ‹ Zurück
      </ULink>
      <p class="font-mono text-[13px] text-ink-soft">
        Seite {{ page }} von {{ pageCount }}
      </p>
      <ULink
        raw
        :to="linkTo(page + 1)"
        :disabled="page === pageCount"
        aria-label="Nächste Seite"
        class="btn-ghost aria-disabled:opacity-50"
      >
        Weiter ›
      </ULink>
    </nav>

    <!-- Ab sm: alle Steuerelemente -->
    <div class="hidden items-center justify-between gap-4 sm:flex">
      <p class="font-mono text-[13px] text-ink-soft">
        Seite {{ page }} von {{ pageCount }} · sortiert nach {{ sortLabel }}
      </p>
      <UPagination
        :page="page"
        :total="total"
        :items-per-page="pageSize"
        :sibling-count="1"
        show-edges
        :to="linkTo"
        aria-label="Seitennavigation"
      >
        <template #first>
          <UButton
            color="neutral"
            variant="outline"
            label="«"
            :to="linkTo(1)"
          />
        </template>
        <template #prev>
          <UButton
            color="neutral"
            variant="outline"
            label="‹"
            :to="linkTo(page - 1)"
          />
        </template>
        <template #ellipsis>
          <span aria-hidden="true">…</span>
        </template>
        <template #next>
          <UButton
            color="neutral"
            variant="outline"
            label="›"
            :to="linkTo(page + 1)"
          />
        </template>
        <template #last>
          <UButton
            color="neutral"
            variant="outline"
            label="»"
            :to="linkTo(pageCount)"
          />
        </template>
      </UPagination>
    </div>
  </div>
</template>
