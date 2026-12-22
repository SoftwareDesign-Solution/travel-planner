<script setup lang="ts">
/**
 * App – Wurzelkomponente der Nuxt-App.
 *
 * @remarks
 * `<NuxtLayout>` wählt das Layout aus `app/layouts/` (Standard: `default.vue`,
 * Login und Registrierung später `auth.vue` per `definePageMeta`), `<NuxtPage>`
 * rendert die Seite aus `app/pages/` (Vue: `<RouterView />` im Layout).
 *
 * `useHead` setzt die Titel-Vorlage für alle Seiten: Eine Seite mit
 * `useHead({ title: 'Ziele entdecken' })` heißt im Browser-Tab
 * „Ziele entdecken · Travel Planner“ (Next.js: `metadata.title.template`).
 */

/* Composables */
useHead({
  titleTemplate: (title) => (title ? `${title} · Travel Planner` : 'Travel Planner'),
});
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
