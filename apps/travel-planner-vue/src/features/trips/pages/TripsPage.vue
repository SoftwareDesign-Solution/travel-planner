<script setup lang="ts">
/**
 * TripsPage – geplante Reisen unter `/trips` (nur mit Anmeldung).
 *
 * @remarks
 * Zwei Abschnitte: „Kommende Reisen“ (laufende zuerst, dann nach Startdatum)
 * und „Vergangene Reisen“ (zuletzt beendete zuerst), je mit Anzahl und bei den
 * kommenden der Summe der Nächte. Ohne Reisen erscheint ein Leerzustand mit Link
 * zur Wishlist. Jede Karte hat „Bearbeiten“ (Modal) und „Löschen“ mit Rückfrage;
 * das Ziel bleibt dabei in der Wishlist. Geladen wird über die Pinia-Colada-Query
 * `useTripsQuery` (gemeinsamer Cache mit der Wishlist).
 *
 * Der heutige Tag wird einmal beim Öffnen bestimmt; alle Status beziehen sich
 * auf diesen Tag.
 */

/* Imports */
import { storeToRefs } from 'pinia';
import { computed, ref } from 'vue';

import type { Trip } from '@/schemas/trip.schema';

import EditDeleteActions from '@/components/EditDeleteActions.vue';
import ErrorState from '@/components/ErrorState.vue';
import FormError from '@/components/FormError.vue';
import LoadingState from '@/components/LoadingState.vue';
import { useAuthStore } from '@/features/auth';
import { toIsoDate } from '@/utils/iso-date';

import EditTripDialog from '../components/EditTripDialog.vue';
import TripCard from '../components/TripCard.vue';
import { useRemoveTripMutation } from '../mutations/trips.mutations';
import { useTripsQuery } from '../queries/trips.query';
import {
  countNights,
  formatNights,
  formatTripCount,
  getTripStatus,
  splitTrips,
} from '../utils/trip-dates';

/* Constants */
const today = toIsoDate(new Date());

/* Composables */
const { currentUser } = storeToRefs(useAuthStore());
const { data: trips, error: queryError, isPending, refetch } = useTripsQuery();
const removeMutation = useRemoveTripMutation();

/* State */
/** Reise im Bearbeiten-Dialog; `null` = Dialog geschlossen. */
const editingTrip = ref<Trip | null>(null);

/* Computed Properties */
const error = computed(() => queryError.value?.message ?? null);
const removeError = computed(() => removeMutation.error.value?.message ?? null);
const groups = computed(() => splitTrips(trips.value ?? [], today));

/** Abschnitte mit Überschrift und Zusammenfassung; leere Abschnitte entfallen. */
const sections = computed(() =>
  [
    {
      id: 'trips-upcoming',
      title: 'Kommende Reisen',
      items: groups.value.upcoming,
      summary: `${formatTripCount(groups.value.upcoming.length)} · ${formatNights(
        groups.value.upcoming.reduce(
          (sum, trip) => sum + countNights(trip.startDate, trip.endDate),
          0,
        ),
      )}`,
    },
    {
      id: 'trips-past',
      title: 'Vergangene Reisen',
      items: groups.value.past,
      summary: formatTripCount(groups.value.past.length),
    },
  ].filter((section) => section.items.length > 0),
);

/* Methods */

/** Löscht eine Reise über die Mutation, nach der Rückfrage in der Karte. */
function handleRemove(trip: Trip) {
  if (!currentUser.value) return;
  removeMutation.mutate({ id: trip.id, userId: currentUser.value.id });
}
</script>

<template>
  <section class="page-container py-10">
    <header>
      <h1 class="font-display text-5xl">
        Meine Reisen
      </h1>
      <p class="mt-3 max-w-[62ch] text-[15px] leading-relaxed text-ink-soft">
        Hier landen alle Ziele aus deiner Wishlist, für die du einen Zeitraum festgelegt hast –
        mit Notizen zu Unterkunft, Anreise und Ideen vor Ort.
      </p>
    </header>

    <div class="mt-6 empty:hidden">
      <FormError :message="removeError" />
    </div>

    <div
      v-if="isPending"
      class="mt-10"
    >
      <LoadingState message="Reisen werden geladen …" />
    </div>

    <div
      v-else-if="error"
      class="mt-10"
    >
      <ErrorState
        title="Reisen konnten nicht geladen werden"
        :message="error"
        @retry="refetch()"
      />
    </div>

    <section
      v-else-if="(trips ?? []).length === 0"
      class="mt-10 rounded-xl border border-dashed border-field bg-white px-6 py-14 text-center"
    >
      <p
        aria-hidden="true"
        class="mx-auto grid size-14 place-items-center rounded-full bg-teal-soft font-mono text-teal-ink"
      >
        0
      </p>
      <h2 class="mt-5 font-display text-3xl">
        Noch keine Reise geplant
      </h2>
      <p class="mx-auto mt-3 max-w-[48ch] text-[15px] leading-relaxed text-ink-soft">
        Such dir ein Ziel aus deiner Wishlist aus und klick auf „Reise planen“. Zeitraum und
        Notizen reichen für den Anfang.
      </p>
      <RouterLink
        to="/wishlist"
        class="btn-primary mt-6 inline-block px-6 py-3 text-[14px]"
      >
        Zur Wishlist
      </RouterLink>
    </section>

    <template v-else>
      <section
        v-for="section in sections"
        :key="section.id"
        :aria-labelledby="section.id"
        class="mt-10"
      >
        <div class="mb-5 flex items-baseline justify-between gap-4">
          <h2
            :id="section.id"
            class="font-display text-3xl"
          >
            {{ section.title }}
          </h2>
          <p class="font-mono text-[12.5px] text-ink-soft">
            {{ section.summary }}
          </p>
        </div>
        <ul class="flex flex-col gap-4">
          <li
            v-for="trip in section.items"
            :key="trip.id"
          >
            <TripCard
              :trip="trip"
              :status="getTripStatus(trip, today)"
            >
              <template #actions>
                <EditDeleteActions
                  :title="`Reise nach ${trip.title}`"
                  editable
                  :deleting="removeMutation.isPending(trip.id)"
                  confirm-hint="Das Ziel bleibt in deiner Wishlist."
                  @edit="editingTrip = trip"
                  @delete="handleRemove(trip)"
                />
              </template>
            </TripCard>
          </li>
        </ul>
      </section>
    </template>

    <EditTripDialog
      :trip="editingTrip"
      @close="editingTrip = null"
    />
  </section>
</template>
