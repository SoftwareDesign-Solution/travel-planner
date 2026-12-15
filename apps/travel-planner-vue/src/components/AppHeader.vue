<script setup lang="ts">
/**
 * AppHeader – Kopfzeile mit Logo, Hauptnavigation und Konto-Bereich.
 *
 * @remarks
 * Gleich für Katalog und Wishlist; nur der rechte Bereich wechselt mit dem
 * Login-Status: Angemeldet erscheinen „Ziel hinzufügen“ und das Benutzermenü,
 * sonst Anmelden und Registrieren. Den Status liest der Header aus dem Auth-Slice.
 * „Ziel hinzufügen“ öffnet das Modal für eigene Wishlist-Einträge.
 */
</script>

<template>
  <header className="border-b border-line bg-white">
    <div className="page-container flex items-center justify-between py-5">
      <div className="flex items-baseline gap-6">
        <a
          href="/destinations"
          aria-label="Travel Planner – Startseite"
        >
          <span className="font-display text-2xl">
            Travel<span className="italic text-coral">Planner</span>
          </span>
        </a>

        <nav
          aria-label="Hauptnavigation"
          className="flex gap-5 text-sm font-medium text-ink-soft"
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
            <span className="rounded bg-shell px-1.5 py-0.5 font-mono text-[10px] text-ink-mute">
              Login nötig
            </span>
          </a>
        </nav>
      </div>

      <div className="flex items-center gap-2.5">
        <!-- Eingeloggt – Bedingung folgt in Phase 8 -->
        <button
          type="button"
          className="btn-primary"
        >
          + Ziel hinzufügen
        </button>
        <button
          type="button"
          aria-label="Konto"
          className="grid size-9 place-items-center rounded-full bg-teal-soft text-xs font-semibold text-teal-ink"
        >
          TP
        </button>

        <!-- Ausgeloggt – Bedingung folgt in Phase 8 -->
        <button
          type="button"
          className="btn-ghost"
        >
          Anmelden
        </button>
        <button
          type="button"
          className="btn-primary"
        >
          Registrieren
        </button>
      </div>
    </div>
  </header>
</template>