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
 * `EditWishlistEntryDialog`. Nur Kopien aus dem Katalog verlinken auf die
 * Detailseite; eigene Einträge haben keine.
 *
 * Vue-App zum Vergleich: `useWishlistQuery` und `useRemoveFromWishlistMutation`
 * (Pinia Colada).
 */

/* Imports */
import type { DestinationFilter } from '#shared/schemas/destination-filter.schema';
import type { Wishlist } from '#shared/schemas/wishlist.schema';

/* Composables */
useHead({ title: 'Meine Wishlist' });
const route = useRoute();
const router = useRouter();
const { user } = useUserSession();
const { data: entries, status, refresh } = await useWishlist();

/* State */

/** Einträge, die gerade entfernt werden. */
const removingIds = ref<number[]>([]);
/** Fehlermeldung beim Entfernen. */
const removeError = ref<string | null>(null);
/** Eintrag im Bearbeiten-Dialog; `null` = Dialog geschlossen. */
const editingEntry = ref<Wishlist | null>(null);

/* Computed Properties */

/** Filter aus der Adresse, wie im Katalog. */
const filter = computed<DestinationFilter>({
  get: () => parseFilterParams(route.query),
  set: (value) => {
    void router.replace({ query: Object.fromEntries(toFilterParams(value)) });
  },
});

const visibleEntries = computed(() => filterDestinations(entries.value, filter.value));
// Tags aus allen Einträgen, damit gewählte Tags beim Filtern nicht verschwinden
const availableTags = computed(() => collectTags(entries.value));

/* Functions */

/** Alle Filter zurücksetzen: Adresse ohne Suchparameter. */
function resetFilter() {
  void router.replace({ query: {} });
}

/** Entfernt einen Eintrag nach der Rückfrage in der Karte. */
async function handleRemove(id: number) {
  removeError.value = null;
  removingIds.value = [...removingIds.value, id];
  try {
    await $fetch(`/api/wishlist/${id}`, { method: 'DELETE' });
    await refresh();
  } catch (error) {
    removeError.value = toServerErrorMessage(error);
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

      <div class="mb-6 empty:hidden">
        <FormError :message="removeError" />
      </div>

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

      <template v-else>
        <h2 class="sr-only">
          Gemerkte Reiseziele
        </h2>
        <ul class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <li
            v-for="(entry, index) in visibleEntries"
            :key="entry.id"
            class="grid"
          >
            <!-- Nur Kopien aus dem Katalog haben eine Detailseite; eigene Einträge ohne Link -->
            <DestinationCard
              :destination="entry"
              :to="entry.destinationId ? `/destinations/${entry.slug}` : undefined"
              :eager="index < 3"
            >
              <template #actions>
                <!-- Vor dem Bearbeiten-Dialog: „Bearbeiten“ gesperrt
                <EditDeleteActions
                  :title="entry.title"
                  :deleting="removingIds.includes(entry.id)"
                  @delete="handleRemove(entry.id)"
                />
                -->
                <EditDeleteActions
                  :title="entry.title"
                  editable
                  :deleting="removingIds.includes(entry.id)"
                  @edit="editingEntry = entry"
                  @delete="handleRemove(entry.id)"
                />
              </template>
            </DestinationCard>
          </li>
        </ul>
      </template>
    </template>

    <EditWishlistEntryDialog
      :entry="editingEntry"
      @close="editingEntry = null"
    />
  </section>
</template>
