<script setup lang="ts">
/**
 * DestinationsPage – Katalogseite „Reiseziele entdecken“ mit allen Reisezielen.
 *
 * @remarks
 * Lädt die Reiseziele über den Destination-Service und zeigt Lade-, Fehler- und
 * Leerzustand. Das Laden mit `onMounted` ist der Basics-Stand; Pinia Colada und
 * `DestinationList` folgen für Advanced. Filter kommen in Phase 6.
 */

/* Imports */
import { onMounted, ref } from 'vue'

import DestinationCard from '@/components/DestinationCard.vue'
import EmptyState from '@/components/EmptyState.vue'
import ErrorState from '@/components/ErrorState.vue'
import LoadingState from '@/components/LoadingState.vue'
import { type Destination } from '@/schemas/destination.schema'
import { getDestinations } from '@/services/destination.service'

/* Constants */

/* Interfaces / Types */

/* Props */

/* Models */

/* Emits */

/* Slots */

/* Composables */

/* State */
const destinations = ref<Destination[]>([])
const error = ref<string | null>(null)
const isLoading = ref<boolean>(true)

/* Computed Properties */

/* Functions */
const loadDestinations = async () => {
    
    isLoading.value = true
    error.value = null

    getDestinations()
        .then((data) => {
            destinations.value = data
        })
        .catch((err) => {
            error.value = err.message || 'Fehler beim Laden der Reiseziele'
        })
        .finally(() => {
            isLoading.value = false
        })
    
    /*
    try {
        destinations.value = await getDestinations();
    } catch (err) {
        error.value = err instanceof Error ? err.message : 'Fehler beim Laden der Reiseziele';
    } finally {
        isLoading.value = false;
    }
    */

}
/* Watchers */

/* Lifecycle Hooks */
onMounted(() => {
    void loadDestinations()
})

/* Expose */
</script>

<template>
  <section class="page-container py-10">
    <header class="mb-8">
      <h1 class="font-display text-4xl">
        Reiseziele entdecken
      </h1>
      <p class="mt-2 text-[15px] text-ink-soft">
        Stöbern geht ohne Konto. Zum Speichern in der eigenen Wishlist meldest du dich an.
      </p>
    </header>

    <LoadingState
      v-if="isLoading"
      message="Reiseziele werden geladen …"
    />

    <ErrorState
      v-else-if="error"
      title="Reiseziele konnten nicht geladen werden"
      :message="error"
      @retry="loadDestinations"
    />

    <EmptyState
      v-else-if="destinations.length === 0"
      title="Keine Reiseziele gefunden"
      description="Es sind aktuell keine Reiseziele verfügbar. Bitte versuche es später erneut."
    />

    <ul
      v-else
      class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
    >
      <li
        v-for="destination in destinations"
        :key="destination.id"
        class="grid"
      >
        <DestinationCard :destination="destination" />
      </li>
    </ul>
  </section>
</template>