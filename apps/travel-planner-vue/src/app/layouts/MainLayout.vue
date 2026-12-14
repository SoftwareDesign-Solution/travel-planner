<script setup lang="ts">
/**
 * MainLayout – Seitenrahmen mit Header für Katalog, Detailseite und Wishlist.
 *
 * @remarks
 * Rendert den Seiteninhalt über den Standard-Slot unter dem Header. Ab dem
 * Routing (Phase 7) wird das Layout zur Layout-Route, die die aktuelle Seite
 * über `<RouterView />` rendert.
 */

/* Imports */
import AppHeader from '@/components/AppHeader.vue';
</script>

<template>
  <div class="flex min-h-screen flex-col">
    <AppHeader />
    <main class="flex-1">
      <slot />
    </main>
  </div>
</template>