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
// Markenname aus der App-Config des Layers `ui` (Phase 11b)
const { brand } = useAppConfig();

useHead({
  // Vorher: Name fest eingetragen
  // titleTemplate: (title) => (title ? `${title} · Travel Planner` : 'Travel Planner'),
  titleTemplate: (title) => (title ? `${title} · ${brand.name}` : brand.name),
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
