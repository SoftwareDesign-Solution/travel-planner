<script setup lang="ts">
/**
 * AppHeader – Kopfzeile mit Logo, Hauptnavigation und Konto-Bereich.
 *
 * @remarks
 * Gleich für Katalog und Wishlist; nur der rechte Bereich wechselt mit dem
 * Login-Status: Angemeldet erscheinen „Ziel hinzufügen“ und das Benutzermenü,
 * sonst Anmelden und Registrieren. Den Status liest der Header aus dem Auth-Slice.
 * „Ziel hinzufügen“ öffnet das Modal für eigene Wishlist-Einträge. Logo und
 * Hauptnavigation sind `RouterLink`s; der aktive Eintrag ist unterstrichen
 * (React: `NavLink`).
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
        <!-- Vor dem Routing: normale Links (laden die ganze Seite neu)
        <a
          href="/destinations"
          aria-label="Travel Planner – Startseite"
        >
          <span class="font-display text-2xl">
            Travel<span class="italic text-coral">Planner</span>
          </span>
        </a>

        <nav
          aria-label="Hauptnavigation"
          class="flex gap-5 text-sm font-medium text-ink-soft"
        >
          <a
            href="/destinations"
            class="focus-ring rounded"
          >
            Ziele entdecken
          </a>
          <a
            href="/wishlist"
            class="focus-ring rounded"
          >
            Meine Wishlist
            <span class="rounded bg-shell px-1.5 py-0.5 font-mono text-[10px] text-ink-mute">
              Login nötig
            </span>
          </a>
        </nav>
        -->
        <RouterLink
          to="/destinations"
          aria-label="Travel Planner – Startseite"
          class="focus-ring rounded"
        >
          <span class="font-display text-2xl">
            Travel<span class="italic text-coral">Planner</span>
          </span>
        </RouterLink>

        <nav
          aria-label="Hauptnavigation"
          class="flex gap-5 text-sm font-medium text-ink-soft"
        >
          <!-- custom: eigenes <a> mit Klassen je nach aktivem Zustand (wie NavLink in React) -->
          <RouterLink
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
          </RouterLink>
          <RouterLink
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
              <span class="ml-1.5 rounded bg-shell px-1.5 py-0.5 font-mono text-[10px] text-ink-mute">
                Login nötig
              </span>
            </a>
          </RouterLink>
        </nav>
      </div>

      <div class="flex items-center gap-2.5">
        <!-- Eingeloggt – Bedingung folgt in Phase 8 -->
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

        <!-- Ausgeloggt – Bedingung folgt in Phase 8 -->
        <!-- Vor den Auth-Seiten: Buttons ohne Ziel
        <button
          type="button"
          class="btn-ghost"
        >
          Anmelden
        </button>
        <button
          type="button"
          class="btn-primary"
        >
          Registrieren
        </button>
        -->
        <RouterLink
          to="/login"
          class="btn-ghost"
        >
          Anmelden
        </RouterLink>
        <RouterLink
          to="/register"
          class="btn-primary"
        >
          Registrieren
        </RouterLink>
      </div>
    </div>
  </header>
</template>