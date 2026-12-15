<script setup lang="ts">
/**
 * MainLayout – Seitenrahmen mit Header für Katalog, Detailseite und Wishlist.
 *
 * @remarks
 * Layout-Route des Routers: Die aktuelle Seite wird über `<RouterView />` unter
 * dem Header gerendert (React: `<Outlet />`). Vor dem Routing kam der Inhalt über
 * den Standard-Slot (auskommentiert).
 */

/* Imports */
import AppHeader from '@/components/AppHeader.vue';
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
    
    <!-- Vor dem Routing: Inhalt über den Standard-Slot
    <main class="flex-1">
      <slot />
    </main>
    -->
    <main
      id="main-content"
      class="flex-1"
    >
      <RouterView />
    </main>
  </div>
</template>