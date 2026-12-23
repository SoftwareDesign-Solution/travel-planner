<script setup lang="ts">
/**
 * DestinationsPage – Katalogseite „Reiseziele entdecken“ mit allen Reisezielen.
 *
 * @remarks
 * Zeigt Lade-, Fehler- und Leerzustand. Basics: Laden mit `onMounted` und `ref`,
 * Zustände direkt im Template (auskommentiert). Advanced (in Basics als Aufgabe
 * mit Lösung): `useDestinationsQuery`
 * (Pinia Colada) mit gemeinsamem Cache unter dem Key `['destinations']` und
 * `DestinationList` für die Zustandsanzeige. Das Suchfeld filtert nach Titel, Land
 * und Beschreibung, dazu Saison- und Tag-Filter (`filterDestinations`, Tags
 * UND-verknüpft); ohne Treffer zeigt die Liste einen eigenen Leerzustand. Die
 * Bedienelemente stecken in `DestinationFilters` (gebunden über `v-model`), die
 * Seite hält nur den Filterzustand. Angemeldete Benutzer merken Reiseziele über
 * „Zur Wishlist“ (`AddToWishlistAction` im Slot `actions`); Gäste sehen den Button
 * auch und landen beim Klick auf dem Login, danach geht es zurück. Basics: Wishlist und
 * Anmeldestatus lokal bzw. aus dem Sitzungsspeicher, direkter Service-Aufruf.
 * Advanced: zuerst der Wishlist-Store (Pinia), dann – aktiv – die Pinia-Colada-
 * Query `useWishlistQuery` und die Mutation `useAddToWishlistMutation`.
 */

/* Imports */
//import { useQuery } from '@pinia/colada'
//import { onMounted, ref } from 'vue'
import { storeToRefs } from 'pinia'
//import { computed, ref } from 'vue'
//import { computed, ref, watch } from 'vue'
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import type { Destination } from '@/schemas/destination.schema'

//import DestinationCard from '@/components/DestinationCard.vue'
//import EmptyState from '@/components/EmptyState.vue'
//import ErrorState from '@/components/ErrorState.vue'
//import LoadingState from '@/components/LoadingState.vue'
//import { type Destination } from '@/schemas/destination.schema'
//import { getDestinations } from '@/services/destination.service'
// Vor dem Auslagern in DestinationFilters
//import {
//  DEFAULT_DESTINATION_FILTER,
//  type DestinationFilter,
//  SORT_DIRECTION_LABELS,
//  SORT_FIELD_LABELS,
//  SORT_FIELDS,
//  type SortField,
//} from '@/schemas/destination-filter.schema'
//import { SEASONS } from '@/schemas/destination.schema'
import DestinationFilters from '@/components/DestinationFilters.vue'
//import DestinationList from '../components/DestinationList.vue'
import DestinationList from '@/components/DestinationList.vue'
import FormError from '@/components/FormError.vue'
//import { useAuthStore } from '@/features/auth/store/auth.store'
import { useAuthStore } from '@/features/auth'
// Basics: Wishlist ohne Store
//import { addToWishlist, getWishlist } from '@/features/wishlist/services/wishlist.service'
//import type { Wishlist } from '@/schemas/wishlist.schema'
//import AddToWishlistAction from '@/features/wishlist/components/AddToWishlistAction.vue'
//import { useWishlistStore } from '@/features/wishlist/store/wishlist.store'
//import { AddToWishlistAction, useWishlistStore } from '@/features/wishlist'
import {
  AddToWishlistAction,
  useAddToWishlistMutation,
  useWishlistQuery,
  // useWishlistStore,
} from '@/features/wishlist'
import {
  DEFAULT_DESTINATION_FILTER,
  type DestinationFilter,
} from '@/schemas/destination-filter.schema'
import { collectTags, filterDestinations } from '@/utils/filter-destinations'

import { useDestinationsQuery } from '../queries/destinations.query'

/* Constants */

/* Interfaces / Types */

/* Props */

/* Models */

/* Emits */

/* Slots */

/* Composables */
//const {
//    state: destinations,
//    error,
//    isPending,
//    refetch: loadDestinations,
//} = useQuery({
//    key: ['destinations'],
//    query: getDestinations,
//});

const { 
    data: destinations, 
    error, 
    isPending, 
    refetch: loadDestinations
} = useDestinationsQuery();

// Basics: Anmeldestatus direkt aus dem Browser, kein Store
//import { loadSession } from '@/utils/auth-storage'
//const currentUser = computed(() => loadSession()?.user ?? null)
//const isAuthenticated = computed(() => currentUser.value !== null)

