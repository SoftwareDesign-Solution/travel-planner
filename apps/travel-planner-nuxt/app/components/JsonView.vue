<script setup lang="ts">
/**
 * JsonView – formatiertes JSON mit Syntaxfarben, für dunklen Hintergrund.
 *
 * @remarks
 * Ein regulärer Ausdruck zerlegt den Text in Schlüssel, Texte, Zahlen und
 * `null`/`true`/`false`. Alles wird als normaler Text ausgegeben, kein `v-html`:
 * Inhalte aus der KI können so kein HTML einschleusen.
 *
 * @workshop nuxt
 * @exercise nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen
 */

/* Constants */

/** Findet Texte (mit Doppelpunkt dahinter: Schlüssel), Schlüsselwörter und Zahlen. */
const TOKEN_PATTERN = /("(?:\\.|[^"\\])*"(?:\s*:)?|\b(?:true|false|null)\b|-?\d+(?:\.\d+)?)/g;

/* Props */
const props = defineProps<{
  /** Bereits formatiertes JSON, z. B. aus `JSON.stringify(data, null, 2)`. */
  json: string;
}>();

/* Functions */

/** Farbe je Art des Teilstücks. */
function getTokenClass(token: string): string {
  if (token.startsWith('"')) return token.endsWith(':') ? 'text-teal-line' : 'text-coral-soft';
  return /^(true|false|null)$/.test(token) ? 'text-paper/55' : 'text-white';
}

/* Computed Properties */

/** `split` mit Klammern liefert abwechselnd Zwischentext und Treffer; nur Treffer sind farbig. */
const parts = computed(() =>
  props.json
    .split(TOKEN_PATTERN)
    .map((text, index) => ({ text, class: index % 2 === 0 ? undefined : getTokenClass(text) })),
);
</script>

<template>
  <!-- In einer Zeile: <pre> zeigt jeden Umbruch der Vorlage an -->
  <pre class="overflow-x-auto leading-relaxed text-paper/80"><span v-for="(part, index) in parts" :key="index" :class="part.class">{{ part.text }}</span></pre>
</template>
