<script setup lang="ts">
/**
 * Detailseite `/destinations/:slug` – ein Reiseziel mit allen Details.
 *
 * @workshop nuxt
 * @exercise nuxt/02.3 Reisezielübersicht und Detailseiten erstellen\Detailseite anlegen
 */

/* Imports */
/** @exercise-begin nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen */
/** @solution-start */
import type { WishlistDetails } from '#shared/schemas/destination-details.schema';
import type { Wishlist } from '#shared/schemas/wishlist.schema';
/** @solution-end */
/** @exercise-end */
/** @exercise-begin nuxt/07.2 Reiseziele über die REST-API laden\Detailseite laden */
/** @solution-start */
/** @solution-end */
/** @exercise-starter
import { destinationSchema } from '#shared/schemas/destination.schema';
import data from '~~/server/db/seed/destinations.json';
*/
/** @exercise-end */

/* Composables */
const route = useRoute();
const slug = computed(() => String(route.params.slug));
/** @exercise-begin nuxt/16.2 Persönlichen Bereich des Travel Planners schützen\Nach der Anmeldung zurückkehren */
/** @solution-start */
const { loggedIn } = useUserSession();
/** @solution-end */
/** @exercise-end */

/* Data */
/** @exercise-begin nuxt/07.2 Reiseziele über die REST-API laden\Detailseite laden */
/** @solution-start */
const {
  /** @exercise-begin nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen */
  /** @solution-start */
  data: catalogDestination,
  /** @solution-end */
  /** @exercise-starter
  data: destination,
  */
  /** @exercise-end */
  /** @exercise-begin nuxt/08.2 Ladezustände und Fehlerseiten implementieren\Unbekannte Reiseziele melden */
  /** @solution-start */
  status,
  error,
  refresh,
  /** @solution-end */
  /** @exercise-end */
} = await useFetch(() => `/api/destinations/${slug.value}`);

// lazy: Die Seite wartet nicht auf die ähnlichen Ziele, der Abschnitt erscheint später
const { data: similarDestinations } = useFetch(
  () => `/api/destinations/${slug.value}/similar`,
  { lazy: true, default: () => [] },
);
/** @solution-end */
/** @exercise-starter
// Vorläufig aus der JSON-Datei, geprüft mit dem Schema
const destinations = destinationSchema.array().parse(data);
const destination = computed(() => destinations.find((entry) => entry.slug === slug.value));
*/
/** @exercise-end */
/** @exercise-begin nuxt/11.3 CRUD-Funktionen für die Wishlist implementieren\Wishlist-Seite und Merken-Button verbinden */
/** @solution-start */
/** @exercise-begin nuxt/13.1 Wishlist nach Änderungen aktualisieren\Wishlist gemeinsam nutzen */
/** @solution-start */
const { data: wishlist, refresh: refreshWishlist } = await useWishlist();
/** @solution-end */
/** @exercise-starter
const { data: wishlist, refresh: refreshWishlist } = await useFetch('/api/wishlist', {
  default: () => [],
});
*/
/** @exercise-end */

/* State */

/** Speichern in die Wishlist läuft. */
const isAdding = ref(false);
/** Fehlermeldung beim Merken. */
const wishlistError = ref<string | null>(null);
/** @solution-end */
/** @exercise-end */
/** @exercise-begin nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen */
/** @solution-start */
/** Eigenes Ziel im Dialog „Reise planen“; `null` = Dialog geschlossen. */
const planningEntry = ref<Wishlist | null>(null);
/** @solution-end */
/** @exercise-end */

/* Computed Properties */
/** @exercise-begin nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen */
/** @solution-start */

/** Ziel der KI aus der eigenen Wishlist; bei mehreren gleichen das zuletzt gespeicherte. */
const ownDestination = computed(() => {
  if (catalogDestination.value) return null;
  return (
    wishlist.value.findLast(
      (entry) => entry.slug === slug.value && !entry.destinationId && entry.details,
    ) ?? null
  );
});

/** Angezeigtes Ziel: Der Katalog geht vor. */
const destination = computed(() => catalogDestination.value ?? ownDestination.value);

/** Zusatzinformationen; bei Zielen der KI können Angaben fehlen. */
const details = computed<WishlistDetails | undefined>(() => destination.value?.details);
/** @solution-end */
/** @exercise-starter
const details = computed(() => destination.value?.details);
*/
/** @exercise-end */
/** @exercise-begin nuxt/11.3 CRUD-Funktionen für die Wishlist implementieren\Wishlist-Seite und Merken-Button verbinden */
/** @solution-start */

