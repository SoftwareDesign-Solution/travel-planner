<script setup lang="ts">
/**
 * Default-Layout – Seitenrahmen für Katalog, Detailseite und Wishlist.
 *
 * @remarks
 * Nuxt nimmt dieses Layout für jede Seite ohne eigenes `layout` in
 * `definePageMeta`. Die Seite kommt über den Standard-Slot unter dem Header
 * (Vue: `MainLayout` mit `<RouterView />`). `AppHeader` wird wie alle
 * Komponenten aus `app/components/` automatisch importiert.
 *
 * @workshop nuxt
 * @exercise nuxt/01.1 Grundgerüst des Travel Planners erstellen\Layout einbinden
 */
</script>

<template>
  <div class="flex min-h-screen flex-col">
    <!-- Sprunglink für Tastaturnutzer: erst bei Fokus sichtbar -->
    <a
      href="#main-content"
      class="btn-primary sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50"
    >
      Zum Inhalt springen
    </a>

    <AppHeader />

    <main
      id="main-content"
      class="flex-1"
    >
      <slot />
    </main>
  </div>
</template>
