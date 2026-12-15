<script setup lang="ts">
/**
 * DestinationDetailPage – Detailseite eines Reiseziels unter `/destinations/:slug`.
 *
 * @remarks
 * Liest den Slug aus der Route (`useRoute().params`, React: `useParams`) und lädt
 * das Reiseziel über `useDestinationBySlugQuery` (Pinia Colada). Aufbau wie im
 * Mockup: Saison-Badge und Tags über dem Titel, Faktenleiste, „Beste Reisezeit“
 * (`MonthlyRatingChart`), Höhepunkte im Format 4:3 und „Ähnliche Ziele“
 * (`SimilarDestinations`, aufgelöst aus dem Katalog-Cache); rechts Richtwert,
 * Kostenliste und Karte mit Koordinaten. „Zur Wishlist“ ist bis Phase 9 ein
 * Platzhalter. Antwortet die API mit 404 (unbekannter Slug), erscheint
 * `NotFoundState` statt der Fehlermeldung.
 */

/* Imports */
import { computed } from 'vue';
import { useRoute } from 'vue-router';

import type { Destination } from '@/schemas/destination.schema';

import ErrorState from '@/components/ErrorState.vue';
import LoadingState from '@/components/LoadingState.vue';
import NotFoundState from '@/components/NotFoundState.vue';
import { ApiError } from '@/services/api-client';
import { formatCoordinates } from '@/utils/format-coordinates';
import { formatDuration } from '@/utils/format-duration';
import { formatPrice } from '@/utils/format-price';

import MonthlyRatingChart from '../components/MonthlyRatingChart.vue';
import SimilarDestinations from '../components/SimilarDestinations.vue';
import { useDestinationBySlugQuery, useDestinationsQuery } from '../queries/destinations.query';

/* Composables */
const route = useRoute();
// Getter statt Wert: Ändert sich der Slug (z. B. über „Ähnliche Ziele“), lädt die Query neu
const { data: destination, error, isPending, refetch } = useDestinationBySlugQuery(() =>
  String(route.params.slug),
);
// Katalog aus dem gemeinsamen Cache, um die ähnlichen Ziele aufzulösen
const { data: allDestinations } = useDestinationsQuery();

/* Computed Properties */

/** Unbekannter Slug: Die API meldet 404, das ist kein Fehler zum Wiederholen. */
const isNotFound = computed(() => error.value instanceof ApiError && error.value.status === 404);

/** Ähnliche Ziele aus `similarDestinationIds`, in der dort angegebenen Reihenfolge. */
const similarDestinations = computed(() =>
  (destination.value?.details.similarDestinationIds ?? [])
    .map((id) => allDestinations.value?.find((candidate) => candidate.id === id))
    .filter((candidate): candidate is Destination => candidate !== undefined),
);

/** Einträge der Faktenleiste unter der Beschreibung. */
const facts = computed(() =>
  destination.value
    ? [
        { label: 'Beste Saison', value: destination.value.season },
        {
          label: 'Dauer',
          value: formatDuration(destination.value.duration, destination.value.durationMax),
        },
        { label: 'Flugzeit', value: destination.value.details.flightTime },
        { label: 'Sprache', value: destination.value.details.language },
      ]
    : [],
);
</script>

