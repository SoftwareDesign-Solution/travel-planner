<script setup lang="ts">
/**
 * Startseite `/` – leitet auf den Katalog `/destinations` weiter.
 *
 * @remarks
 * `redirect` in `definePageMeta` leitet weiter, bevor die Seite rendert – beim
 * Server-Rendern mit einer echten HTTP-Weiterleitung (Vue: `redirect` im
 * Router, Next.js: `redirect()` in `(main)/page.tsx`).
 */

definePageMeta({
  redirect: '/destinations',
});
</script>

<template>
  <div />
</template>
