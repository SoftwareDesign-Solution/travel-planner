<script setup lang="ts">
/**
 * Default-Layout – Seitenrahmen für Katalog, Detailseite und Wishlist.
 *
 * @remarks
 * Nuxt nimmt dieses Layout für jede Seite ohne eigenes `layout` in
 * `definePageMeta`. Die Seite kommt über den Standard-Slot. Header und
 * Sprunglink folgen mit der App-Shell (Phase 4; Vue: `MainLayout`).
 */
</script>

<template>
  <div class="flex min-h-screen flex-col">
    <main
      id="main-content"
      class="flex-1"
    >
      <slot />
    </main>
  </div>
</template>
