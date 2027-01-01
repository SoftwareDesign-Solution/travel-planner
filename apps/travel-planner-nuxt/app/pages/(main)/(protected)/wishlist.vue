<script setup lang="ts">
/**
 * Wishlist `/wishlist` – persönliche Wishlist.
 *
 * @workshop nuxt
 * @exercise nuxt/11.3 CRUD-Funktionen für die Wishlist implementieren\Wishlist-Seite und Merken-Button verbinden
 */

/* Imports */
import type { DestinationFilter } from '#shared/schemas/destination-filter.schema';
/** @exercise-begin nuxt/12.3 Formular für eigene Ziele mit Validierung erstellen\Einträge bearbeiten */
/** @solution-start */
import type { Wishlist } from '#shared/schemas/wishlist.schema';
/** @solution-end */
/** @exercise-end */
/** @exercise-begin nuxt/22.2 Filterung der Wishlist mit einem KI-Agenten auf den Server verlagern\Paginierung ergänzen */
/** @solution-start */

import { SORT_FIELD_LABELS } from '#shared/schemas/destination-filter.schema';
/** @solution-end */
/** @exercise-end */

/* Composables */
useHead({ title: 'Meine Wishlist' });
const route = useRoute();
const router = useRouter();
/** @exercise-begin nuxt/15.1 Benutzerbezogene Navigation und Abmeldung erstellen\Navigation anpassen */
/** @solution-start */
const { user } = useUserSession();
/** @solution-end */
/** @exercise-end */
/** @exercise-begin nuxt/17.3 Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen\Reisen planen und anzeigen */
/** @solution-start */
const today = useToday();
/** @solution-end */
/** @exercise-end */

/* Data */
/** @exercise-begin nuxt/13.1 Wishlist nach Änderungen aktualisieren\Wishlist gemeinsam nutzen */
/** @solution-start */
const { data: entries, status, refresh } = await useWishlist();
/** @solution-end */
/** @exercise-starter
const { data: entries, status, refresh } = await useFetch('/api/wishlist', {
  default: () => [],
});
*/
/** @exercise-end */
/** @exercise-begin nuxt/17.3 Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen\Reisen planen und anzeigen */
/** @solution-start */
const { data: trips } = await useTrips();
/** @solution-end */
/** @exercise-end */
/** @exercise-begin nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen */
/** @solution-start */
const { data: period } = await useTravelPeriod();
/** @solution-end */
/** @exercise-end */

/* State */

/** Einträge, die gerade entfernt werden. */
const removingIds = ref<number[]>([]);
/** Fehlermeldung beim Entfernen. */
const removeError = ref<string | null>(null);
/** @exercise-begin nuxt/17.4 Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen\Löschen absichern */
/** @solution-start */
/** Eintrag, zu dem `removeError` gehört (Meldung in seiner Karte). */
const removeErrorId = ref<number | null>(null);
/** @solution-end */
/** @exercise-end */
/** @exercise-begin nuxt/12.3 Formular für eigene Ziele mit Validierung erstellen\Einträge bearbeiten */
/** @solution-start */
/** Eintrag im Bearbeiten-Dialog; `null` = Dialog geschlossen. */
const editingEntry = ref<Wishlist | null>(null);
/** @solution-end */
/** @exercise-end */
/** @exercise-begin nuxt/17.3 Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen\Reisen planen und anzeigen */
/** @solution-start */
/** Eintrag im Dialog „Reise planen“; `null` = Dialog geschlossen. */
const planningEntry = ref<Wishlist | null>(null);
/** @solution-end */
/** @exercise-end */

/* Computed Properties */

/** Filter aus der Adresse, wie im Katalog. */
const filter = computed<DestinationFilter>({
  get: () => parseFilterParams(route.query),
  set: (value) => {
    /** @exercise-begin nuxt/22.2 Filterung der Wishlist mit einem KI-Agenten auf den Server verlagern\Paginierung ergänzen */
    /** @solution-start */
    // `page` entfällt, die Liste beginnt wieder bei Seite 1; `pageSize` bleibt
    void router.replace({
      query: { ...Object.fromEntries(toFilterParams(value)), pageSize: route.query.pageSize },
    });
    /** @solution-end */
    /** @exercise-starter
    void router.replace({ query: Object.fromEntries(toFilterParams(value)) });
    */
    /** @exercise-end */
  },
});