/** Reiseziel ist schon gemerkt. */
const isInWishlist = computed(() =>
  /** @exercise-begin nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen */
  /** @solution-start */
  wishlist.value.some((entry) => entry.destinationId === catalogDestination.value?.id),
  /** @solution-end */
  /** @exercise-starter
  wishlist.value.some((entry) => entry.destinationId === destination.value?.id),
  */
  /** @exercise-end */
);
/** @solution-end */
/** @exercise-end */
/** @exercise-begin nuxt/08.2 Ladezustände und Fehlerseiten implementieren\Unbekannte Reiseziele melden */
/** @solution-start */

/** Unbekannter Slug: Das ist kein Fehler zum Wiederholen. */
/** @exercise-begin nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen */
/** @solution-start */
const isNotFound = computed(() => error.value?.statusCode === 404 && !ownDestination.value);
/** @solution-end */
/** @exercise-starter
const isNotFound = computed(() => error.value?.statusCode === 404);
*/
/** @exercise-end */
/** @solution-end */
/** @exercise-end */

/** Einträge der Faktenleiste unter der Beschreibung. */
const facts = computed(() =>
  destination.value
    ? [
        { label: 'Beste Saison', value: destination.value.season },
        {
          label: 'Dauer',
          value: formatDuration(destination.value.duration, destination.value.durationMax),
        },
        { label: 'Flugzeit', value: details.value?.flightTime },
        { label: 'Sprache', value: details.value?.language },
        /** @exercise-begin nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen */
        /** @solution-start */
        // Ziele der KI: unbekannte Angaben weglassen
      ].filter(({ value }) => value)
        /** @solution-end */
        /** @exercise-starter
      ]
        */
        /** @exercise-end */
    : [],
);
/** @exercise-begin nuxt/11.3 CRUD-Funktionen für die Wishlist implementieren\Wishlist-Seite und Merken-Button verbinden */
/** @solution-start */

/* Functions */

/** Merkt das Reiseziel und lädt die Wishlist neu. */
async function handleAddToWishlist() {
  /** @exercise-begin nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen */
  /** @solution-start */
  const destinationId = catalogDestination.value?.id;
  /** @solution-end */
  /** @exercise-starter
  const destinationId = destination.value?.id;
  */
  /** @exercise-end */
  if (!destinationId) return;
  /** @exercise-begin nuxt/16.2 Persönlichen Bereich des Travel Planners schützen\Nach der Anmeldung zurückkehren */
  /** @solution-start */
  // Gäste gehen zum Login und kommen danach hierher zurück
  if (!loggedIn.value) {
    await navigateTo({ path: '/login', query: { redirect: route.fullPath } });
    return;
  }
  /** @solution-end */
  /** @exercise-end */

  wishlistError.value = null;
  isAdding.value = true;
  try {
    await $fetch('/api/wishlist', { method: 'POST', body: { destinationId } });
    await refreshWishlist();
  } catch (error) {
    wishlistError.value = toServerErrorMessage(error);
  } finally {
    isAdding.value = false;
  }
}
/** @solution-end */
/** @exercise-end */
/** @exercise-begin nuxt/04.1 Reiseziel-Detailseiten für Suchmaschinen optimieren\Seitentitel vergeben */
/** @solution-start */

/* SEO */
/** @exercise-begin nuxt/04.2 Reiseziel-Detailseiten für Suchmaschinen optimieren\Beschreibung und Vorschaukarte ergänzen */
/** @solution-start */
useSeoMeta({
  title: () => {
    if (destination.value) return `${destination.value.title}, ${destination.value.country}`;
    /** @exercise-begin nuxt/08.2 Ladezustände und Fehlerseiten implementieren\Unbekannte Reiseziele melden */
    /** @solution-start */
    return isNotFound.value ? 'Reiseziel nicht gefunden' : undefined;
    /** @solution-end */
    /** @exercise-starter
    return undefined;
    */
    /** @exercise-end */
  },
  description: () => destination.value?.description,
  ogTitle: () => destination.value?.title,
  ogDescription: () => destination.value?.description,
  ogImage: () => destination.value?.imageUrl,
  ogType: 'website',
  twitterCard: 'summary_large_image',
});
/** @solution-end */
/** @exercise-starter
useHead({
  title: () =>
    destination.value && `${destination.value.title}, ${destination.value.country}`,
});
*/
/** @exercise-end */
/** @solution-end */
/** @exercise-end */
/** @exercise-begin nuxt/08.2 Ladezustände und Fehlerseiten implementieren\Unbekannte Reiseziele melden */
/** @solution-start */

