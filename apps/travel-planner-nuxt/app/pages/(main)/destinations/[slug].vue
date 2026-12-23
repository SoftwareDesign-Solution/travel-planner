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
 */

/* Composables */
const route = useRoute();
const slug = computed(() => String(route.params.slug));

const {
  data: destination,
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
/** Bestätigung nach dem Merken. */
const wishlistMessage = ref<string | null>(null);

/* Computed Properties */

/** Reiseziel ist schon gemerkt; ohne Anmeldung nie. */
const isInWishlist = computed(
  () =>
    loggedIn.value &&
    wishlist.value.some((entry) => entry.destinationId === destination.value?.id),
);

/** Unbekannter Slug: Die Server-Route meldet 404, das ist kein Fehler zum Wiederholen. */
const isNotFound = computed(() => error.value?.statusCode === 404);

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

/* Functions */

/** Merkt das Reiseziel; Gäste gehen zum Login und kommen danach hierher zurück. */
async function handleAddToWishlist() {
  if (!destination.value) return;
  if (!loggedIn.value) {
    await navigateTo({ path: '/login', query: { redirect: route.fullPath } });
    return;
  }

  wishlistError.value = null;
  isAdding.value = true;
  try {
    await $fetch('/api/wishlist', {
      method: 'POST',
      body: { destinationId: destination.value.id },
    });
    await refreshWishlist();
    wishlistMessage.value = formatWishlistMessage(destination.value.title);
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
      v-else-if="error || !destination"
      title="Reiseziel konnte nicht geladen werden"
      message="Bitte versuche es in einem Moment noch einmal."
      @retry="refresh()"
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
              <AddToWishlistAction
                :title="destination.title"
                :added="isInWishlist"
                :pending="isAdding"
                @add="handleAddToWishlist"
              />
              <FormError
                class="mt-3"
                :message="wishlistError"
              />
              <p
                v-if="wishlistMessage"
                role="status"
                class="mt-3 text-[13.5px] font-medium text-teal-ink"
              >
                {{ wishlistMessage }}
              </p>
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
