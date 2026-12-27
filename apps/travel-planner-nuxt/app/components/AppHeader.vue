<script setup lang="ts">
/**
 * AppHeader – Kopfzeile mit Logo, Hauptnavigation und Konto-Bereich.
 *
 * @remarks
 * Gleich für Katalog und Wishlist; nur der rechte Bereich wechselt mit dem
 * Login-Status: Angemeldet erscheinen „Ziel hinzufügen“ und das Benutzermenü,
 * sonst Anmelden und Registrieren. Den Status liefert `useUserSession` von
 * nuxt-auth-utils – schon beim Server-Rendern, das HTML zeigt also gleich den
 * richtigen Zustand (Vue: Auth-Store, Next.js: `getCurrentUser` im Server-Header).
 * „Ziel hinzufügen“ öffnet das Modal für eigene Wishlist-Einträge. „KI-Vorschläge“ ist
 * immer da und führt ohne Anmeldung zum Login.
 *
 * Nuxt: `NuxtLink` statt `RouterLink` – Komponenten wie diese und `NuxtLink`
 * werden automatisch importiert. Mit `custom` liefert `NuxtLink` wie
 * `RouterLink` `href`, `navigate` und `isActive`, damit der aktive Eintrag
 * unterstrichen werden kann (React: `NavLink`, Next.js: `usePathname`).
 */

/* Composables */
const { loggedIn, user } = useUserSession();
// Markenname aus der App-Config des Layers `ui` (Phase 11b)
const { brand } = useAppConfig();

/* State */

/** Modal „Ziel hinzufügen“ geöffnet. */
const isAddDialogOpen = ref(false);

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
    <!-- Vor Phase 11a: ohne Umbruch, auf dem Handy waren die Buttons rechts nicht erreichbar
    <div class="page-container flex items-center justify-between py-5">
      <div class="flex items-baseline gap-6">
    -->
    <div class="page-container flex flex-wrap items-center justify-between gap-x-6 gap-y-4 py-5">
      <div class="flex flex-wrap items-baseline gap-x-6 gap-y-3">
        <!-- Vorher: Markenname fest eingetragen (Phase 11b)
        <NuxtLink
          to="/destinations"
          aria-label="Travel Planner – Startseite"
          class="focus-ring rounded"
        >
          <span class="font-display text-2xl">
            Travel<span class="italic text-coral">Planner</span>
          </span>
        </NuxtLink>
        -->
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
          <!-- custom: eigenes <a> mit Klassen je nach aktivem Zustand (wie NavLink in React) -->
          <NuxtLink
            v-slot="{ href, navigate, isActive }"
            to="/destinations"
            custom
          >
            <a
              :href="href"
              :class="navLinkClass(isActive)"
              :aria-current="isActive ? 'page' : undefined"
              @click="navigate"
            >Ziele entdecken</a>
          </NuxtLink>
          <NuxtLink
            v-slot="{ href, navigate, isActive }"
            to="/wishlist"
            custom
          >
            <a
              :href="href"
              :class="navLinkClass(isActive)"
              :aria-current="isActive ? 'page' : undefined"
              @click="navigate"
            >
              Meine Wishlist
              <!-- Hinweis nur ohne Anmeldung -->
              <span
                v-if="!loggedIn"
                class="ml-1.5 rounded bg-shell px-1.5 py-0.5 font-mono text-[10px] text-ink-mute"
              >
                Login nötig
              </span>
            </a>
          </NuxtLink>
          <!-- Ab Phase 11: geplante Reisen, wie die Wishlist nur mit Anmeldung -->
          <NuxtLink
            v-slot="{ href, navigate, isActive }"
            to="/trips"
            custom
          >
            <a
              :href="href"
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
        </nav>
      </div>

      <!-- flex-wrap: Ohne Anmeldung stehen hier drei Buttons, zu breit für kleine Handys -->
      <div class="flex flex-wrap items-center gap-2.5">
        <!-- Vor der Anmeldung: beide Zustände gleichzeitig sichtbar
        Eingeloggt:
        <button
          type="button"
          class="btn-primary"
        >
          + Ziel hinzufügen
        </button>
        <button
          type="button"
          aria-label="Konto"
          class="grid size-9 place-items-center rounded-full bg-teal-soft text-xs font-semibold text-teal-ink"
        >
          TP
        </button>

        Ausgeloggt:
        <NuxtLink
          to="/login"
          class="btn-ghost"
        >
          Anmelden
        </NuxtLink>
        <NuxtLink
          to="/register"
          class="btn-primary"
        >
          Registrieren
        </NuxtLink>
        -->

        <!-- Ab Phase 11a. key: Beim An- und Abmelden neu beginnen, sonst blieben die
             Vorschläge des vorigen Benutzers erhalten -->
        <SuggestionsButton :key="user?.id ?? 'guest'" />

        <template v-if="loggedIn && user">
          <!-- Vor dem Modal: Button ohne Funktion
          <button
            type="button"
            class="btn-primary"
          >
            + Ziel hinzufügen
          </button>
          -->
          <button
            type="button"
            class="btn-primary cursor-pointer"
            @click="isAddDialogOpen = true"
          >
            + Ziel hinzufügen
          </button>
          <UserMenu :user="user" />
          <AddWishlistEntryDialog
            :open="isAddDialogOpen"
            @success="navigateTo('/wishlist')"
            @close="isAddDialogOpen = false"
          />
        </template>
        <template v-else>
          <NuxtLink
            to="/login"
            class="btn-ghost"
          >
            Anmelden
          </NuxtLink>
          <NuxtLink
            to="/register"
            class="btn-primary"
          >
            Registrieren
          </NuxtLink>
        </template>
      </div>
    </div>
  </header>
</template>