// Advanced: Anmeldestatus aus dem Pinia-Store
const { isAuthenticated, currentUser } = storeToRefs(useAuthStore())
const route = useRoute()
const router = useRouter()
// Advanced (vor Pinia Colada): Wishlist im Pinia-Store
//const wishlistStore = useWishlistStore()
// `addError`: nur Fehler beim Merken; Ladefehler zeigt die Wishlist-Seite
//const { addError: wishlistError, status: wishlistStatus } = storeToRefs(wishlistStore)
//const { status: wishlistStatus } = storeToRefs(wishlistStore)
/** Advanced: eigene Wishlist aus der Pinia-Colada-Query (gemeinsamer Cache mit der Wishlist-Seite). */
const { data: wishlistEntries, isPending: isWishlistPending } = useWishlistQuery()
/** Advanced: „Zur Wishlist“ über Pinia Colada; Fehler und laufende Anfragen liefert die Mutation. */
const addMutation = useAddToWishlistMutation()

/** Fehler beim Merken aus der Mutation (Ladefehler zeigt die Wishlist-Seite). */
const wishlistError = computed(() => addMutation.error.value?.message ?? null)

/* State */
// Kopie, damit Eingaben die Standardwerte nicht verändern
const filter = ref<DestinationFilter>({ ...DEFAULT_DESTINATION_FILTER })

//const destinations = ref<Destination[]>([])
//const error = ref<string | null>(null)
//const isLoading = ref<boolean>(true)

// Basics: Wishlist-Einträge und Fehler lokal statt im Store
//const wishlistItems = ref<Wishlist[]>([])
//const wishlistError = ref<string | null>(null)
//const pendingIds = ref<number[]>([])

/* Computed Properties */
/**
 * Reiseziele nach Suche, Saison und Tags gefiltert und sortiert. Vor dem ersten
 * Laden `undefined`, damit die Liste den Ladezustand zeigt.
 */
const visibleDestinations = computed(() =>
  destinations.value ? filterDestinations(destinations.value, filter.value) : undefined,
)

/**
 * Es gibt Reiseziele, aber keine passt zu den Filtern – unterscheidet den
 * Leerzustand „keine Treffer“ von „keine Daten“.
 */
const hasNoMatches = computed(
  () => (destinations.value?.length ?? 0) > 0 && visibleDestinations.value?.length === 0,
)

/**
 * Alle Tags der geladenen Reiseziele, alphabetisch und ohne Doppelte – für die
 * Tag-Chips. Aus allen Zielen statt nur den gefilterten, damit gewählte Tags nicht
 * verschwinden; vor dem ersten Laden leer.
 */
const availableTags = computed(() =>
  destinations.value ? collectTags(destinations.value) : [],
)

// Vor dem Auslagern: jetzt in DestinationFilters
//const hasActiveFilter = computed(
//  () =>
//    filter.value.search !== DEFAULT_DESTINATION_FILTER.search ||
//    filter.value.season !== DEFAULT_DESTINATION_FILTER.season ||
//    filter.value.sortField !== DEFAULT_DESTINATION_FILTER.sortField ||
//    filter.value.sortDirection !== DEFAULT_DESTINATION_FILTER.sortDirection ||
//    filter.value.tags.length > 0,
//);

/* Functions */

// Basics: Service direkt aufrufen und den lokalen Zustand ergänzen
//async function handleAddToWishlist(destination: Destination) {
//  if (!currentUser.value) return
//  wishlistError.value = null
//  pendingIds.value = [...pendingIds.value, destination.id]
//  try {
//    const entry = await addToWishlist(destination, currentUser.value.id)
//    wishlistItems.value = [...wishlistItems.value, entry]
//  } catch (err) {
//    wishlistError.value = err instanceof Error ? err.message : String(err)
//  } finally {
//    pendingIds.value = pendingIds.value.filter((id) => id !== destination.id)
//  }
//}

///** Merkt ein Reiseziel für den angemeldeten Benutzer. */
//function handleAddToWishlist(destination: Destination) {
//  if (!currentUser.value) return
//  void wishlistStore.addDestinationToWishlist(destination, currentUser.value.id)
//}

/**
 * Gäste zum Login schicken; der Parameter `redirect` (wie beim Auth-Guard) führt
 * nach Login oder Registrierung hierher zurück.
 */
function redirectToLogin() {
  void router.push({ name: 'login', query: { redirect: route.fullPath } })
}

/** Ist das Reiseziel (Katalog-ID) schon gemerkt? */
function isInWishlist(destinationId: number): boolean {
  return wishlistEntries.value?.some((entry) => entry.destinationId === destinationId) ?? false
}

