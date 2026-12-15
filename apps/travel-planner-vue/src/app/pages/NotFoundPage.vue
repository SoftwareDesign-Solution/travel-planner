<script setup lang="ts">
/**
 * NotFoundPage – Seite für unbekannte URLs (Catch-all-Route `:pathMatch(.*)*`).
 *
 * @remarks
 * Zeigt die aufgerufene Adresse an (React: `useLocation().pathname`, Vue:
 * `useRoute().path`).
 */

/* Imports */
import { useRoute } from 'vue-router';

import NotFoundState from '@/components/NotFoundState.vue';

/* Composables */
const route = useRoute();
</script>

<template>
  <section class="page-container py-10">
    <NotFoundState
      title="Seite nicht gefunden"
      :description="`Unter „${route.path}“ gibt es keine Seite.`"
    />
  </section>
</template>
