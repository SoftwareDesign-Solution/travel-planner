<script setup lang="ts">
/**
 * Startseite `/` – leitet auf den Katalog `/destinations` weiter.
 *
 * @remarks
 * `redirect` in `definePageMeta` leitet weiter, bevor die Seite rendert – beim
 * Server-Rendern mit einer echten HTTP-Weiterleitung.
 *
 * @workshop nuxt
 * @exercise nuxt/01.2 Grundgerüst des Travel Planners erstellen\Startseite und Katalogseite anlegen
 */

definePageMeta({
  redirect: '/destinations',
});
</script>

<template>
  <div />
</template>