/** Merkt ein Reiseziel über die Mutation; Doppelklick und schon gemerkte Ziele werden ignoriert. */
function handleAddToWishlist(destination: Destination) {
  if (!currentUser.value) return
  if (isInWishlist(destination.id) || addMutation.isPending(destination.id)) return
  addMutation.mutate({ destination, userId: currentUser.value.id })
}

// Vor dem Auslagern: jetzt in DestinationFilters
///** Ist der Tag ausgewählt? */
//function isSelected(tag: string): boolean {
//  return filter.value.tags.includes(tag)
//}
//
///** Tag an- bzw. abwählen (UND-Verknüpfung in `filterDestinations`). */
//function toggleTag(tag: string) {
//  filter.value.tags = isSelected(tag)
//    ? filter.value.tags.filter((selected) => selected !== tag)
//    : [...filter.value.tags, tag]
//}
//
///** Sortierrichtung zwischen auf- und absteigend umschalten. */
//function toggleSortDirection() {
//  filter.value.sortDirection = filter.value.sortDirection === 'asc' ? 'desc' : 'asc'
//}

//const loadDestinations = async () => {
//    
//    isLoading.value = true
//    error.value = null
//
//    getDestinations()
//        .then((data) => {
//            destinations.value = data
//        })
//        .catch((err) => {
//            error.value = err.message || 'Fehler beim Laden der Reiseziele'
//        })
//        .finally(() => {
//            isLoading.value = false
//        })
//    
//    /*
//    try {
//        destinations.value = await getDestinations();
//    } catch (err) {
//        error.value = err instanceof Error ? err.message : 'Fehler beim Laden der Reiseziele';
//    } finally {
//        isLoading.value = false;
//    }
//    */
//
//}

/* Watchers */

// Basics: eigene Wishlist laden, sobald ein Benutzer angemeldet ist
//watch(
//  currentUser,
//  (user) => {
//    wishlistItems.value = []
//    if (!user) return
//    getWishlist(user.id)
//      .then((items) => (wishlistItems.value = items))
//      .catch((err: unknown) => {
//        wishlistError.value = err instanceof Error ? err.message : String(err)
//      })
//  },
//  { immediate: true },
//)

// Advanced (vor Pinia Colada): eigene Wishlist über den Store laden (`useWishlistQuery` lädt selbst)
//// Eigene Wishlist laden, damit die Karten „In deiner Wishlist“ zeigen können.
//// `idle` gilt auch nach Abmelden oder Benutzerwechsel (Store setzt sich zurück)
//watch(
//  [() => currentUser.value?.id, wishlistStatus],
//  ([userId, status]) => {
//    if (userId !== undefined && status === 'idle') {
//      void wishlistStore.fetchWishlist(userId)
//    }
//  },
//  { immediate: true },
//)

/* Lifecycle Hooks */
//onMounted(() => {
//    void loadDestinations()
//})

/* Expose */
</script>

