<script setup lang="ts">
/**
 * WishlistPage – persönliche Wishlist unter `/wishlist` (nur mit Anmeldung).
 *
 * @remarks
 * Zeigt die gemerkten Reiseziele des angemeldeten Benutzers mit Lade-, Fehler-
 * und Leerzustand. Basics: Laden in `onMounted` mit `ref`s und dem
 * Wishlist-Service (auskommentiert). Aktiv: Wishlist-Store (Pinia) und
 * `DestinationList`. Kopien aus dem Katalog verlinken auf die Detailseite,
 * eigene Einträge haben keine. Jede Karte hat „Bearbeiten“ (ab Phase 10) und
 * „Löschen“ mit Rückfrage (`EditDeleteActions`).
 */

/* Imports */
import { storeToRefs } from 'pinia';
// import { onMounted, ref } from 'vue';
import { computed, ref, watch } from 'vue';

// import { Wishlist } from '@/schemas/wishlist.schema';
import type { Wishlist } from '@/schemas/wishlist.schema';

import DestinationFilters from '@/components/DestinationFilters.vue'
import FormError from '@/components/FormError.vue'
// import DestinationList from '@/features/destinations/components/DestinationList.vue';
// import { DestinationList } from '@/features/destinations';
import DestinationList from '@/components/DestinationList.vue';
// import EmptyState from '@/components/EmptyState.vue';
// import { useAuthStore } from '@/features/auth/store/auth.store';
import { useAuthStore } from '@/features/auth';
import {
  DEFAULT_DESTINATION_FILTER,
  type DestinationFilter,
} from '@/schemas/destination-filter.schema'
import { collectTags, filterDestinations } from '@/utils/filter-destinations'

// import { getWishlist } from '../services/wishlist.service';
// import { getWishlist, removeFromWishlist } from '../services/wishlist.service';
import EditDeleteActions from '../components/EditDeleteActions.vue';
import { useWishlistStore } from '../store/wishlist.store';

/* Constants */

/* Interfaces / Types */

/* Props */

/* Models */

/* Emits */

/* Slots */

/* Composables */
const { currentUser } = storeToRefs(useAuthStore());
const wishlistStore = useWishlistStore();
const { items, status, error, removeError } = storeToRefs(wishlistStore);

/* State */
// Kopie, damit Eingaben die Standardwerte nicht verändern
const filter = ref<DestinationFilter>({ ...DEFAULT_DESTINATION_FILTER })

// Basics: Wishlist lokal in der Seite
// const destinations = ref<Wishlist[]>([])
// const error = ref<string | null>(null)
// const isLoading = ref<boolean>(true)
// const removeError = ref<string | null>(null)

/* Computed Properties */
/** `idle` zählt mit, damit vor dem ersten Abruf kein Leerzustand aufblitzt. */
const isLoading = computed(() => status.value === 'idle' || status.value === 'loading');

/**
 * Reiseziele nach Suche, Saison und Tags gefiltert und sortiert. Vor dem ersten
 * Laden `undefined`, damit die Liste den Ladezustand zeigt.
 */
const visibleDestinations = computed(() =>
  items.value ? filterDestinations(items.value, filter.value) : undefined,
)

/**
 * Alle Tags der geladenen Reiseziele, alphabetisch und ohne Doppelte – für die
 * Tag-Chips. Aus allen Zielen statt nur den gefilterten, damit gewählte Tags nicht
 * verschwinden; vor dem ersten Laden leer.
 */
const availableTags = computed(() =>
  items.value ? collectTags(items.value) : [],
)

/* Functions */

/** „Erneut versuchen“ im Fehlerzustand. */
function handleRetry() {
  if (currentUser.value) void wishlistStore.fetchWishlist(currentUser.value.id);
}

// Basics: Service direkt aufrufen und den Eintrag lokal entfernen
// async function handleRemove(entry: Wishlist) {
//   removeError.value = null;
//   try {
//     await removeFromWishlist(entry.id);
//     destinations.value = destinations.value.filter((item) => item.id !== entry.id);
//   } catch (err) {
//     removeError.value = err instanceof Error ? err.message : String(err);
//   }
// }

/** Entfernt einen Eintrag nach der Rückfrage in der Karte. */
function handleRemove(entry: Wishlist) {
  void wishlistStore.removeWishlistEntry(entry.id);
}

/** Kopien aus dem Katalog öffnen die Detailseite; eigene Einträge haben keine. */
function getLink(entry: Wishlist): string | undefined {
  return entry.destinationId && entry.slug ? `/destinations/${entry.slug}` : undefined;
}

/* Watchers */
// Nur einmal laden; der Katalog hat die Wishlist evtl. schon geladen.
// Nach Abmelden oder Benutzerwechsel steht der Store wieder auf `idle`
watch(
  [() => currentUser.value?.id, status],
  ([userId, current]) => {
    if (userId !== undefined && current === 'idle') {
      void wishlistStore.fetchWishlist(userId);
    }
  },
  { immediate: true },
);

/* Lifecycle Hooks */
// Basics: beim Öffnen der Seite laden
// onMounted(() => {
//   isLoading.value = true;
//   error.value = null;
//   getWishlist(currentUser.value?.id || 0)
//     .then((data) => {
//       destinations.value = data;
//     })
//     .catch((err) => {
//       console.error('Error fetching wishlist:', err);
//       error.value = 'Fehler beim Laden der Wishlist.';
//     })
//     .finally(() => {
//       isLoading.value = false;
//     });
// });

/* Expose */
</script>

<template>
  <section class="page-container py-10">
    <header class="mb-8">
      <h1 class="font-display text-4xl">
        Meine Wishlist
      </h1>
      <p
        v-if="currentUser"
        class="mt-2 text-[15px] text-ink-soft"
      >
        Hallo {{ currentUser.firstName }}, hier sammelst du deine Reiseziele.
      </p>
    </header>

    <!-- Platzhalter bis zur Wishlist-Phase
    <EmptyState
      title="Deine Wishlist ist noch leer"
      description="Merke dir Reiseziele aus dem Katalog, um sie hier zu sammeln."
    >
      <template #action>
        <RouterLink
          to="/destinations"
          class="btn-primary inline-block"
        >
          Ziele entdecken
        </RouterLink>
      </template>
    </EmptyState>
    -->

    <DestinationFilters
      v-model="filter"
      :available-tags="availableTags"
    />

    <div class="mb-6 empty:hidden">
      <FormError :message="removeError" />
    </div>

    <DestinationList
      :destinations="visibleDestinations"
      :is-loading="isLoading"
      :error="error"
      :get-link="getLink"
      error-title="Wishlist konnte nicht geladen werden"
      empty-title="Deine Wishlist ist noch leer"
      empty-description="Merke dir Reiseziele aus dem Katalog, um sie hier zu sammeln."
      @retry="handleRetry"
    >
      <template #actions="{ destination }">
        <!-- Basics: gleiche Aktion, Löschen über die lokale `handleRemove`-Variante -->
        <EditDeleteActions
          :title="destination.title"
          :deleting="wishlistStore.isRemovePending(destination.id)"
          @delete="handleRemove(destination)"
        />
      </template>
      <template #empty-action>
        <RouterLink
          to="/destinations"
          class="btn-primary inline-block"
        >
          Ziele entdecken
        </RouterLink>
      </template>
    </DestinationList>
  </section>
</template>
