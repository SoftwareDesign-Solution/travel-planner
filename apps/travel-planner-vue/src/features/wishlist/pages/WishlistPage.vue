<script setup lang="ts">
/**
 * WishlistPage – persönliche Wishlist unter `/wishlist` (nur mit Anmeldung).
 *
 * @remarks
 * Zeigt die gemerkten Reiseziele des angemeldeten Benutzers mit Lade-, Fehler-
 * und Leerzustand. Basics: Laden in `onMounted` mit `ref`s und dem
 * Wishlist-Service, Benutzer aus dem Sitzungsspeicher (auskommentiert). Advanced:
 * zuerst der Wishlist-Store (Pinia, auskommentiert), dann – aktiv – die
 * Pinia-Colada-Query `useWishlistQuery` mit `DestinationList`. Kopien aus dem
 * Katalog verlinken auf die Detailseite, eigene Einträge haben keine. Jede Karte
 * hat „Bearbeiten“ und „Löschen“ mit Rückfrage (`EditDeleteActions`); gelöscht
 * wird über die Pinia-Colada-Mutation `useRemoveFromWishlistMutation` (vorher
 * Store-Aktion `removeWishlistEntry`). „Bearbeiten“ öffnet
 * `EditWishlistEntryDialog` mit den Werten des Eintrags.
 *
 * Ab Phase 11: „Reise planen“ als primäre Aktion über Bearbeiten/Löschen
 * (`PlanTripDialog` aus dem Trips-Feature); ist eine Reise geplant, zeigt die
 * Karte „Geplant: …“ mit Link zu `/trips`. Dafür nutzt die Seite die
 * Trips-Query mit. Ein Eintrag mit Reisen lässt sich nicht löschen; die Meldung
 * erscheint in seiner Karte.
 */

/* Imports */
import { storeToRefs } from 'pinia';
// import { onMounted, ref } from 'vue';
// import { computed, ref, watch } from 'vue';
import { computed, ref } from 'vue';

// import { Wishlist } from '@/schemas/wishlist.schema';
import type { Wishlist } from '@/schemas/wishlist.schema';

import DestinationFilters from '@/components/DestinationFilters.vue'
// import DestinationList from '@/features/destinations/components/DestinationList.vue';
// import { DestinationList } from '@/features/destinations';
import DestinationList from '@/components/DestinationList.vue';
// import { getWishlist } from '../services/wishlist.service';
// import { getWishlist, removeFromWishlist } from '../services/wishlist.service';
// Seit Phase 11 in src/components:
// import EditDeleteActions from '../components/EditDeleteActions.vue';
import EditDeleteActions from '@/components/EditDeleteActions.vue';
import FormError from '@/components/FormError.vue'
// import EmptyState from '@/components/EmptyState.vue';
// import { useAuthStore } from '@/features/auth/store/auth.store';
import { useAuthStore } from '@/features/auth';
import { findNextTrip, PlanTripDialog, TripPlannedHint, useTripsQuery } from '@/features/trips';
import {
  DEFAULT_DESTINATION_FILTER,
  type DestinationFilter,
} from '@/schemas/destination-filter.schema'
import { collectTags, filterDestinations } from '@/utils/filter-destinations'
import { toIsoDate } from '@/utils/iso-date';

import EditWishlistEntryDialog from '../components/EditWishlistEntryDialog.vue';
import { useRemoveFromWishlistMutation } from '../mutations/wishlist.mutations';
import { useWishlistQuery } from '../queries/wishlist.query';
// import { useWishlistStore } from '../store/wishlist.store';

/* Constants */

/* Interfaces / Types */

/* Props */

/* Models */

/* Emits */

/* Slots */

/* Composables */
// Basics: Benutzer direkt aus der Sitzung im Browser, kein Store
// import { loadSession } from '@/utils/auth-storage';
// const currentUser = computed(() => loadSession()?.user ?? null);

// Advanced: Benutzer aus dem Pinia-Store
const { currentUser } = storeToRefs(useAuthStore());
// Advanced (vor Pinia Colada): Wishlist im Pinia-Store
// const wishlistStore = useWishlistStore();
// const { items, status, error, removeError } = storeToRefs(wishlistStore);
// const { items, status, error } = storeToRefs(wishlistStore);
/** Advanced: Wishlist aus der Pinia-Colada-Query (gemeinsamer Cache mit dem Katalog). */
const { data: items, error: queryError, isPending, refetch } = useWishlistQuery();
/** Advanced: Löschen über Pinia Colada; Fehler und laufende Anfragen liefert die Mutation. */
const removeMutation = useRemoveFromWishlistMutation();
/** Eintrag zum letzten Löschfehler (Meldung in seiner Karte). */
const removeFailedId = removeMutation.failedId;
/** Ab Phase 11: Reisen für „Geplant: …“ (gemeinsamer Cache mit „Meine Reisen“). */
const { data: trips } = useTripsQuery();

