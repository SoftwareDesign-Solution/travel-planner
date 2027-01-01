<script setup lang="ts">
/**
 * AppHeader – Kopfzeile mit Logo, Hauptnavigation und Konto-Bereich.
 *
 * @remarks
 * Mit `custom` liefert `NuxtLink` `href`, `navigate` und `isActive`. So lässt sich der
 * Eintrag der aktuellen Seite unterstreichen.
 */

/* Composables */
const { brand } = useAppConfig();
/** @exercise-begin nuxt/15.1 Benutzerbezogene Navigation und Abmeldung erstellen\Navigation anpassen */
/** @solution-start */
const { loggedIn, user } = useUserSession();
/** @solution-end */
/** @exercise-end */
/** @exercise-begin nuxt/05.2 Reiseziele für einen Vergleich vormerken\Auswahl anzeigen */
/** @solution-start */
const { ids: comparisonIds } = useComparison();
/** @solution-end */
/** @exercise-end */
/** @exercise-begin nuxt/12.2 Formular für eigene Ziele mit Validierung erstellen\Eigenes Ziel anlegen */
/** @solution-start */

/* State */

/** Modal „Ziel hinzufügen“ geöffnet. */
const isAddDialogOpen = ref(false);
/** @solution-end */
/** @exercise-end */

/* Functions */

/** Klassen eines Navigationslinks, abhängig davon, ob er zur aktuellen Seite führt. */
function navLinkClass(isActive: boolean): string {
  return isActive
    ? 'focus-ring rounded-t border-b-2 border-coral pb-1 text-ink'
    : 'focus-ring rounded border-b-2 border-transparent pb-1 hover:text-ink';
}
</script>

