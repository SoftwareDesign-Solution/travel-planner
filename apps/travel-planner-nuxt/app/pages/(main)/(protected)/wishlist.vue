<script setup lang="ts">
/**
 * Wishlist `/wishlist` – persönliche Wishlist (nur mit Anmeldung).
 *
 * @remarks
 * Den Zugriff prüft die globale Middleware `auth.global.ts`, weil die Seite in
 * der Route Group `(protected)` liegt; die Daten schützt die Server-Route mit
 * `requireUserSession`.
 *
 * Aufgebaut wie der Katalog: `useWishlist` lädt die Einträge (gemeinsam mit dem
 * Katalog unter dem Key `'wishlist'`), Filter stehen in der Adresse
 * (`/wishlist?season=Sommer`) und laufen durch dieselben Funktionen und
 * dieselbe `DestinationFilters`.
 *
 * Karten-Aktionen: „Löschen“ mit Rückfrage in der Karte (`EditDeleteActions`),
 * danach `DELETE /api/wishlist/:id` und `refresh()`. „Bearbeiten“ öffnet
 * `EditWishlistEntryDialog`. Kopien aus dem Katalog und Ziele der KI verlinken auf die
 * Detailseite; selbst angelegte Einträge haben keine.
 *
 * Ab Phase 11 lädt die Seite die Reisen mit (`useTrips`): „Reise planen“ steht
 * über Bearbeiten/Löschen (`PlanTripDialog`), bei geplanter Reise zeigt die
 * Karte „Geplant: …“. Einträge mit Reisen lassen sich nicht löschen
 * (`409` der Server-Route); die Meldung erscheint in der Karte.
 *
 * Ab Phase 11a steht über den Filtern die Leiste `WishlistSummary` mit Reisezeitraum
 * und Anzahl der Ziele – auch bei leerer Wishlist.
 *
 * Ab Kapitel 24 (Nuxt-Workshop) filtert der Server: `useFetch('/api/wishlist/search')`
 * schickt den Filter aus der Adresse als Suchparameter mit und lädt bei jeder
 * Änderung neu (reaktive Option `query`). Die gefilterte Liste hat einen eigenen,
 * automatisch erzeugten Key. `useWishlist` mit dem Key `'wishlist'` liefert
 * weiter die ganze Wishlist für Anzahl, Tag-Auswahl und den Katalog – würde die
 * gefilterte Liste dort landen, stimmten Zähler und Merken-Buttons nicht mehr.
 * Ändert sich die ganze Wishlist (Löschen, Bearbeiten, KI-Vorschläge), lädt ein
 * `watch` die Treffer neu. Der Katalog filtert weiterhin im Browser.
 *
 * Pagination: `page` und `pageSize` stehen wie die Filter in der Adresse und gehen
 * über dieselbe reaktive `query` an die Route. Beim Blättern bleibt die alte Seite
 * sichtbar und wird blass (`searchStatus === 'pending'`). Gibt es die Seite nicht
 * (mehr), z. B. nach dem Löschen des letzten Eintrags darauf, führt die Seite auf
 * die letzte weiter.
 *
 * Vue-App zum Vergleich: `useWishlistQuery` und `useRemoveFromWishlistMutation`
 * (Pinia Colada).
 */

/* Imports */
import type { DestinationFilter } from '#shared/schemas/destination-filter.schema';
import type { Wishlist } from '#shared/schemas/wishlist.schema';

import { SORT_FIELD_LABELS } from '#shared/schemas/destination-filter.schema';

/* Composables */
useHead({ title: 'Meine Wishlist' });
const route = useRoute();
const router = useRouter();
const { user } = useUserSession();
const { data: entries, status, refresh } = await useWishlist();
// Ab Phase 11: Reisen für „Geplant: …“ und den heutigen Tag vom Server
const { data: trips } = await useTrips();
const today = useToday();
// Ab Phase 11a: Reisezeitraum für die KI-Vorschläge
const { data: period } = await useTravelPeriod();

/* State */

/** Einträge, die gerade entfernt werden. */
const removingIds = ref<number[]>([]);
/** Fehlermeldung beim Entfernen. */
const removeError = ref<string | null>(null);
/** Eintrag, zu dem `removeError` gehört (Meldung in seiner Karte). */
const removeErrorId = ref<number | null>(null);
/** Eintrag im Dialog „Reise planen“; `null` = Dialog geschlossen. */
const planningEntry = ref<Wishlist | null>(null);
/** Eintrag im Bearbeiten-Dialog; `null` = Dialog geschlossen. */
const editingEntry = ref<Wishlist | null>(null);

/* Computed Properties */

/** Filter aus der Adresse, wie im Katalog. */
const filter = computed<DestinationFilter>({
  get: () => parseFilterParams(route.query),
  set: (value) => {
    // Vor der Pagination: nur die Filter
    // void router.replace({ query: Object.fromEntries(toFilterParams(value)) });
    // `page` entfällt, die Liste beginnt wieder bei Seite 1; `pageSize` bleibt
    void router.replace({
      query: { ...Object.fromEntries(toFilterParams(value)), pageSize: route.query.pageSize },
    });
  },
});

