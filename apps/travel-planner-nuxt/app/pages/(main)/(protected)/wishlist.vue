<script setup lang="ts">
/**
 * Wishlist `/wishlist` – persönliche Wishlist (nur mit Anmeldung).
 *
 * @remarks
 * Erste geschützte Seite, vorerst als Platzhalter; Einträge laden und
 * bearbeiten folgt mit der Wishlist (Phase 9). Den Zugriff prüft die globale
 * Middleware `auth.global.ts`, weil die Seite in der Route Group `(protected)`
 * liegt.
 */

/* Composables */
useHead({ title: 'Meine Wishlist' });
const { user } = useUserSession();
</script>

<template>
  <section class="page-container py-10">
    <!-- Vor dem Schutz: Platzhalter
    <h1>Wishlist</h1>
    -->
    <h1 class="font-display text-[44px] leading-none">
      Meine Wishlist
    </h1>
    <p class="mt-3 text-[15px] text-ink-soft">
      Hallo {{ user?.firstName }}, hier entsteht deine Wishlist.
    </p>
  </section>
</template>