/** @exercise-begin nuxt/22.1 Filterung der Wishlist mit einem KI-Agenten auf den Server verlagern\Suche und Filter in die Datenbank verlagern */
/** @solution-start */
/** @solution-end */
/** @exercise-starter
const visibleEntries = computed(() => filterDestinations(entries.value, filter.value));
*/
/** @exercise-end */
// Tags aus allen Einträgen, damit gewählte Tags beim Filtern nicht verschwinden
const availableTags = computed(() => collectTags(entries.value));
/** @exercise-begin nuxt/22.1 Filterung der Wishlist mit einem KI-Agenten auf den Server verlagern\Suche und Filter in die Datenbank verlagern */
/** @solution-start */

/* Suche auf dem Server */

/** Suchparameter für die Server-Route, dieselben wie in der Adresse. */
/** @exercise-begin nuxt/22.2 Filterung der Wishlist mit einem KI-Agenten auf den Server verlagern\Paginierung ergänzen */
/** @solution-start */
const searchQuery = computed(() => ({
  ...Object.fromEntries(toFilterParams(filter.value)),
  ...parsePagination(route.query),
}));
/** @solution-end */
/** @exercise-starter
const searchQuery = computed(() => Object.fromEntries(toFilterParams(filter.value)));
*/
/** @exercise-end */

// Eigener Key: Die ganze Wishlist bleibt unter 'wishlist' für Anzahl, Tags und Katalog
/** @exercise-begin nuxt/22.2 Filterung der Wishlist mit einem KI-Agenten auf den Server verlagern\Paginierung ergänzen */
/** @solution-start */
const {
  data: result,
  status: searchStatus,
  refresh: refreshSearch,
} = await useFetch('/api/wishlist/search', {
  query: searchQuery,
  default: () => ({ items: [], total: 0, page: 1, pageSize: DEFAULT_PAGE_SIZE }),
});
/** Einträge der aktuellen Seite. */
const visibleEntries = computed(() => result.value.items);
/** @solution-end */
/** @exercise-starter
const {
  data: visibleEntries,
  status: searchStatus,
  refresh: refreshSearch,
} = await useFetch('/api/wishlist/search', {
  query: searchQuery,
  default: () => [],
});
*/
/** @exercise-end */

// Ganze Wishlist geändert, z. B. nach dem Löschen: Treffer neu laden
watch(entries, () => refreshSearch());
/** @solution-end */
/** @exercise-end */
/** @exercise-begin nuxt/22.2 Filterung der Wishlist mit einem KI-Agenten auf den Server verlagern\Paginierung ergänzen */
/** @solution-start */

// Seite gibt es nicht (mehr), z. B. ?page=9: weiter auf die letzte
await redirectToLastPage();
watch(result, () => redirectToLastPage());
/** @solution-end */
/** @exercise-end */
/** @exercise-begin nuxt/17.4 Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen\Löschen absichern */
/** @solution-start */

/** Fehler ohne sichtbare Karte, z. B. weil der Eintrag ausgefiltert ist. */
const removeErrorWithoutCard = computed(
  () =>
    removeError.value !== null &&
    !visibleEntries.value.some((entry) => entry.id === removeErrorId.value),
);
/** @solution-end */
/** @exercise-end */

/* Functions */
/** @exercise-begin nuxt/22.2 Filterung der Wishlist mit einem KI-Agenten auf den Server verlagern\Paginierung ergänzen */
/** @solution-start */

/** Ersetzt die Adresse, wenn `page` hinter der letzten Seite liegt. */
async function redirectToLastPage() {
  const { total, page, pageSize } = result.value;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  if (searchStatus.value !== 'success' || page <= pageCount) return;

  await navigateTo(
    { path: route.path, query: { ...route.query, page: pageCount }, hash: route.hash },
    { replace: true },
  );
}
/** @solution-end */
/** @exercise-end */
/** @exercise-begin nuxt/17.3 Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen\Reisen planen und anzeigen */
/** @solution-start */

/** Nächste Reise zu einem Eintrag (läuft gerade oder beginnt als nächste). */
function nextTripOf(entry: Wishlist) {
  return findNextTrip(
    trips.value.filter((trip) => trip.wishlistId === entry.id),
    today.value,
  );
}
/** @solution-end */
/** @exercise-end */

