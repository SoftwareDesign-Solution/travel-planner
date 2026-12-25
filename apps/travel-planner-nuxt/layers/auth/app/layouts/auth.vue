<script setup lang="ts">
/**
 * Auth-Layout – zweispaltiger Seitenrahmen ohne Header für Login und Registrierung.
 *
 * @remarks
 * Links ein Foto aus dem Katalog mit Logo und Claim (ab `md` sichtbar), rechts
 * die Seite über den Standard-Slot (Vue: `<RouterView />` im `AuthLayout`).
 * Foto, Farbe und Claim kommen je Pfad aus `AUTH_SCREENS` (`app/utils/`).
 *
 * Seiten wählen das Layout mit `definePageMeta({ layout: 'auth' })`; in Nuxt
 * hat eine Route Group wie `(auth)` kein eigenes Layout.
 *
 * Vor Phase 11b: `app/layouts/auth.vue`.
 */

/* Composables */
const route = useRoute();
// Marke und Farbvarianten aus der App-Config des Layers `ui` (Phase 11b)
const { brand, tones } = useAppConfig();

/* Computed Properties */

/** Gestaltung der linken Spalte für den aktuellen Pfad; Rückfall ist der Login. */
const screen = computed(() => AUTH_SCREENS[route.path] ?? LOGIN_SCREEN);

// Vorher: Klassen im Template je nach Variante
// /** Teal- oder Koralle-Variante der linken Spalte. */
// const isTeal = computed(() => screen.value.tone === 'teal');
/** Klassen der Teal- oder Koralle-Variante für die linke Spalte. */
const tone = computed(() => tones[screen.value.tone]);
</script>

<template>
  <main class="grid min-h-screen bg-paper md:grid-cols-[0.9fr_1fr]">
    <!-- Vor dem Foto: nur der Inhalt (Kommentar innerhalb von <main>, ein Layout braucht
    genau ein Wurzelelement – vue/no-multiple-template-root)
    <main
      id="main-content"
      class="min-h-screen"
    >
      <slot />
    </main>
    -->
    <!-- Vorher: Farbe direkt im Template (Phase 11b)
      :class="isTeal ? 'bg-teal-dark' : 'bg-coral-dark'"
    -->
    <div
      class="relative hidden flex-col justify-between overflow-hidden p-12 md:flex"
      :class="tone.panel"
    >
      <!-- Dekoratives Foto: Inhalt steht im Bildnachweis darunter -->
      <img
        :src="screen.hero.imageUrl"
        alt=""
        class="absolute inset-0 h-full w-full object-cover"
      >
      <div class="absolute inset-0 bg-linear-to-b from-ink/50 via-ink/10 to-ink/70" />

      <!-- Vorher: Markenname und Farbe fest eingetragen (Phase 11b)
      <NuxtLink
        to="/destinations"
        aria-label="Travel Planner – Startseite"
        class="focus-ring relative w-fit rounded font-display text-[28px] text-paper"
      >
        Travel<span
          class="italic"
          :class="isTeal ? 'text-coral-soft' : 'text-teal-soft'"
        >Planner</span>
      </NuxtLink>
      -->
      <NuxtLink
        to="/destinations"
        :aria-label="`${brand.name} – Startseite`"
        class="focus-ring relative w-fit rounded font-display text-[28px] text-paper"
      >
        {{ brand.lead }}<span
          class="italic"
          :class="tone.accent"
        >{{ brand.accent }}</span>
      </NuxtLink>

      <div class="relative max-w-[380px]">
        <p class="font-display text-[42px] leading-[1.1] text-paper">
          {{ screen.claim }}
        </p>
        <p
          v-if="screen.subline"
          class="mt-3 text-[14px] leading-relaxed text-white/85"
        >
          {{ screen.subline }}
        </p>
        <p class="mt-6 font-mono text-[11.5px] text-white/75">
          {{ screen.hero.title }}, {{ screen.hero.country }}
        </p>
      </div>
    </div>

    <div class="flex items-center justify-center p-8 md:p-12">
      <div class="flex w-full max-w-[460px] flex-col gap-6">
        <slot />
      </div>
    </div>
  </main>
</template>
