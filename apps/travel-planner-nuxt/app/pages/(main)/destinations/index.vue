<script setup lang="ts">
/**
 * Katalog `/destinations` – alle Reiseziele mit Suche, Filter und Sortierung.
 *
 * @workshop nuxt
 * @exercise nuxt/01.2 Grundgerüst des Travel Planners erstellen\Startseite und Katalogseite anlegen
 */
/** @exercise-begin nuxt/02.1 Reisezielübersicht und Detailseiten erstellen\Reiseziele anzeigen */
/** @solution-start */

/* Imports */
/** @exercise-begin nuxt/02.2 Reisezielübersicht und Detailseiten erstellen\Filter mit der Adresse verknüpfen */
/** @solution-start */
import type { DestinationFilter } from '#shared/schemas/destination-filter.schema';
/** @solution-end */
/** @exercise-end */
/** @exercise-begin nuxt/07.1 Reiseziele über die REST-API laden\Katalog laden */
/** @solution-start */
/** @solution-end */
/** @exercise-starter

import { destinationSchema } from '#shared/schemas/destination.schema';
import data from '~~/server/db/seed/destinations.json';
*/
/** @exercise-end */

/** @solution-end */
/** @exercise-end */
/** @exercise-begin nuxt/04.1 Reiseziel-Detailseiten für Suchmaschinen optimieren\Seitentitel vergeben */
/** @solution-start */
/* Composables */
useHead({ title: 'Ziele entdecken' });
/** @solution-end */
/** @exercise-end */
/** @exercise-begin nuxt/02.2 Reisezielübersicht und Detailseiten erstellen\Filter mit der Adresse verknüpfen */
/** @solution-start */
const route = useRoute();
const router = useRouter();
/** @solution-end */
/** @exercise-end */
/** @exercise-begin nuxt/16.2 Persönlichen Bereich des Travel Planners schützen\Nach der Anmeldung zurückkehren */
/** @solution-start */
const { loggedIn } = useUserSession();
/** @solution-end */
/** @exercise-end */
/** @exercise-begin nuxt/02.1 Reisezielübersicht und Detailseiten erstellen\Reiseziele anzeigen */
/** @solution-start */

/* Data */
/** @exercise-begin nuxt/07.1 Reiseziele über die REST-API laden\Katalog laden */
/** @solution-start */
const {
  data: destinations,
  /** @exercise-begin nuxt/08.1 Ladezustände und Fehlerseiten implementieren\Ladezustand und Fehler im Katalog anzeigen */
  /** @solution-start */
  status,
  refresh,
  /** @solution-end */
  /** @exercise-end */
} = await useFetch('/api/destinations', {
  // Ohne Daten (z. B. nach einem Fehler) eine leere Liste statt `undefined`
  default: () => [],
});
/** @solution-end */
/** @exercise-starter
// Vorläufig aus der JSON-Datei, geprüft mit dem Schema
const destinations = ref(destinationSchema.array().parse(data));
*/
/** @exercise-end */
/** @solution-end */
/** @exercise-end */
/** @exercise-begin nuxt/11.3 CRUD-Funktionen für die Wishlist implementieren\Wishlist-Seite und Merken-Button verbinden */
/** @solution-start */
/** @exercise-begin nuxt/13.1 Wishlist nach Änderungen aktualisieren\Wishlist gemeinsam nutzen */
/** @solution-start */
const { data: wishlist, refresh: refreshWishlist } = await useWishlist();
/** @solution-end */
/** @exercise-starter
const { data: wishlist, refresh: refreshWishlist } = await useFetch('/api/wishlist', {
  default: () => [],
});
*/
/** @exercise-end */

/* State */

/** Reiseziele, die gerade gemerkt werden. */
const pendingIds = ref<number[]>([]);
/** Fehlermeldung beim Merken. */
const wishlistError = ref<string | null>(null);
/** @solution-end */
/** @exercise-end */
/** @exercise-begin nuxt/02.1 Reisezielübersicht und Detailseiten erstellen\Reiseziele anzeigen */
/** @solution-start */

/* Computed Properties */
/** @exercise-begin nuxt/02.2 Reisezielübersicht und Detailseiten erstellen\Filter mit der Adresse verknüpfen */
/** @solution-start */

/** Filter aus der Adresse; Änderungen landen dort statt in einem eigenen `ref`. */
const filter = computed<DestinationFilter>({
  get: () => parseFilterParams(route.query),
  set: (value) => {
    // replace statt push: nicht jeder Tastendruck im Suchfeld als eigener Verlaufseintrag
    void router.replace({ query: Object.fromEntries(toFilterParams(value)) });
  },
});

const visibleDestinations = computed(() => filterDestinations(destinations.value, filter.value));
// Tags aus allen Reisezielen, damit gewählte Tags beim Filtern nicht verschwinden
const availableTags = computed(() => collectTags(destinations.value));
/** @solution-end */
/** @exercise-starter
const visibleDestinations = computed(() => destinations.value);
*/
/** @exercise-end */
/** @solution-end */
/** @exercise-end */
/** @exercise-begin nuxt/11.3 CRUD-Funktionen für die Wishlist implementieren\Wishlist-Seite und Merken-Button verbinden */
/** @solution-start */
/** IDs der gemerkten Reiseziele. */
const wishlistIds = computed(() => new Set(wishlist.value.map((entry) => entry.destinationId)));
/** @solution-end */
/** @exercise-end */
/** @exercise-begin nuxt/02.2 Reisezielübersicht und Detailseiten erstellen\Filter mit der Adresse verknüpfen */
/** @solution-start */

