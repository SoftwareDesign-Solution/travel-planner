<script setup lang="ts">
/** Wishlist `/wishlist` – persönliche Wishlist. */

/* Imports */
import type { DestinationFilter } from '#shared/schemas/destination-filter.schema';
import type { Wishlist } from '#shared/schemas/wishlist.schema';

import { SORT_FIELD_LABELS } from '#shared/schemas/destination-filter.schema';

/* Composables */
useHead({ title: 'Meine Wishlist' });
const route = useRoute();
const router = useRouter();
const { user } = useUserSession();
const today = useToday();

/* Data */
const { data: entries, status, refresh } = await useWishlist();
const { data: trips } = await useTrips();

/* State */

/** Einträge, die gerade entfernt werden. */
const removingIds = ref<number[]>([]);
/** Fehlermeldung beim Entfernen. */
const removeError = ref<string | null>(null);
/** Eintrag, zu dem `removeError` gehört (Meldung in seiner Karte). */
const removeErrorId = ref<number | null>(null);
/** Eintrag im Bearbeiten-Dialog; `null` = Dialog geschlossen. */
const editingEntry = ref<Wishlist | null>(null);
/** Eintrag im Dialog „Reise planen“; `null` = Dialog geschlossen. */
const planningEntry = ref<Wishlist | null>(null);

/* Computed Properties */

/** Filter aus der Adresse, wie im Katalog. */
const filter = computed<DestinationFilter>({
  get: () => parseFilterParams(route.query),
  set: (value) => {
    // `page` entfällt, die Liste beginnt wieder bei Seite 1; `pageSize` bleibt
    void router.replace({
      query: { ...Object.fromEntries(toFilterParams(value)), pageSize: route.query.pageSize },
    });
  },
});


/* Suche auf dem Server */

/** Suchparameter für die Server-Route, dieselben wie in der Adresse. */
const searchQuery = computed(() => ({
  ...Object.fromEntries(toFilterParams(filter.value)),
  ...parsePagination(route.query),
}));

// Eigener Key: Die ganze Wishlist bleibt unter 'wishlist' für Anzahl, Tags und Katalog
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
const availableTags = computed(() => collectTags(visibleEntries.value));

// Ganze Wishlist geändert, z. B. nach dem Löschen: Treffer neu laden
watch(entries, () => refreshSearch());

// Seite gibt es nicht (mehr), z. B. ?page=9: weiter auf die letzte
await redirectToLastPage();
watch(result, () => redirectToLastPage());

/** Fehler ohne sichtbare Karte, z. B. weil der Eintrag ausgefiltert ist. */
const removeErrorWithoutCard = computed(
  () =>
    removeError.value !== null &&
    !visibleEntries.value.some((entry) => entry.id === removeErrorId.value),
);

/* Functions */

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

/** Nächste Reise zu einem Eintrag (läuft gerade oder beginnt als nächste). */
function nextTripOf(entry: Wishlist) {
  return findNextTrip(
    trips.value.filter((trip) => trip.wishlistId === entry.id),
    today.value,
  );
}

/** Alle Filter zurücksetzen; die gewählte Seitengröße bleibt. */
function resetFilter() {
  void router.replace({ query: { pageSize: route.query.pageSize } });
}

/** Entfernt einen Eintrag nach der Rückfrage in der Karte. */
async function handleRemove(id: number) {
  removeError.value = null;
  removeErrorId.value = null;
  removingIds.value = [...removingIds.value, id];
  try {
    await $fetch(`/api/wishlist/${id}`, { method: 'DELETE' });
    await refresh();
  } catch (error) {
    removeError.value = toServerErrorMessage(error);
    removeErrorId.value = id;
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
        Hallo {{ user?.firstName }}, hier sammelst du deine Reiseziele.
      </p>
    </header>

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

      <div
        v-if="removeErrorWithoutCard"
        class="mb-6"
      >
        <FormError :message="removeError" />
      </div>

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

      <template v-else>
        <h2 class="sr-only">
          Gemerkte Reiseziele
        </h2>
        <ResultInfo
          :page="result.page"
          :page-size="result.pageSize"
          :total="result.total"
        />
        <ul
          class="grid gap-6 transition-opacity sm:grid-cols-2 xl:grid-cols-4"
          :class="{ 'opacity-60': searchStatus === 'pending' }"
        >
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
                  <EditDeleteActions
                    :title="entry.title"
                    editable
                    :deleting="removingIds.includes(entry.id)"
                    @edit="editingEntry = entry"
                    @delete="handleRemove(entry.id)"
                  />
                  <FormError
                    v-if="removeErrorId === entry.id"
                    :message="removeError"
                  />
                </div>
              </template>
            </DestinationCard>
          </li>
        </ul>
        <WishlistPagination
          :page="result.page"
          :page-size="result.pageSize"
          :total="result.total"
          :sort-label="SORT_FIELD_LABELS[filter.sortField]"
        />
      </template>
    </template>

    <EditWishlistEntryDialog
      :entry="editingEntry"
      @close="editingEntry = null"
    />
    <PlanTripDialog
      :entry="planningEntry"
      @close="planningEntry = null"
    />
  </section>
</template>
