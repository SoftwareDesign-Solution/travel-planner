<script setup lang="ts">
/**
 * Auth-Layout – Seitenrahmen ohne Header für Login und Registrierung.
 *
 * @remarks
 * Seiten wählen es mit `definePageMeta({ layout: 'auth' })`; in Nuxt hat eine
 * Route Group wie `(auth)` kein eigenes Layout. Die zweispaltige Gestaltung mit
 * Foto folgt in Phase 8 (Vue: `AuthLayout`).
 */
</script>

<template>
  <main
    id="main-content"
    class="min-h-screen"
  >
    <slot />
  </main>
</template>