<template>
  <section class="page-container py-10">
    <RouterLink
      to="/destinations"
      class="focus-ring mb-6 inline-block rounded text-[13px] font-medium text-teal-ink hover:underline"
    >
      ← Alle Reiseziele
    </RouterLink>

    <LoadingState
      v-if="isPending"
      message="Reiseziel wird geladen …"
    />

    <NotFoundState
      v-else-if="isNotFound"
      title="Reiseziel nicht gefunden"
      :description="`Zu „${route.params.slug}“ gibt es kein Reiseziel. Vielleicht hat sich die Adresse geändert.`"
    />

    <ErrorState
      v-else-if="error || !destination"
      title="Reiseziel konnte nicht geladen werden"
      :message="error?.message"
      @retry="refetch()"
    />

    <article v-else>
      <img
        :src="destination.imageUrl"
        :alt="`${destination.title}, ${destination.country}`"
        class="slot aspect-[21/9] w-full rounded-xl border border-line object-cover"
      >

      <div class="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
        <div class="min-w-0">
          <ul
            class="flex flex-wrap items-center gap-1.5"
            aria-label="Saison und Tags"
          >
            <li
              class="rounded-full bg-ink px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.06em] text-white"
            >
              {{ destination.season }}
            </li>
            <li
              v-for="tag in destination.tags"
              :key="tag"
              class="tag"
            >
              {{ tag }}
            </li>
          </ul>

          <h1 class="mt-3 font-display text-5xl leading-tight">
            {{ destination.title }}, {{ destination.country }}
          </h1>
          <p class="mt-3 max-w-[62ch] text-[16px] leading-relaxed text-ink-soft">
            {{ destination.description }}
          </p>

          <dl
            class="mt-6 grid grid-cols-2 overflow-hidden rounded-xl border border-line bg-white sm:grid-cols-4"
          >
            <div
              v-for="fact in facts"
              :key="fact.label"
              class="border-line px-4 py-3.5 not-last:border-r"
            >
              <dt class="label-cap">
                {{ fact.label }}
              </dt>
              <dd class="mt-1 font-display text-xl">
                {{ fact.value }}
              </dd>
            </div>
          </dl>

          <h2 class="mt-10 font-display text-3xl">
            Beste Reisezeit
          </h2>
          <div class="mt-4">
            <MonthlyRatingChart :ratings="destination.details.monthlyRatings" />
          </div>

          <h2 class="mt-10 font-display text-3xl">
            Höhepunkte
          </h2>
          <ul class="mt-4 grid gap-4 sm:grid-cols-3">
            <li
              v-for="highlight in destination.details.highlights"
              :key="highlight.title"
              class="overflow-hidden rounded-xl border border-line bg-white"
            >
              <img
                :src="highlight.imageUrl"
                :alt="highlight.title"
                loading="lazy"
                class="slot aspect-[4/3] w-full object-cover"
              >
              <div class="p-4">
                <h3 class="text-[15px] font-semibold">
                  {{ highlight.title }}
                </h3>
                <p class="mt-1 text-[13.5px] text-ink-soft">
                  {{ highlight.description }}
                </p>
              </div>
            </li>
          </ul>

          <template v-if="similarDestinations.length > 0">
            <h2 class="mt-10 font-display text-3xl">
              Ähnliche Ziele
            </h2>
            <div class="mt-4">
              <SimilarDestinations :destinations="similarDestinations" />
            </div>
          </template>
        </div>

        <aside class="flex h-fit flex-col gap-4">
          <section class="rounded-xl border border-line bg-white p-6">
            <h2 class="label-cap">
              Richtwert pro Person
            </h2>
            <p class="mt-1 font-display text-4xl">
              {{ formatPrice(destination.price, { from: true }) }}
            </p>
            <p class="mt-1 text-[13.5px] text-ink-soft">
              {{ destination.details.priceDescription }}
            </p>

            <dl class="mt-5 space-y-2.5 border-t border-line/60 pt-5 text-[13.5px]">
              <div
                v-for="cost in destination.details.costs"
                :key="cost.label"
                class="flex justify-between gap-4"
              >
                <dt class="text-ink-soft">
                  {{ cost.label }}
                </dt>
                <dd class="font-mono">
                  {{ cost.value }}
                </dd>
              </div>
            </dl>

            <!-- Platzhalter bis Phase 9: dort AddToWishlistAction mit Login-Weiterleitung -->
            <div class="mt-6">
              <button
                type="button"
                class="btn-primary w-full"
                disabled
              >
                + Zur Wishlist
              </button>
            </div>
          </section>

          <section class="overflow-hidden rounded-xl border border-line bg-white">
            <h2 class="sr-only">
              Lage
            </h2>
            <div class="slot aspect-[16/10] font-mono text-[12px] text-ink-soft">
              Karte – Lage {{ destination.title }}
            </div>
            <p class="px-4 py-3 font-mono text-[13px]">
              {{ formatCoordinates(destination.details.coordinates) }}
            </p>
          </section>
        </aside>
      </div>
    </article>
  </section>
</template>
