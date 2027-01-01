<script setup lang="ts">
/**
 * Fehlerseite – unbekannte Adressen (404) und unerwartete Fehler.
 *
 * @remarks
 * Nuxt zeigt `app/error.vue` statt der Seite, wenn keine Route passt oder ein
 * Fehler die ganze Seite betrifft. Sie liegt außerhalb von `app.vue`; mit
 * `<NuxtLayout>` bekommt sie trotzdem Header und Seitenrahmen des
 * Default-Layouts (Vue: Catch-all-Route mit `NotFoundPage`, Next.js:
 * `app/not-found.tsx` und `error.tsx`).
 *
 * Ein unbekanntes Reiseziel landet nicht hier: Die Detailseite zeigt
 * `NotFoundState` selbst, innerhalb des Layouts.
 *
 * „Erneut versuchen“ lädt die App neu; `clearError` würde nur den Fehler
 * zurücksetzen, ohne die Daten neu zu holen.
 *
 * @workshop nuxt
 * @exercise nuxt/08.3 Ladezustände und Fehlerseiten implementieren\Globale Fehlerseite erstellen
 */

/* Imports */
import type { NuxtError } from '#app';

/* Props */
const props = defineProps<{
  /** Der aufgetretene Fehler mit `statusCode`. */
  error: NuxtError;
}>();

/* Computed Properties */
const isNotFound = computed(() => props.error.statusCode === 404);

/* Composables */
useHead({
  title: () => (isNotFound.value ? 'Seite nicht gefunden' : 'Fehler'),
});
</script>

<template>
  <NuxtLayout>
    <section class="page-container py-10">
      <NotFoundState
        v-if="isNotFound"
        title="Seite nicht gefunden"
        description="Diese Adresse gibt es nicht. Vielleicht hat sich der Link geändert."
      />
      <ErrorState
        v-else
        title="Etwas ist schiefgelaufen"
        message="Bitte versuche es in einem Moment noch einmal."
        @retry="reloadNuxtApp()"
      />
    </section>
  </NuxtLayout>
</template>
