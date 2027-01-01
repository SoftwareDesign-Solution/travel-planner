<script setup lang="ts">
/**
 * Meine Reisen `/trips` – geplante Reisen (nur mit Anmeldung).
 *
 * @remarks
 * Den Zugriff prüft die globale Middleware `auth.global.ts` (Route Group
 * `(protected)`), die Daten schützen die Server-Routen mit `requireUserSession`.
 *
 * `useTrips` lädt die Reisen (Key `'trips'`, gemeinsam mit der Wishlist). Die
 * Seite teilt sie in „Kommende Reisen“ (laufende zuerst, dann nach Startdatum)
 * und „Vergangene Reisen“ (zuletzt beendete zuerst), je mit Anzahl und bei den
 * kommenden der Summe der Nächte. Den heutigen Tag legt `useToday` beim
 * Server-Rendern fest, damit Status im HTML und im Browser übereinstimmen.
 *
 * Karten-Aktionen: „Bearbeiten“ öffnet `EditTripDialog`, „Löschen“ fragt in der
 * Karte nach und ruft `DELETE /api/trips/:id`; das Ziel bleibt in der Wishlist.
 *
 * Vue-App zum Vergleich: `TripsPage.vue` mit `useTripsQuery` (Pinia Colada).
 *
 * @workshop nuxt
 * @exercise nuxt/17.3 Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen\Reisen planen und anzeigen
 */

/* Imports */
import type { Trip } from '#shared/schemas/trip.schema';

/* Composables */
useHead({ title: 'Meine Reisen' });
const today = useToday();
const { data: trips, status, refresh } = await useTrips();

/* State */

/** Reisen, die gerade gelöscht werden. */
const removingIds = ref<number[]>([]);
/** Fehlermeldung beim Löschen. */
const removeError = ref<string | null>(null);
/** Reise im Bearbeiten-Dialog; `null` = Dialog geschlossen. */
const editingTrip = ref<Trip | null>(null);

/* Computed Properties */

const groups = computed(() => splitTrips(trips.value, today.value));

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

/* Functions */

/** Löscht eine Reise nach der Rückfrage in der Karte. */
async function handleRemove(id: number) {
  removeError.value = null;
  removingIds.value = [...removingIds.value, id];
  try {
    await $fetch(`/api/trips/${id}`, { method: 'DELETE' });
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
      v-if="status === 'pending'"
      class="mt-10"
    >
      <LoadingState message="Reisen werden geladen …" />
    </div>

    <div
      v-else-if="status === 'error'"
      class="mt-10"
    >
      <ErrorState
        title="Reisen konnten nicht geladen werden"
        message="Bitte versuche es in einem Moment noch einmal."
        @retry="refresh()"
      />
    </div>

    <section
      v-else-if="trips.length === 0"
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
      <NuxtLink
        to="/wishlist"
        class="btn-primary mt-6 inline-block px-6 py-3 text-[14px]"
      >
        Zur Wishlist
      </NuxtLink>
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
                <!-- @exercise-begin nuxt/19.2 Kalender-Export als Modul und UI-Komponenten als Layer bereitstellen\Kalender-Datei ausliefern -->
                <!-- @solution-start -->
                <TripCalendarButton
                  :trip="trip"
                  class="mb-1"
                />
                <!-- @solution-end -->
                <!-- @exercise-end -->
                <EditDeleteActions
                  :title="`Reise nach ${trip.title}`"
                  editable
                  :deleting="removingIds.includes(trip.id)"
                  confirm-hint="Das Ziel bleibt in deiner Wishlist."
                  @edit="editingTrip = trip"
                  @delete="handleRemove(trip.id)"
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
