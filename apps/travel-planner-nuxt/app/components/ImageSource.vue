<script setup lang="ts">
/**
 * ImageSource – Bildnachweis „Bild: Wikimedia Commons“.
 *
 * @remarks
 * Der Link führt zur Seite des Bildes mit Urheber und Lizenz. Bei Bildern aus anderen
 * Quellen zeigt die Komponente nichts an. Farbe und Größe bestimmt die Umgebung über
 * `class`.
 *
 * @workshop nuxt
 * @exercise nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen
 */

/* Props */
const props = defineProps<{
  /** Bild-URL, auch leer. */
  imageUrl: string;
}>();

/* Computed Properties */
const pageUrl = computed(() => getCommonsPageUrl(props.imageUrl));
</script>

<template>
  <p v-if="pageUrl">
    Bild:
    <a
      :href="pageUrl"
      target="_blank"
      rel="noopener noreferrer"
      title="Urheber und Lizenz ansehen"
      class="focus-ring rounded underline underline-offset-2"
    >Wikimedia Commons</a>
  </p>
</template>
