<script setup lang="ts">
/**
 * Detailseite `/destinations/:slug` – ein Reiseziel mit allen Details.
 *
 * @remarks
 * Nuxt erzeugt die Route aus dem Dateinamen `[slug].vue`; den Slug liest
 * `useRoute().params` (Vue: Route `/destinations/:slug` im Router).
 *
 * Zwei Anfragen an die eigenen Server-Routen:
 * - `useFetch` mit einer Funktion als Adresse lädt das Reiseziel. Ändert sich
 *   der Slug (z. B. über „Ähnliche Ziele“), lädt Nuxt automatisch neu.
 * - Die ähnlichen Ziele kommen mit `lazy: true`: Die Seite wartet nicht darauf,
 *   der Abschnitt erscheint, sobald die Daten da sind (Next.js: eigenes
 *   `<Suspense>`).
 *
 * Unbekannter Slug: Die Server-Route antwortet mit 404, die Seite zeigt
 * `NotFoundState` und setzt beim Server-Rendern auch den Statuscode 404
 * (sonst wäre es ein „Soft 404“ mit Status 200).
 *
 * Titel und Beschreibung für Browser-Tab und Suchmaschinen setzt `useSeoMeta`
 * (Next.js: `generateMetadata`). Aufbau und Template wie in der Vue-App.
 *
 * „Zur Wishlist“ wie im Katalog: angemeldet `POST /api/wishlist` und danach
 * die gemeinsame Wishlist neu laden (`useWishlist`), Gäste zum Login.
 *
 * Ab Phase 11a zeigt die Seite auch Ziele aus den KI-Vorschlägen. Sie stehen nicht im
 * Katalog, sondern in der Wishlist, und die ist mit `useWishlist` schon geladen: Kennt der
 * Katalog den Slug nicht, sucht die Seite dort (Next.js: eigene Abfrage im Service). Bei
 * diesen Zielen können Angaben fehlen, der Abschnitt entfällt dann; statt „Zur Wishlist“
 * gibt es „Reise planen“.
 */

/* Imports */
import type { WishlistDetails } from '#shared/schemas/destination-details.schema';
import type { Wishlist } from '#shared/schemas/wishlist.schema';

/* Composables */
const route = useRoute();
const slug = computed(() => String(route.params.slug));

const {
  // Vor Phase 11a: data: destination,
  data: catalogDestination,
  status,
  error,
  refresh,
} = await useFetch(() => `/api/destinations/${slug.value}`);

const { loggedIn } = useUserSession();
const { data: wishlist, refresh: refreshWishlist } = await useWishlist();

const { data: similarDestinations } = useFetch(
  () => `/api/destinations/${slug.value}/similar`,
  { lazy: true, default: () => [] },
);

/* State */

/** Speichern in die Wishlist läuft. */
const isAdding = ref(false);
/** Fehlermeldung beim Merken. */
const wishlistError = ref<string | null>(null);
/** Eigenes Ziel im Dialog „Reise planen“; `null` = Dialog geschlossen. */
const planningEntry = ref<Wishlist | null>(null);

/* Computed Properties */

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

/** Reiseziel ist schon gemerkt; ohne Anmeldung nie. */
const isInWishlist = computed(
  () =>
    loggedIn.value &&
    wishlist.value.some((entry) => entry.destinationId === catalogDestination.value?.id),
);

/** Unbekannter Slug: Die Server-Route meldet 404, das ist kein Fehler zum Wiederholen. */
// Vor Phase 11a: const isNotFound = computed(() => error.value?.statusCode === 404);
const isNotFound = computed(() => error.value?.statusCode === 404 && !ownDestination.value);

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
        // Ziele der KI: unbekannte Angaben weglassen
      ].filter(({ value }) => value)
    : [],
);

/* Functions */

