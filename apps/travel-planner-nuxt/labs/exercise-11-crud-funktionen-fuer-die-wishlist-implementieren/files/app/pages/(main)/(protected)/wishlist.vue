<script setup lang="ts">
/** Wishlist `/wishlist` – persönliche Wishlist. */

/* Imports */
import type { DestinationFilter } from '#shared/schemas/destination-filter.schema';
import type { Wishlist } from '#shared/schemas/wishlist.schema';

/* Composables */
useHead({ title: 'Meine Wishlist' });
const route = useRoute();
const router = useRouter();

/* Data */
// TODO: Einträge mit useFetch von /api/wishlist laden
const entries = ref<Wishlist[]>([]);
const status = ref<'error' | 'pending' | 'success'>('success');
function refresh() {
  // TODO: entfällt, sobald useFetch `refresh` liefert
}

/* State */

/** Einträge, die gerade entfernt werden. */
const removingIds = ref<number[]>([]);
/** Fehlermeldung beim Entfernen. */
const removeError = ref<string | null>(null);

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

/** Alle Filter zurücksetzen. */
function resetFilter() {
  void router.replace({ query: {} });
}

/** Entfernt einen Eintrag nach der Rückfrage in der Karte. */
async function handleRemove(id: number) {
  // TODO: DELETE /api/wishlist/:id aufrufen und die Liste neu laden
  console.log('Löschen', id, removingIds.value, removeError.value);
}
</script>

<template>
  <section class="page-container py-10">
    <header class="mb-8">
      <h1 class="font-display text-4xl">
        Meine Wishlist
      </h1>
      <p class="mt-2 text-[15px] text-ink-soft">
        Hier sammelst du deine Reiseziele.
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
            <DestinationCard
              :destination="entry"
              :to="entry.slug ? `/destinations/${entry.slug}` : undefined"
              :eager="index < 4"
            >
              <template #actions>
                  <EditDeleteActions
                    :title="entry.title"
                    :deleting="removingIds.includes(entry.id)"
                    @delete="handleRemove(entry.id)"
                  />
              </template>
            </DestinationCard>
          </li>
        </ul>
      </template>
    </template>
  </section>
</template>