// Beim Server-Rendern den echten Statuscode senden (Suchmaschinen, Tests)
if (import.meta.server && isNotFound.value) {
  setResponseStatus(useRequestEvent()!, 404);
}
/** @solution-end */
/** @exercise-end */
</script>

<template>
  <section class="page-container py-10">
    <NuxtLink
      to="/destinations"
      class="focus-ring mb-6 inline-block rounded text-[13px] font-medium text-teal-ink hover:underline"
    >
      ← Alle Reiseziele
    </NuxtLink>

    <!-- @exercise-begin nuxt/08.2 Ladezustände und Fehlerseiten implementieren\Unbekannte Reiseziele melden -->
    <!-- @solution-start -->
    <LoadingState
      v-if="status === 'pending' && !destination"
      message="Reiseziel wird geladen …"
    />

    <NotFoundState
      v-else-if="isNotFound"
      title="Reiseziel nicht gefunden"
      :description="`Zu „${slug}“ gibt es kein Reiseziel. Vielleicht hat sich die Adresse geändert.`"
    />

    <ErrorState
      v-else-if="status === 'error' && !destination"
      title="Reiseziel konnte nicht geladen werden"
      message="Bitte versuche es in einem Moment noch einmal."
      @retry="refresh()"
    />

    <!-- @solution-end -->
    <!-- @exercise-end -->
    <article v-if="destination && details">
      <div class="slot relative aspect-[21/9] overflow-hidden rounded-xl border border-line">
        <!-- @exercise-begin nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen -->
        <!-- @solution-start -->
        <img
          v-if="destination.imageUrl"
          :src="destination.imageUrl"
          :alt="`${destination.title}, ${destination.country}`"
          class="absolute inset-0 size-full object-cover"
        >
        <ImageSource
          :image-url="destination.imageUrl"
          class="absolute bottom-0 left-0 rounded-tr-md bg-ink/75 px-2 py-0.5 text-[10.5px] text-white"
        />
        <!-- @solution-end -->
        <!-- @exercise-starter
        <img
          :src="destination.imageUrl"
          :alt="`${destination.title}, ${destination.country}`"
          class="absolute inset-0 size-full object-cover"
        >
        -->
        <!-- @exercise-end -->
      </div>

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
          <!-- @exercise-begin nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen -->
          <!-- @solution-start -->
          <p
            v-if="ownDestination"
            class="mt-3 text-[13.5px] text-ink-mute"
          >
            <span aria-hidden="true">✦ </span>Angaben der KI, Schätzungen ohne Gewähr
          </p>
          <!-- @solution-end -->
          <!-- @exercise-end -->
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

          <!-- @exercise-begin nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen -->
          <!-- @solution-start -->
          <template v-if="details.monthlyRatings">
            <!-- @solution-end -->
            <!-- @exercise-end -->
            <h2 class="mt-10 font-display text-3xl">
              Beste Reisezeit
            </h2>
            <div class="mt-4">
              <!-- @exercise-begin nuxt/03.2 Rendering-Strategien für Reiseziele konfigurieren\Diagramm verzögert hydrieren -->
              <!-- @solution-start -->
              <LazyMonthlyRatingChart
                :ratings="details.monthlyRatings"
                hydrate-on-visible
              />
              <!-- @solution-end -->
              <!-- @exercise-starter
              <MonthlyRatingChart :ratings="details.monthlyRatings" />
              -->
              <!-- @exercise-end -->
            </div>
            <!-- @exercise-begin nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen -->
            <!-- @solution-start -->
          </template>
          <!-- @solution-end -->
          <!-- @exercise-end -->

          <!-- @exercise-begin nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen -->
          <!-- @solution-start -->
          <h2
            v-if="details.highlights.length > 0"
            class="mt-10 font-display text-3xl"
          >
            Höhepunkte
          </h2>
          <!-- @solution-end -->
          <!-- @exercise-starter
          <h2 class="mt-10 font-display text-3xl">
            Höhepunkte
          </h2>
          -->
          <!-- @exercise-end -->
          <ul class="mt-4 grid gap-4 sm:grid-cols-3">
            <li
              v-for="highlight in details.highlights"
              :key="highlight.title"
              class="overflow-hidden rounded-xl border border-line bg-white"
            >
              <div class="slot relative aspect-[4/3]">
                <!-- @exercise-begin nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen -->
                <!-- @solution-start -->
                <img
                  v-if="highlight.imageUrl"
                  :src="highlight.imageUrl"
                  :alt="highlight.title"
                  loading="lazy"
                  class="absolute inset-0 size-full object-cover"
                >
                <ImageSource
                  :image-url="highlight.imageUrl ?? ''"
                  class="absolute bottom-0 left-0 rounded-tr-md bg-ink/75 px-2 py-0.5 text-[10.5px] text-white"
                />
                <!-- @solution-end -->
                <!-- @exercise-starter
                <img
                  :src="highlight.imageUrl"
                  :alt="highlight.title"
                  loading="lazy"
                  class="absolute inset-0 size-full object-cover"
                >
                -->
                <!-- @exercise-end -->
              </div>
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
          <!-- @exercise-begin nuxt/07.2 Reiseziele über die REST-API laden\Detailseite laden -->
          <!-- @solution-start -->

          <template v-if="similarDestinations.length > 0">
            <h2 class="mt-10 font-display text-3xl">
              Ähnliche Ziele
            </h2>
            <div class="mt-4">
              <SimilarDestinations :destinations="similarDestinations" />
            </div>
          </template>
          <!-- @solution-end -->
          <!-- @exercise-end -->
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
              {{ details.priceDescription }}
            </p>

            <dl class="mt-5 space-y-2.5 border-t border-line/60 pt-5 text-[13.5px]">
              <div
                v-for="cost in details.costs"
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
            <!-- @exercise-begin nuxt/05.2 Reiseziele für einen Vergleich vormerken\Auswahl anzeigen -->
            <!-- @solution-start -->

            <div class="mt-6 flex flex-col gap-3">
              <!-- @exercise-begin nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen -->
              <!-- @solution-start -->
              <!-- Ziele der KI sind schon gemerkt -->
              <button
                v-if="ownDestination"
                type="button"
                :aria-label="`Reise planen: ${ownDestination.title}`"
                class="btn-primary w-full cursor-pointer py-3"
                @click="planningEntry = ownDestination"
              >
                Reise planen
              </button>
              <template v-else>
                <!-- @solution-end -->
                <!-- @exercise-end -->
                <CompareButton
                  :id="destination.id"
                  :title="destination.title"
                />
                <!-- @exercise-begin nuxt/11.3 CRUD-Funktionen für die Wishlist implementieren\Wishlist-Seite und Merken-Button verbinden -->
                <!-- @solution-start -->
                <AddToWishlistAction
                  :title="destination.title"
                  :added="isInWishlist"
                  :pending="isAdding"
                  @add="handleAddToWishlist"
                />
                <FormError :message="wishlistError" />
                <!-- @solution-end -->
                <!-- @exercise-end -->
                <!-- @exercise-begin nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen -->
                <!-- @solution-start -->
              </template>
              <!-- @solution-end -->
              <!-- @exercise-end -->
            </div>
            <!-- @solution-end -->
            <!-- @exercise-end -->
          </section>

          <!-- @exercise-begin nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen -->
          <!-- @solution-start -->
          <section
            v-if="details.coordinates"
            class="overflow-hidden rounded-xl border border-line bg-white"
          >
            <h2 class="sr-only">
              Lage
            </h2>
            <div class="slot aspect-[16/10] font-mono text-[12px] text-ink-soft">
              Karte – Lage {{ destination.title }}
            </div>
            <p class="px-4 py-3 font-mono text-[13px]">
              {{ formatCoordinates(details.coordinates) }}
            </p>
          </section>
          <!-- @solution-end -->
          <!-- @exercise-starter
          <section class="overflow-hidden rounded-xl border border-line bg-white">
            <h2 class="sr-only">
              Lage
            </h2>
            <div class="slot aspect-[16/10] font-mono text-[12px] text-ink-soft">
              Karte – Lage {{ destination.title }}
            </div>
            <p class="px-4 py-3 font-mono text-[13px]">
              {{ formatCoordinates(details.coordinates) }}
            </p>
          </section>
          -->
          <!-- @exercise-end -->
        </aside>
      </div>
    </article>
    <!-- @exercise-begin nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen -->
    <!-- @solution-start -->

    <PlanTripDialog
      :entry="planningEntry"
      @close="planningEntry = null"
    />
    <!-- @solution-end -->
    <!-- @exercise-end -->
  </section>
</template>