/** Merkt das Reiseziel; Gäste gehen zum Login und kommen danach hierher zurück. */
async function handleAddToWishlist() {
  if (!catalogDestination.value) return;
  if (!loggedIn.value) {
    await navigateTo({ path: '/login', query: { redirect: route.fullPath } });
    return;
  }

  wishlistError.value = null;
  isAdding.value = true;
  try {
    await $fetch('/api/wishlist', {
      method: 'POST',
      body: { destinationId: catalogDestination.value.id },
    });
    await refreshWishlist();
  } catch (error) {
    wishlistError.value = toServerErrorMessage(error);
  } finally {
    isAdding.value = false;
  }
}

/* SEO */
useSeoMeta({
  title: () => {
    if (destination.value) return `${destination.value.title}, ${destination.value.country}`;
    return isNotFound.value ? 'Reiseziel nicht gefunden' : undefined;
  },
  description: () => destination.value?.description,
});

// Beim Server-Rendern den echten Statuscode senden (Suchmaschinen, Tests)
if (import.meta.server && isNotFound.value) {
  setResponseStatus(useRequestEvent()!, 404);
}
</script>

<template>
  <section class="page-container py-10">
    <!-- Vor der Detailseite: Platzhalter
    <h1>Destination</h1>
    -->
    <NuxtLink
      to="/destinations"
      class="focus-ring mb-6 inline-block rounded text-[13px] font-medium text-teal-ink hover:underline"
    >
      ← Alle Reiseziele
    </NuxtLink>

    <LoadingState
      v-if="status === 'pending'"
      message="Reiseziel wird geladen …"
    />

    <NotFoundState
      v-else-if="isNotFound"
      title="Reiseziel nicht gefunden"
      :description="`Zu „${route.params.slug}“ gibt es kein Reiseziel. Vielleicht hat sich die Adresse geändert.`"
    />

    <ErrorState
      v-else-if="!destination || !details"
      title="Reiseziel konnte nicht geladen werden"
      message="Bitte versuche es in einem Moment noch einmal."
      @retry="refresh()"
    />

    <article v-else>
      <!-- Vor Phase 11a: nur das Bild, im Katalog gibt es immer eins
      <img
        :src="destination.imageUrl"
        :alt="`${destination.title}, ${destination.country}`"
        class="slot aspect-[21/9] w-full rounded-xl border border-line object-cover"
      >
      -->
      <div class="slot relative aspect-[21/9] overflow-hidden rounded-xl border border-line">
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
          <p
            v-if="ownDestination"
            class="mt-3 text-[13.5px] text-ink-mute"
          >
            <span aria-hidden="true">✦ </span>Angaben der KI, Schätzungen ohne Gewähr
          </p>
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

          <!-- Vor Phase 11a: ohne v-if, im Katalog sind alle Angaben vorhanden -->
          <template v-if="details.monthlyRatings">
            <h2 class="mt-10 font-display text-3xl">
              Beste Reisezeit
            </h2>
            <div class="mt-4">
              <MonthlyRatingChart :ratings="details.monthlyRatings" />
            </div>
          </template>

          <h2
            v-if="details.highlights.length > 0"
            class="mt-10 font-display text-3xl"
          >
            Höhepunkte
          </h2>
          <ul class="mt-4 grid gap-4 sm:grid-cols-3">
            <li
              v-for="highlight in details.highlights"
              :key="highlight.title"
              class="overflow-hidden rounded-xl border border-line bg-white"
            >
              <div class="slot relative aspect-[4/3]">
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

            <!-- Platzhalter bis Phase 9
            <div class="mt-6">
              <button
                type="button"
                class="btn-primary w-full"
                disabled
              >
                + Zur Wishlist
              </button>
            </div>
            -->
            <div class="mt-6">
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
              <AddToWishlistAction
                v-else
                :title="destination.title"
                :added="isInWishlist"
                :pending="isAdding"
                @add="handleAddToWishlist"
              />
              <FormError
                class="mt-3"
                :message="wishlistError"
              />
            </div>
          </section>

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
        </aside>
      </div>
    </article>

    <PlanTripDialog
      :entry="planningEntry"
      @close="planningEntry = null"
    />
  </section>
</template>
