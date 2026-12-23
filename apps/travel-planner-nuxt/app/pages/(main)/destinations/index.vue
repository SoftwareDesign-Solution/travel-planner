<script setup lang="ts">
/**
 * Katalog-Übersicht `/destinations` – alle Reiseziele.
 *
 * @remarks
 * `useFetch('/api/destinations')` lädt den Katalog von der eigenen Server-Route.
 * Beim ersten Aufruf rendert Nuxt die Seite auf dem Server: Die Daten kommen
 * dabei direkt aus der Route und reisen im HTML mit zum Browser, der sie beim
 * Hydrieren übernimmt, statt sie erneut zu laden. Bei einem Seitenwechsel im
 * Browser lädt `useFetch` per HTTP; dann ist `status` kurz `'pending'`.
 *
 * Lade-, Fehler- und Leerzustand entscheidet die Seite selbst; „Erneut
 * versuchen“ ruft `refresh()` auf (Vue: `onMounted` und `ref` bzw.
 * `useDestinationsQuery`, Next.js: `loading.tsx` und `error.tsx`).
 *
 * Filter, Suche und Sortierung stehen in der Adresse
 * (`/destinations?season=Sommer&sort=price`): Der Filter ist ein beschreibbares
 * `computed` – lesen aus `route.query`, schreiben per `router.replace`. So
 * bindet die unveränderte `DestinationFilters` aus Vue ihn mit `v-model`.
 * Gefiltert wird im Browser bzw. beim Server-Rendern mit denselben Funktionen
 * wie in den anderen Apps; die Server-Route liefert immer den ganzen Katalog,
 * deshalb löst eine Filteränderung keine neue Anfrage aus (Next.js: Filtern auf
 * dem Server über `searchParams`).
 *
 * „Zur Wishlist“: Angemeldet speichert `$fetch` an `POST /api/wishlist`,
 * danach lädt `useWishlist` die gemeinsame Wishlist neu und die Karte zeigt
 * „In deiner Wishlist“. Gäste landen auf dem Login und kommen mit denselben
 * Filtern zurück. Doppelte Einträge verhindern der gesperrte Button während
 * des Speicherns und der Unique-Index auf dem Server.
 */

/* Imports */
import type { DestinationFilter } from '#shared/schemas/destination-filter.schema';

/* Composables */
useHead({ title: 'Ziele entdecken' });
const route = useRoute();
const router = useRouter();
const { loggedIn } = useUserSession();

const { data: destinations, status, refresh } = await useFetch('/api/destinations', {
  // Ohne Daten (z. B. nach einem Fehler) eine leere Liste statt `undefined`
  default: () => [],
});
const { data: wishlist, refresh: refreshWishlist } = await useWishlist();
const { recentlyViewed } = useRecentlyViewed();

/* State */

/** Reiseziele, die gerade gemerkt werden. */
const pendingIds = ref<number[]>([]);
/** Fehlermeldung beim Merken. */
const wishlistError = ref<string | null>(null);

/* Computed Properties */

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
/** IDs der gemerkten Reiseziele; ohne Anmeldung keine. */
const wishlistIds = computed(
  () => new Set(loggedIn.value ? wishlist.value.map((entry) => entry.destinationId) : []),
);

/* Functions */

/** Alle Filter zurücksetzen: Adresse ohne Suchparameter. */
function resetFilter() {
  void router.replace({ query: {} });
}

/** Merkt ein Reiseziel; Gäste gehen zum Login und kommen danach hierher zurück. */
async function handleAddToWishlist(destinationId: number) {
  if (!loggedIn.value) {
    await navigateTo({ path: '/login', query: { redirect: route.fullPath } });
    return;
  }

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
</script>

<template>
  <section class="page-container py-10">
    <!-- Vor dem Laden: Platzhalter
    <h1>Destinations</h1>
    -->
    <h1 class="mb-8 font-display text-4xl">
      Ziele entdecken
    </h1>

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

    <!-- Leerer Katalog: mit pnpm next:db:seed bzw. pnpm nuxt:db:seed befüllen -->
    <EmptyState
      v-else-if="destinations.length === 0"
      title="Noch keine Reiseziele"
      description="Sobald Reiseziele im Katalog stehen, erscheinen sie hier."
    />

    <template v-else>
      <section
        v-if="recentlyViewed.length > 0"
        class="mb-6"
      >
        <h2 class="label-cap">
          Zuletzt angesehen
        </h2>
        <ul class="mt-2 flex flex-wrap gap-2">
          <li
            v-for="destination in recentlyViewed"
            :key="destination.id"
          >
            <NuxtLink
              :to="`/destinations/${destination.slug}`"
              class="tag"
            >
              {{ destination.title }}
            </NuxtLink>
          </li>
        </ul>
      </section>

      <DestinationFilters
        v-model="filter"
        :available-tags="availableTags"
      />

      <div class="mb-6 empty:hidden">
        <FormError :message="wishlistError" />
      </div>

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

      <!-- Vor den Filtern: alle Reiseziele (destinations statt visibleDestinations) -->
      <ul
        v-else
        class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
      >
        <li
          v-for="(destination, index) in visibleDestinations"
          :key="destination.id"
          class="grid"
        >
          <!-- Vor der Wishlist: Karte ohne Aktion
          <DestinationCard
            :destination="destination"
            :to="`/destinations/${destination.slug}`"
            :eager="index < 3"
          />
          -->
          <DestinationCard
            :destination="destination"
            :to="`/destinations/${destination.slug}`"
            :eager="index < 3"
          >
            <template #actions>
              <AddToWishlistAction
                :title="destination.title"
                :added="wishlistIds.has(destination.id)"
                :pending="pendingIds.includes(destination.id)"
                @add="handleAddToWishlist(destination.id)"
              />
            </template>
          </DestinationCard>
        </li>
      </ul>
    </template>
  </section>
</template>
