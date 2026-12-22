<script setup lang="ts">
/**
 * AppHeader – Kopfzeile mit Logo, Hauptnavigation und Konto-Bereich.
 *
 * @remarks
 * Gleich für Katalog und Wishlist; nur der rechte Bereich wechselt mit dem
 * Login-Status: Angemeldet erscheinen „Ziel hinzufügen“ und das Benutzermenü,
 * sonst Anmelden und Registrieren. Bis zur Anmeldung (Phase 8) stehen beide
 * Zustände nebeneinander.
 *
 * Nuxt: `NuxtLink` statt `RouterLink` – Komponenten wie diese und `NuxtLink`
 * werden automatisch importiert. Mit `custom` liefert `NuxtLink` wie
 * `RouterLink` `href`, `navigate` und `isActive`, damit der aktive Eintrag
 * unterstrichen werden kann (React: `NavLink`, Next.js: `usePathname`).
 */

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
    <div class="page-container flex items-center justify-between py-5">
      <div class="flex items-baseline gap-6">
        <NuxtLink
          to="/destinations"
          aria-label="Travel Planner – Startseite"
          class="focus-ring rounded"
        >
          <span class="font-display text-2xl">
            Travel<span class="italic text-coral">Planner</span>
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
              <!-- Hinweis nur ohne Anmeldung (ab Phase 8 abhängig von der Sitzung) -->
              <span class="ml-1.5 rounded bg-shell px-1.5 py-0.5 font-mono text-[10px] text-ink-mute">
                Login nötig
              </span>
            </a>
          </NuxtLink>
        </nav>
      </div>

      <div class="flex items-center gap-2.5">
        <!-- Eingeloggt -->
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

        <!-- Ausgeloggt -->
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
      </div>
    </div>
  </header>
</template>