// Vor der Filterung auf dem Server: Filter im Browser
// const visibleEntries = computed(() => filterDestinations(entries.value, filter.value));
// Tags aus allen Einträgen, damit gewählte Tags beim Filtern nicht verschwinden
const availableTags = computed(() => collectTags(entries.value));

/* Data */

/** Suchparameter für die Server-Route, dieselben wie in der Adresse. */
// Vor der Pagination: nur die Filter
// const searchQuery = computed(() => Object.fromEntries(toFilterParams(filter.value)));
const searchQuery = computed(() => ({
  ...Object.fromEntries(toFilterParams(filter.value)),
  ...parsePagination(route.query),
}));

/** Treffer der Suche; eigener Key, die ganze Wishlist bleibt unter `'wishlist'`. */
const {
  // Vor der Pagination: data: visibleEntries
  data: result,
  status: searchStatus,
  refresh: refreshSearch,
} = await useFetch('/api/wishlist/search', {
  query: searchQuery,
  // default: () => [],
  default: () => ({ items: [], total: 0, page: 1, pageSize: DEFAULT_PAGE_SIZE }),
});
/** Einträge der aktuellen Seite. */
const visibleEntries = computed(() => result.value.items);

// Ganze Wishlist geändert (Löschen, Bearbeiten, KI-Vorschläge): Treffer neu laden
watch(entries, () => refreshSearch());

// Seite gibt es nicht (mehr), z. B. ?page=9: weiter auf die letzte
await redirectToLastPage();
watch(result, () => redirectToLastPage());

/* Functions */

/** Fehler ohne sichtbare Karte (z. B. Eintrag schon verschwunden oder ausgefiltert). */
const removeErrorWithoutCard = computed(
  () =>
    removeError.value !== null &&
    !visibleEntries.value.some((entry) => entry.id === removeErrorId.value),
);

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
  // Vor der Pagination: void router.replace({ query: {} });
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
    <!-- Vor dem Laden der Wishlist: Platzhalter
    <h1 class="font-display text-[44px] leading-none">
      Meine Wishlist
    </h1>
    <p class="mt-3 text-[15px] text-ink-soft">
      Hallo {{ user?.firstName }}, hier entsteht deine Wishlist.
    </p>
    -->
    <header class="mb-8">
      <h1 class="font-display text-4xl">
        Meine Wishlist
      </h1>
      <p class="mt-2 text-[15px] text-ink-soft">
        Hallo {{ user?.firstName }}, hier sammelst du deine Reiseziele.
      </p>
    </header>

    <WishlistSummary
      v-if="status !== 'error'"
      :period="period"
      :entry-count="entries.length"
      :today="today"
    />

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

      <!-- Vor Phase 11: Fehler beim Löschen über der Liste (jetzt in der Karte)
      <div class="mb-6 empty:hidden">
        <FormError :message="removeError" />
      </div>
      -->
      <div
        v-if="removeErrorWithoutCard"
        class="mb-6"
      >
        <FormError :message="removeError" />
      </div>

      <!-- Ab Kapitel 24: Fehler der Suche auf dem Server -->
      <ErrorState
        v-if="searchStatus === 'error'"
        title="Suche fehlgeschlagen"
        message="Bitte versuche es in einem Moment noch einmal."
        @retry="refreshSearch()"
      />

      <!-- Vor der Filterung auf dem Server:
      <EmptyState
        v-if="visibleEntries.length === 0"
      -->
      <EmptyState
        v-else-if="result.total === 0"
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
        <!-- Vor der Pagination: drei Spalten
        <ul class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        -->
        <ul
          class="grid gap-6 transition-opacity sm:grid-cols-2 xl:grid-cols-4"
          :class="{ 'opacity-60': searchStatus === 'pending' }"
        >
          <li
            v-for="(entry, index) in visibleEntries"
            :key="entry.id"
            class="grid"
          >
            <!-- Vor Phase 11a: nur Kopien aus dem Katalog hatten eine Detailseite
            :to="entry.destinationId ? `/destinations/${entry.slug}` : undefined"
            -->
            <!-- Auch Ziele der KI haben einen Slug; selbst angelegte bleiben ohne Link -->
            <DestinationCard
              :destination="entry"
              :to="entry.slug ? `/destinations/${entry.slug}` : undefined"
              :eager="index < 4"
            >
              <template #actions>
                <!-- Vor dem Bearbeiten-Dialog: „Bearbeiten“ gesperrt
                <EditDeleteActions
                  :title="entry.title"
                  :deleting="removingIds.includes(entry.id)"
                  @delete="handleRemove(entry.id)"
                />
                -->
                <!-- Vor Phase 11: nur Bearbeiten und Löschen
                <EditDeleteActions
                  :title="entry.title"
                  editable
                  :deleting="removingIds.includes(entry.id)"
                  @edit="editingEntry = entry"
                  @delete="handleRemove(entry.id)"
                />
                -->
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
