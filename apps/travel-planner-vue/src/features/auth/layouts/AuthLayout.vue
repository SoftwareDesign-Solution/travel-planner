<script setup lang="ts">
/**
 * AuthLayout – zweispaltige Layout-Route ohne Header für Login und Registrierung.
 *
 * @remarks
 * Links ein Foto aus dem Katalog mit Logo und Claim (ab `md` sichtbar), rechts
 * die aktuelle Seite über `<RouterView />` (React: `<Outlet />`). Foto, Farbe und
 * Claim kommen je Pfad aus `AUTH_SCREENS`.
 */

/* Imports */
import { computed } from 'vue';
import { useRoute } from 'vue-router';

import { AUTH_SCREENS, LOGIN_SCREEN } from './auth-screens';

/* Composables */
const route = useRoute();

/* Computed Properties */

/** Gestaltung der linken Spalte für den aktuellen Pfad; Rückfall ist der Login. */
const screen = computed(() => AUTH_SCREENS[route.path] ?? LOGIN_SCREEN);

/** Teal- oder Koralle-Variante der linken Spalte. */
const isTeal = computed(() => screen.value.tone === 'teal');
</script>

<template>
  <main class="grid min-h-screen bg-paper md:grid-cols-[0.9fr_1fr]">
    <div
      class="relative hidden flex-col justify-between overflow-hidden p-12 md:flex"
      :class="isTeal ? 'bg-teal-dark' : 'bg-coral-dark'"
    >
      <!-- Dekoratives Foto: Inhalt steht im Bildnachweis darunter -->
      <img
        :src="screen.hero.imageUrl"
        alt=""
        class="absolute inset-0 h-full w-full object-cover"
      >
      <div class="absolute inset-0 bg-linear-to-b from-ink/50 via-ink/10 to-ink/70" />

      <RouterLink
        to="/destinations"
        aria-label="Travel Planner – Startseite"
        class="focus-ring relative w-fit rounded font-display text-[28px] text-paper"
      >
        Travel<span
          class="italic"
          :class="isTeal ? 'text-coral-soft' : 'text-teal-soft'"
        >Planner</span>
      </RouterLink>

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
        <RouterView />
      </div>
    </div>
  </main>
</template>
