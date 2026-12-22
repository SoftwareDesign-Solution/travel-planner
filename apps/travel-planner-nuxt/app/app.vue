<script setup lang="ts">
/**
 * App – Wurzelkomponente der Nuxt-App.
 *
 * @remarks
 * `<NuxtLayout>` wählt das Layout aus `app/layouts/` (Standard: `default.vue`,
 * Login und Registrierung später `auth.vue` per `definePageMeta`), `<NuxtPage>`
 * rendert die Seite aus `app/pages/` (Vue: `<RouterView />` im Layout).
 */
</script>

<template>
  <!-- Vor der Projektstruktur: Startseite des Nx-Generators
  <main>
    <h1 class="text-3xl font-bold text-red-500">
      travel-planner-nuxt
    </h1>
  </main>
  -->
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