/** @exercise-begin nuxt/22.2 Filterung der Wishlist mit einem KI-Agenten auf den Server verlagern\Paginierung ergänzen */
/** @solution-start */
/** Alle Filter zurücksetzen; die gewählte Seitengröße bleibt. */
function resetFilter() {
  void router.replace({ query: { pageSize: route.query.pageSize } });
}
/** @solution-end */
/** @exercise-starter
// Alle Filter zurücksetzen
function resetFilter() {
  void router.replace({ query: {} });
}
*/
/** @exercise-end */

/** Entfernt einen Eintrag nach der Rückfrage in der Karte. */
async function handleRemove(id: number) {
  removeError.value = null;
  /** @exercise-begin nuxt/17.4 Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen\Löschen absichern */
  /** @solution-start */
  removeErrorId.value = null;
  /** @solution-end */
  /** @exercise-end */
  removingIds.value = [...removingIds.value, id];
  try {
    await $fetch(`/api/wishlist/${id}`, { method: 'DELETE' });
    await refresh();
  } catch (error) {
    removeError.value = toServerErrorMessage(error);
    /** @exercise-begin nuxt/17.4 Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen\Löschen absichern */
    /** @solution-start */
    removeErrorId.value = id;
    /** @solution-end */
    /** @exercise-end */
  } finally {
    removingIds.value = removingIds.value.filter((removingId) => removingId !== id);
  }
}
</script>