/* Functions */

/** Alle Filter zurücksetzen: Adresse ohne Suchparameter. */
function resetFilter() {
  void router.replace({ query: {} });
}
/** @solution-end */
/** @exercise-end */
/** @exercise-begin nuxt/11.3 CRUD-Funktionen für die Wishlist implementieren\Wishlist-Seite und Merken-Button verbinden */
/** @solution-start */

/** Merkt ein Reiseziel und lädt die Wishlist neu. */
async function handleAddToWishlist(destinationId: number) {
  /** @exercise-begin nuxt/16.2 Persönlichen Bereich des Travel Planners schützen\Nach der Anmeldung zurückkehren */
  /** @solution-start */
  // Gäste gehen zum Login und kommen danach mit denselben Filtern zurück
  if (!loggedIn.value) {
    await navigateTo({ path: '/login', query: { redirect: route.fullPath } });
    return;
  }

  /** @solution-end */
  /** @exercise-end */
  wishlistError.value = null;
  pendingIds.value = [...pendingIds.value, destinationId];
  try {
    await $fetch('/api/wishlist', { method: 'POST', body: { destinationId } });
    await refreshWishlist();
  } catch (error) {
    wishlistError.value = toServerErrorMessage(error);
  } finally {
    pendingIds.value = pendingIds.value.filter((id) => id !== destinationId);
  }
}
/** @solution-end */
/** @exercise-end */
</script>

<template>
  <section class="page-container py-10">
    <h1 class="mb-8 font-display text-4xl">
      Ziele entdecken
    </h1>
    <!-- @exercise-begin nuxt/02.1 Reisezielübersicht und Detailseiten erstellen\Reiseziele anzeigen -->
    <!-- @solution-start -->

    <!-- @exercise-begin nuxt/08.1 Ladezustände und Fehlerseiten implementieren\Ladezustand und Fehler im Katalog anzeigen -->
    <!-- @solution-start -->
    <LoadingState
      v-if="status === 'pending'"
      message="Reiseziele werden geladen …"
    />

    <ErrorState
      v-else-if="status === 'error'"
      title="Reiseziele konnten nicht geladen werden"
      message="Bitte versuche es in einem Moment noch einmal."
      @retry="refresh()"
    />

    <EmptyState
      v-else-if="destinations.length === 0"
      title="Noch keine Reiseziele"
      description="Sobald Reiseziele im Katalog stehen, erscheinen sie hier."
    />

    <template v-else>
      <!-- @solution-end -->
      <!-- @exercise-end -->
      <!-- @exercise-begin nuxt/02.2 Reisezielübersicht und Detailseiten erstellen\Filter mit der Adresse verknüpfen -->
      <!-- @solution-start -->
      <DestinationFilters
        v-model="filter"
        :available-tags="availableTags"
      />

      <!-- @solution-end -->
      <!-- @exercise-end -->
      <!-- @exercise-begin nuxt/11.3 CRUD-Funktionen für die Wishlist implementieren\Wishlist-Seite und Merken-Button verbinden -->
      <!-- @solution-start -->
      <div class="mb-6 empty:hidden">
        <FormError :message="wishlistError" />
      </div>

      <!-- @solution-end -->
      <!-- @exercise-end -->
      <!-- @exercise-begin nuxt/02.2 Reisezielübersicht und Detailseiten erstellen\Filter mit der Adresse verknüpfen -->
      <!-- @solution-start -->
      <EmptyState
        v-if="visibleDestinations.length === 0"
        title="Keine passenden Reiseziele"
        description="Ändere die Suche oder setze die Filter zurück."
      >
        <template #action>
          <button
            type="button"
            class="btn-primary cursor-pointer"
            @click="resetFilter"
          >
            Filter zurücksetzen
          </button>
        </template>
      </EmptyState>

      <!-- @solution-end -->
      <!-- @exercise-end -->
      <ul
        v-if="visibleDestinations.length > 0"
        class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
      >
        <li
          v-for="(destination, index) in visibleDestinations"
          :key="destination.id"
          class="grid"
        >
          <!-- @exercise-begin nuxt/05.2 Reiseziele für einen Vergleich vormerken\Auswahl anzeigen -->
          <!-- @solution-start -->
          <DestinationCard
            :destination="destination"
            :to="`/destinations/${destination.slug}`"
            :eager="index < 3"
          >
            <template #actions>
              <CompareButton
                :id="destination.id"
                :title="destination.title"
              />
              <!-- @exercise-begin nuxt/11.3 CRUD-Funktionen für die Wishlist implementieren\Wishlist-Seite und Merken-Button verbinden -->
              <!-- @solution-start -->
              <AddToWishlistAction
                :title="destination.title"
                :added="wishlistIds.has(destination.id)"
                :pending="pendingIds.includes(destination.id)"
                @add="handleAddToWishlist(destination.id)"
              />
              <!-- @solution-end -->
              <!-- @exercise-end -->
            </template>
          </DestinationCard>
          <!-- @solution-end -->
          <!-- @exercise-starter
          <DestinationCard
            :destination="destination"
            :to="`/destinations/${destination.slug}`"
            :eager="index < 3"
          />
          -->
          <!-- @exercise-end -->
        </li>
      </ul>
      <!-- @exercise-begin nuxt/08.1 Ladezustände und Fehlerseiten implementieren\Ladezustand und Fehler im Katalog anzeigen -->
      <!-- @solution-start -->
    </template>
    <!-- @solution-end -->
    <!-- @exercise-end -->
    <!-- @solution-end -->
    <!-- @exercise-end -->
  </section>
</template>
