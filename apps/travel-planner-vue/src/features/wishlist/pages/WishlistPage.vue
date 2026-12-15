<script setup lang="ts">
/**
 * WishlistPage – persönliche Wishlist unter `/wishlist` (nur mit Anmeldung).
 *
 * @remarks
 * Platzhalter, damit die geschützte Route schon funktioniert. Laden, Anzeigen
 * und Bearbeiten der Einträge folgen in Phase 9.
 */

/* Imports */
import { storeToRefs } from 'pinia';

import EmptyState from '@/components/EmptyState.vue';
import { useAuthStore } from '@/features/auth/store/auth.store';

/* Composables */
const { currentUser } = storeToRefs(useAuthStore());
</script>

<template>
  <section class="page-container py-10">
    <header class="mb-8">
      <h1 class="font-display text-4xl">
        Meine Wishlist
      </h1>
      <p
        v-if="currentUser"
        class="mt-2 text-[15px] text-ink-soft"
      >
        Hallo {{ currentUser.firstName }}, hier sammelst du deine Reiseziele.
      </p>
    </header>

    <EmptyState
      title="Deine Wishlist ist noch leer"
      description="Merke dir Reiseziele aus dem Katalog, um sie hier zu sammeln."
    >
      <template #action>
        <RouterLink
          to="/destinations"
          class="btn-primary inline-block"
        >
          Ziele entdecken
        </RouterLink>
      </template>
    </EmptyState>
  </section>
</template>