/* State */
// Kopie, damit Eingaben die Standardwerte nicht verändern
const filter = ref<DestinationFilter>({ ...DEFAULT_DESTINATION_FILTER })
/** Eintrag im Bearbeiten-Dialog; `null` = Dialog geschlossen. */
const editingEntry = ref<Wishlist | null>(null);
/** Eintrag im Dialog „Reise planen“; `null` = Dialog geschlossen. */
const planningEntry = ref<Wishlist | null>(null);

// Basics: Wishlist lokal in der Seite
// const destinations = ref<Wishlist[]>([])
// const error = ref<string | null>(null)
// const isLoading = ref<boolean>(true)
// const removeError = ref<string | null>(null)

/* Computed Properties */
/** Fehler beim Entfernen aus der Mutation. */
const removeError = computed(() => removeMutation.error.value?.message ?? null);
/** Löschfehler ohne sichtbare Karte (z. B. Eintrag schon verschwunden oder ausgefiltert). */
const removeErrorWithoutCard = computed(
  () =>
    removeError.value !== null &&
    !visibleDestinations.value?.some((entry) => entry.id === removeFailedId.value),
);
/** Heutiger Tag für „Geplant: …“ (nur laufende und kommende Reisen). */
const today = toIsoDate(new Date());

// /** `idle` zählt mit, damit vor dem ersten Abruf kein Leerzustand aufblitzt. */
// const isLoading = computed(() => status.value === 'idle' || status.value === 'loading');
/** Erstes Laden (`isPending`); ein erneutes Laden im Hintergrund zeigt die Liste weiter. */
const isLoading = computed(() => isPending.value);
/** Ladefehler als Text für `DestinationList`. */
const error = computed(() => queryError.value?.message ?? null);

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
// function handleRetry() {
//   if (currentUser.value) void wishlistStore.fetchWishlist(currentUser.value.id);
// }
function handleRetry() {
  void refetch();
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

// /** Entfernt einen Eintrag nach der Rückfrage in der Karte. */
// function handleRemove(entry: Wishlist) {
//   void wishlistStore.removeWishlistEntry(entry.id);
// }

/** Entfernt einen Eintrag über die Mutation, nach der Rückfrage in der Karte. */
function handleRemove(entry: Wishlist) {
  if (!currentUser.value) return;
  removeMutation.mutate({ id: entry.id, userId: currentUser.value.id });
}

/** Nächste Reise zu einem Eintrag (läuft gerade oder beginnt als nächste). */
function nextTripOf(entry: Wishlist) {
  return findNextTrip(
    (trips.value ?? []).filter((trip) => trip.wishlistId === entry.id),
    today,
  );
}

/** Kopien aus dem Katalog öffnen die Detailseite; eigene Einträge haben keine. */
function getLink(entry: Wishlist): string | undefined {
  return entry.destinationId && entry.slug ? `/destinations/${entry.slug}` : undefined;
}

/* Watchers */
// Advanced (vor Pinia Colada): eigene Wishlist über den Store laden (`useWishlistQuery` lädt selbst)
// // Nur einmal laden; der Katalog hat die Wishlist evtl. schon geladen.
// // Nach Abmelden oder Benutzerwechsel steht der Store wieder auf `idle`
// watch(
//   [() => currentUser.value?.id, status],
//   ([userId, current]) => {
//     if (userId !== undefined && current === 'idle') {
//       void wishlistStore.fetchWishlist(userId);
//     }
//   },
//   { immediate: true },
// );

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

    <!-- Vor Phase 11: Fehler beim Löschen über der Liste (jetzt in der Karte)
    <div class="mb-6 empty:hidden">
      <FormError :message="removeError" />
    </div>
    -->
    <!-- Fehler ohne betroffene Karte (z. B. Eintrag schon verschwunden) weiter oben -->
    <div
      v-if="removeErrorWithoutCard"
      class="mb-6"
    >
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
        <!-- Vor dem Bearbeiten-Dialog: „Bearbeiten“ gesperrt
        <EditDeleteActions
          :title="destination.title"
          :deleting="removeMutation.isPending(destination.id)"
          @delete="handleRemove(destination)"
        />
        -->
        <!-- Vor Phase 11: nur Bearbeiten und Löschen
        <EditDeleteActions
          :title="destination.title"
          editable
          :deleting="removeMutation.isPending(destination.id)"
          @edit="editingEntry = destination"
          @delete="handleRemove(destination)"
        />
        -->
        <div class="flex flex-col gap-2 pt-1">
          <TripPlannedHint
            v-if="nextTripOf(destination)"
            :start-date="nextTripOf(destination)!.startDate"
          />
          <button
            type="button"
            :aria-label="`Reise planen: ${destination.title}`"
            class="btn-primary cursor-pointer py-3"
            @click="planningEntry = destination"
          >
            Reise planen
          </button>
          <!-- Basics: gleiche Aktion, Löschen über die lokale `handleRemove`-Variante -->
          <EditDeleteActions
            :title="destination.title"
            editable
            :deleting="removeMutation.isPending(destination.id)"
            @edit="editingEntry = destination"
            @delete="handleRemove(destination)"
          />
          <FormError
            v-if="removeFailedId === destination.id"
            :message="removeError"
          />
        </div>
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
