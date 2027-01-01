<script setup lang="ts">
/**
 * App – Wurzelkomponente der Nuxt-App.
 *
 * @remarks
 * `<UApp>` stellt die Komponenten von Nuxt UI bereit: `de` übersetzt ihre eingebauten
 * Texte, z. B. die `aria-label` der Pagination. Toasts nutzt die App nicht.
 */

/* Imports */
import { de } from '@nuxt/ui/locale';
/** @exercise-begin nuxt/04.1 Reiseziel-Detailseiten für Suchmaschinen optimieren\Seitentitel vergeben */
/** @solution-start */

/* Composables */
const { brand } = useAppConfig();

// Vorlage für alle Seitentitel: „Ziele entdecken · Travel Planner“
useHead({
  titleTemplate: (title) => (title ? `${title} · ${brand.name}` : brand.name),
});
/** @solution-end */
/** @exercise-end */
</script>

<template>
  <UApp
    :locale="de"
    :toaster="null"
  >
    <!-- @exercise-begin nuxt/01.1 Grundgerüst des Travel Planners erstellen\Layout einbinden -->
    <!-- @solution-start -->
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
    <!-- @solution-end -->
    <!-- @exercise-starter
    <h1 class="page-container py-10 font-display text-4xl">
      Travel Planner
    </h1>
    -->
    <!-- @exercise-end -->
  </UApp>
</template>