<template>
  <section class="page-container py-10">
    <!-- Vor dem Auslagern in DestinationFilters
    <header class="mb-8 flex flex-wrap items-end justify-between gap-6">
      <div>
        <h1 class="font-display text-4xl">
          Reiseziele entdecken
        </h1>
        <p class="mt-2 text-[15px] text-ink-soft">
          Stöbern geht ohne Konto. Zum Speichern in der eigenen Wishlist meldest du dich an.
        </p>
      </div>

      <div class="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
        <label
          for="destination-season"
          class="sr-only"
        >
          Saison
        </label>
        <select
          id="destination-season"
          v-model="filter.season"
          class="field cursor-pointer sm:w-48"
        >
          <option :value="null">
            Alle Saisons
          </option>
          <option
            v-for="season in SEASONS"
            :key="season"
            :value="season"
          >
            {{ season }}
          </option>
        </select>

        <label
          for="destination-sort"
          class="sr-only"
        >
          Sortieren nach
        </label>

        <select
          id="destination-sort"
          v-model="filter.sortField"
          class="field cursor-pointer sm:w-44"
        >
          <option
            v-for="field in SORT_FIELDS"
            :key="field"
            :value="field"
          >
            Sortieren: {{ SORT_FIELD_LABELS[field] }}
          </option>
        </select>

        <button
          type="button"
          :aria-label="`Sortierrichtung: ${SORT_DIRECTION_LABELS[filter.sortDirection]}, umschalten`"
          :title="SORT_DIRECTION_LABELS[filter.sortDirection]"
          class="btn-ghost cursor-pointer px-3.5"
          @click="toggleSortDirection"
        >
          <span aria-hidden="true">{{ filter.sortDirection === 'asc' ? '↑' : '↓' }}</span>
        </button>

        <label
          for="destination-search"
          class="sr-only"
        >Ziel suchen</label>
        <input
          id="destination-search"
          v-model="filter.search"
          type="search"
          placeholder="Ziel suchen"
          class="field"
        >
      </div>
    </header>

    <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
      <ul
        v-if="availableTags.length > 0"
        class="mb-6 flex flex-wrap gap-2"
        aria-label="Nach Tags filtern"
      >
        <li
          v-for="tag in availableTags"
          :key="tag"
        >
          <button
            type="button"
            :aria-pressed="isSelected(tag)"
            :class="isSelected(tag) ? 'chip border-teal bg-teal-soft text-teal-ink' : 'chip'"
            @click="toggleTag(tag)"
          >
            {{ tag }}
          </button>
        </li>
      </ul>

      <button
        v-if="hasActiveFilter"
        type="button"
        class="focus-ring shrink-0 cursor-pointer rounded py-1.5 text-[13px] font-medium text-teal-ink underline underline-offset-4 hover:text-teal-dark"
        @click="filter = { ...DEFAULT_DESTINATION_FILTER }"
      >
        Filter zurücksetzen
      </button>
    </div>
    -->

    <!-- Vor der Angleichung ans Mockup: Überschrift über den Slot `heading`
    <DestinationFilters
      v-model="filter"
      :available-tags="availableTags"
    >
      <template #heading>
        <h1 class="font-display text-4xl">
          Reiseziele entdecken
        </h1>
        <p class="mt-2 text-[15px] text-ink-soft">
          Stöbern geht ohne Konto. Zum Speichern in der eigenen Wishlist meldest du dich an.
        </p>
      </template>
    </DestinationFilters>
    -->
    <header class="mb-8">
      <h1 class="font-display text-4xl">
        Reiseziele entdecken
      </h1>
      <p class="mt-2 text-[15px] text-ink-soft">
        Stöbern geht ohne Konto. Zum Speichern in der eigenen Wishlist meldest du dich an.
      </p>
    </header>

    <DestinationFilters
      v-model="filter"
      :available-tags="availableTags"
    />

    <!-- Basics: Zustände direkt in der Seite
    <LoadingState
      v-if="isPending"
      message="Reiseziele werden geladen …"
    />

    <ErrorState
      v-else-if="error"
      title="Reiseziele konnten nicht geladen werden"
      :message="error.message"
      @retry="loadDestinations"
    />

    <EmptyState
      v-else-if="destinations?.length === 0"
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
    -->

    <div class="mb-6 empty:hidden">
      <FormError :message="wishlistError" />
    </div>

    <DestinationList
      :destinations="visibleDestinations"
      :get-link="(destination) => `/destinations/${destination.slug}`"
      :is-loading="isPending"
      :error="error?.message ?? null"
      :empty-title="hasNoMatches ? 'Keine passenden Reiseziele' : 'Keine Reiseziele gefunden'"
      :empty-description="
        hasNoMatches
          ? 'Passe die Suche oder die Filter an, um mehr Ziele zu sehen.'
          : 'Es sind aktuell keine Reiseziele verfügbar. Bitte versuche es später erneut.'
      "
      @retry="loadDestinations()"
    >
      <!-- Vor der Gäste-Weiterleitung: Merken nur mit Anmeldung
      <template
        v-if="isAuthenticated"
        #actions="{ destination }"
      >
      -->
      <!-- „Zur Wishlist“ für alle; Gäste landen beim Klick auf dem Login -->
      <template #actions="{ destination }">
        <!-- Basics:
        <AddToWishlistAction
          :title="destination.title"
          :added="wishlistItems.some((entry) => entry.destinationId === destination.id)"
          :pending="pendingIds.includes(destination.id)"
          @add="handleAddToWishlist(destination)"
        />
        -->
        <!-- Advanced (vor Pinia Colada): Store-Aktion statt Mutation:
        <AddToWishlistAction
          :title="destination.title"
          :added="wishlistStore.isInWishlist(destination.id)"
          :pending="wishlistStore.isAddPending(destination.id)"
          :disabled="wishlistStatus === 'idle' || wishlistStatus === 'loading'"
          @add="handleAddToWishlist(destination)"
        />
        -->
        <!-- `disabled`: erst klickbar, wenn feststeht, ob das Ziel schon gemerkt ist -->
        <AddToWishlistAction
          v-if="isAuthenticated"
          :title="destination.title"
          :added="isInWishlist(destination.id)"
          :pending="addMutation.isPending(destination.id)"
          :disabled="isWishlistPending"
          @add="handleAddToWishlist(destination)"
        />
        <AddToWishlistAction
          v-else
          :title="destination.title"
          :added="false"
          @add="redirectToLogin"
        />
      </template>
    </DestinationList>
  </section>
</template>