<template>
  <section class="page-container py-10">
    <header class="mb-8">
      <h1 class="font-display text-4xl">
        Meine Wishlist
      </h1>
      <p class="mt-2 text-[15px] text-ink-soft">
        <!-- @exercise-begin nuxt/15.1 Benutzerbezogene Navigation und Abmeldung erstellen\Navigation anpassen -->
        <!-- @solution-start -->
        Hallo {{ user?.firstName }}, hier sammelst du deine Reiseziele.
        <!-- @solution-end -->
        <!-- @exercise-starter
        Hier sammelst du deine Reiseziele.
        -->
        <!-- @exercise-end -->
      </p>
    </header>

    <!-- @exercise-begin nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen -->
    <!-- @solution-start -->
    <WishlistSummary
      v-if="status !== 'error'"
      :period="period"
      :entry-count="entries.length"
      :today="today"
    />

    <!-- @solution-end -->
    <!-- @exercise-end -->
    <LoadingState
      v-if="status === 'pending'"
      message="Wishlist wird geladen …"
    />

    <ErrorState
      v-else-if="status === 'error'"
      title="Wishlist konnte nicht geladen werden"
      message="Bitte versuche es in einem Moment noch einmal."
      @retry="refresh()"
    />

    <EmptyState
      v-else-if="entries.length === 0"
      title="Deine Wishlist ist noch leer"
      description="Merke dir Reiseziele aus dem Katalog, um sie hier zu sammeln."
    >
      <template #action>
        <NuxtLink
          to="/destinations"
          class="btn-primary inline-block"
        >
          Ziele entdecken
        </NuxtLink>
      </template>
    </EmptyState>

    <template v-else>
      <DestinationFilters
        v-model="filter"
        :available-tags="availableTags"
      />

      <!-- @exercise-begin nuxt/17.4 Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen\Löschen absichern -->
      <!-- @solution-start -->
      <div
        v-if="removeErrorWithoutCard"
        class="mb-6"
      >
        <FormError :message="removeError" />
      </div>
      <!-- @solution-end -->
      <!-- @exercise-starter
      <div class="mb-6 empty:hidden">
        <FormError :message="removeError" />
      </div>
      -->
      <!-- @exercise-end -->

      <!-- @exercise-begin nuxt/22.1 Filterung der Wishlist mit einem KI-Agenten auf den Server verlagern\Suche und Filter in die Datenbank verlagern -->
      <!-- @solution-start -->
      <ErrorState
        v-if="searchStatus === 'error'"
        title="Suche fehlgeschlagen"
        message="Bitte versuche es in einem Moment noch einmal."
        @retry="refreshSearch()"
      />
      <EmptyState
        v-else-if="visibleEntries.length === 0"
        title="Keine passenden Einträge"
        description="Passe die Suche oder die Filter an, um mehr Einträge zu sehen."
      >
        <template #action>
          <button
            type="button"
            class="btn-ghost cursor-pointer"
            @click="resetFilter"
          >
            Filter zurücksetzen
          </button>
        </template>
      </EmptyState>
      <!-- @solution-end -->
      <!-- @exercise-starter
      <EmptyState
        v-if="visibleEntries.length === 0"
        title="Keine passenden Einträge"
        description="Passe die Suche oder die Filter an, um mehr Einträge zu sehen."
      >
        <template #action>
          <button
            type="button"
            class="btn-ghost cursor-pointer"
            @click="resetFilter"
          >
            Filter zurücksetzen
          </button>
        </template>
      </EmptyState>
      -->
      <!-- @exercise-end -->

      <template v-else>
        <h2 class="sr-only">
          Gemerkte Reiseziele
        </h2>
        <!-- @exercise-begin nuxt/22.2 Filterung der Wishlist mit einem KI-Agenten auf den Server verlagern\Paginierung ergänzen -->
        <!-- @solution-start -->
        <ResultInfo
          :page="result.page"
          :page-size="result.pageSize"
          :total="result.total"
        />
        <ul
          class="grid gap-6 transition-opacity sm:grid-cols-2 xl:grid-cols-4"
          :class="{ 'opacity-60': searchStatus === 'pending' }"
        >
          <!-- @solution-end -->
          <!-- @exercise-starter
        <ul class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          -->
          <!-- @exercise-end -->
          <li
            v-for="(entry, index) in visibleEntries"
            :key="entry.id"
            class="grid"
          >
            <DestinationCard
              :destination="entry"
              :to="entry.slug ? `/destinations/${entry.slug}` : undefined"
              :eager="index < 4"
            >
              <template #actions>
                <!-- @exercise-begin nuxt/17.3 Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen\Reisen planen und anzeigen -->
                <!-- @solution-start -->
                <div class="flex flex-col gap-2 pt-1">
                  <TripPlannedHint
                    v-if="nextTripOf(entry)"
                    :start-date="nextTripOf(entry)!.startDate"
                  />
                  <button
                    type="button"
                    :aria-label="`Reise planen: ${entry.title}`"
                    class="btn-primary cursor-pointer py-3"
                    @click="planningEntry = entry"
                  >
                    Reise planen
                  </button>
                  <!-- @solution-end -->
                  <!-- @exercise-end -->
                  <!-- @exercise-begin nuxt/12.3 Formular für eigene Ziele mit Validierung erstellen\Einträge bearbeiten -->
                  <!-- @solution-start -->
                  <EditDeleteActions
                    :title="entry.title"
                    editable
                    :deleting="removingIds.includes(entry.id)"
                    @edit="editingEntry = entry"
                    @delete="handleRemove(entry.id)"
                  />
                  <!-- @solution-end -->
                  <!-- @exercise-starter
                  <EditDeleteActions
                    :title="entry.title"
                    :deleting="removingIds.includes(entry.id)"
                    @delete="handleRemove(entry.id)"
                  />
                  -->
                  <!-- @exercise-end -->
                  <!-- @exercise-begin nuxt/17.4 Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen\Löschen absichern -->
                  <!-- @solution-start -->
                  <FormError
                    v-if="removeErrorId === entry.id"
                    :message="removeError"
                  />
                  <!-- @solution-end -->
                  <!-- @exercise-end -->
                  <!-- @exercise-begin nuxt/17.3 Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen\Reisen planen und anzeigen -->
                  <!-- @solution-start -->
                </div>
                <!-- @solution-end -->
                <!-- @exercise-end -->
              </template>
            </DestinationCard>
          </li>
        </ul>
        <!-- @exercise-begin nuxt/22.2 Filterung der Wishlist mit einem KI-Agenten auf den Server verlagern\Paginierung ergänzen -->
        <!-- @solution-start -->
        <WishlistPagination
          :page="result.page"
          :page-size="result.pageSize"
          :total="result.total"
          :sort-label="SORT_FIELD_LABELS[filter.sortField]"
        />
        <!-- @solution-end -->
        <!-- @exercise-end -->
      </template>
    </template>
    <!-- @exercise-begin nuxt/12.3 Formular für eigene Ziele mit Validierung erstellen\Einträge bearbeiten -->
    <!-- @solution-start -->

    <EditWishlistEntryDialog
      :entry="editingEntry"
      @close="editingEntry = null"
    />
    <!-- @solution-end -->
    <!-- @exercise-end -->
    <!-- @exercise-begin nuxt/17.3 Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen\Reisen planen und anzeigen -->
    <!-- @solution-start -->
    <PlanTripDialog
      :entry="planningEntry"
      @close="planningEntry = null"
    />
    <!-- @solution-end -->
    <!-- @exercise-end -->
  </section>
</template>