<template>
  <header class="border-b border-line bg-white">
    <div class="page-container flex flex-wrap items-center justify-between gap-x-6 gap-y-4 py-5">
      <div class="flex flex-wrap items-baseline gap-x-6 gap-y-3">
        <NuxtLink
          to="/destinations"
          :aria-label="`${brand.name} – Startseite`"
          class="focus-ring rounded"
        >
          <span class="font-display text-2xl">
            {{ brand.lead }}<span class="italic text-coral">{{ brand.accent }}</span>
          </span>
        </NuxtLink>

        <nav
          aria-label="Hauptnavigation"
          class="flex gap-5 text-sm font-medium text-ink-soft"
        >
          <NuxtLink
            v-slot="{ href, navigate, isActive }"
            to="/destinations"
            custom
          >
            <a
              :href="href ?? undefined"
              :class="navLinkClass(isActive)"
              :aria-current="isActive ? 'page' : undefined"
              @click="navigate"
            >Ziele entdecken</a>
          </NuxtLink>
          <!-- @exercise-begin nuxt/11.3 CRUD-Funktionen für die Wishlist implementieren\Wishlist-Seite und Merken-Button verbinden -->
          <!-- @solution-start -->
          <NuxtLink
            v-slot="{ href, navigate, isActive }"
            to="/wishlist"
            custom
          >
            <a
              :href="href ?? undefined"
              :class="navLinkClass(isActive)"
              :aria-current="isActive ? 'page' : undefined"
              @click="navigate"
            >
              Meine Wishlist
              <!-- @exercise-begin nuxt/15.1 Benutzerbezogene Navigation und Abmeldung erstellen\Navigation anpassen -->
              <!-- @solution-start -->
              <span
                v-if="!loggedIn"
                class="ml-1.5 rounded bg-shell px-1.5 py-0.5 font-mono text-[10px] text-ink-mute"
              >
                Login nötig
              </span>
              <!-- @solution-end -->
              <!-- @exercise-end -->
            </a>
          </NuxtLink>
          <!-- @solution-end -->
          <!-- @exercise-starter
          <button
            type="button"
            class="cursor-pointer"
            :class="navLinkClass(false)"
          >
            Meine Wishlist
          </button>
          -->
          <!-- @exercise-end -->
          <!-- @exercise-begin nuxt/17.3 Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen\Reisen planen und anzeigen -->
          <!-- @solution-start -->
          <NuxtLink
            v-slot="{ href, navigate, isActive }"
            to="/trips"
            custom
          >
            <a
              :href="href ?? undefined"
              :class="navLinkClass(isActive)"
              :aria-current="isActive ? 'page' : undefined"
              @click="navigate"
            >
              Meine Reisen
              <span
                v-if="!loggedIn"
                class="ml-1.5 rounded bg-shell px-1.5 py-0.5 font-mono text-[10px] text-ink-mute"
              >
                Login nötig
              </span>
            </a>
          </NuxtLink>
          <!-- @solution-end -->
          <!-- @exercise-starter
          <button
            type="button"
            class="cursor-pointer"
            :class="navLinkClass(false)"
          >
            Meine Reisen
          </button>
          -->
          <!-- @exercise-end -->
        </nav>
      </div>

      <!-- flex-wrap: Ohne Anmeldung stehen hier mehrere Buttons, zu breit für kleine Handys -->
      <div class="flex flex-wrap items-center gap-2.5">
        <!-- @exercise-begin nuxt/05.2 Reiseziele für einen Vergleich vormerken\Auswahl anzeigen -->
        <!-- @solution-start -->
        <p
          v-if="comparisonIds.length > 0"
          class="rounded-full bg-teal-soft px-3 py-1 text-[13px] font-medium text-teal-ink"
        >
          Vergleich: {{ comparisonIds.length }}
        </p>
        <!-- @solution-end -->
        <!-- @exercise-end -->
        <!-- @exercise-begin nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen -->
        <!-- @solution-start -->
        <!-- key: Beim An- und Abmelden neu beginnen, sonst blieben die Vorschläge
             des vorigen Benutzers erhalten -->
        <SuggestionsButton :key="user?.id ?? 'guest'" />
        <!-- @solution-end -->
        <!-- @exercise-starter
        <button
          type="button"
          class="btn-ghost cursor-pointer"
        >
          <span aria-hidden="true">✦ </span>KI-Vorschläge
        </button>
        -->
        <!-- @exercise-end -->
        <!-- @exercise-begin nuxt/15.1 Benutzerbezogene Navigation und Abmeldung erstellen\Navigation anpassen -->
        <!-- @solution-start -->
        <template v-if="loggedIn && user">
          <!-- @solution-end -->
          <!-- @exercise-end -->
          <!-- @exercise-begin nuxt/12.2 Formular für eigene Ziele mit Validierung erstellen\Eigenes Ziel anlegen -->
          <!-- @solution-start -->
          <button
            type="button"
            class="btn-primary cursor-pointer"
            @click="isAddDialogOpen = true"
          >
            + Ziel hinzufügen
          </button>
          <AddWishlistEntryDialog
            :open="isAddDialogOpen"
            @success="navigateTo('/wishlist')"
            @close="isAddDialogOpen = false"
          />
          <!-- @solution-end -->
          <!-- @exercise-starter
          <button
            type="button"
            class="btn-primary cursor-pointer"
          >
            + Ziel hinzufügen
          </button>
          -->
          <!-- @exercise-end -->
          <!-- @exercise-begin nuxt/15.1 Benutzerbezogene Navigation und Abmeldung erstellen\Navigation anpassen -->
          <!-- @solution-start -->
          <UserMenu :user="user" />
        </template>
        <template v-else>
          <!-- @solution-end -->
          <!-- @exercise-end -->
          <!-- @exercise-begin nuxt/14.3 Registrierung und Anmeldung implementieren\Mit E-Mail und Passwort anmelden -->
          <!-- @solution-start -->
          <NuxtLink
            to="/login"
            class="btn-ghost"
          >
            Anmelden
          </NuxtLink>
          <!-- @solution-end -->
          <!-- @exercise-starter
          <button
            type="button"
            class="btn-ghost cursor-pointer"
          >
            Anmelden
          </button>
          -->
          <!-- @exercise-end -->
          <!-- @exercise-begin nuxt/14.2 Registrierung und Anmeldung implementieren\Konto registrieren -->
          <!-- @solution-start -->
          <NuxtLink
            to="/register"
            class="btn-primary"
          >
            Registrieren
          </NuxtLink>
          <!-- @solution-end -->
          <!-- @exercise-starter
          <button
            type="button"
            class="btn-primary cursor-pointer"
          >
            Registrieren
          </button>
          -->
          <!-- @exercise-end -->
          <!-- @exercise-begin nuxt/15.1 Benutzerbezogene Navigation und Abmeldung erstellen\Navigation anpassen -->
          <!-- @solution-start -->
        </template>
        <!-- @solution-end -->
        <!-- @exercise-end -->
      </div>
    </div>
  </header>
</template>
