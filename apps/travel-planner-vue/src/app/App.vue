<script setup lang="ts">
/**
 * App – Wurzelkomponente; rendert die aktuelle Route über `<RouterView />`.
 *
 * @remarks
 * Layout und Seiten kommen aus dem Router (`app/router.ts`). Vorher wurden hier
 * Komponenten zum Ausprobieren eingebunden (auskommentiert).
 */

// Vor dem Routing: Komponenten und Testdaten zum Ausprobieren
// import DestinationCard from '@/components/DestinationCard.vue';
// import EmptyState from '@/components/EmptyState.vue';
// import ErrorState from '@/components/ErrorState.vue';
// import LoadingState from '@/components/LoadingState.vue';
// import DestinationsPage from '@/features/destinations/pages/DestinationsPage.vue';
// import { CardDestination } from '@/schemas/destination.schema.js';
//
// import MainLayout from './layouts/MainLayout.vue';
//
// const destination: CardDestination = {
//   title: 'Paris',
//   description: 'Die Stadt der Liebe',
//   imageUrl: "https://images.unsplash.com/photo-1506377585622-bedcbb027afc?auto=format&fit=crop&w=1600&q=85",
//   tags: ['Romantik', 'Kultur', 'Essen'],
//   duration: 5,
//   durationMax: 7,
//   price: 1200,
//   country: 'Frankreich',
//   season: 'Frühling'
// };
</script>

<template>
  <!--
  <MainLayout>
    <DestinationsPage />
  </MainLayout>
  -->
  <RouterView />
</template>
