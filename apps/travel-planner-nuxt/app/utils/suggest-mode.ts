/**
 * Beschriftungen der Datenquellen für die KI-Vorschläge.
 *
 * @remarks
 * Eigene Datei, weil Auswahl und Ergebnisansicht sie brauchen und eine `.vue`-Datei
 * mit `<script setup>` keine Werte exportieren kann.
 *
 * @workshop nuxt
 * @exercise nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen
 */

/* Imports */
import type { SuggestMode } from '#shared/schemas/suggestion.schema';

/* Constants */

/** Beschriftung je Datenquelle. */
export const MODE_LABELS: Record<SuggestMode, string> = {
  database: 'Datenbank',
  external: 'Extern',
  hybrid: 'Hybrid',
};

/** Erklärung je Datenquelle. */
export const MODE_DESCRIPTIONS: Record<SuggestMode, string> = {
  database: 'Nur Ziele aus dem Katalog. Funktioniert auch ohne KI.',
  external: 'Nur neue Ziele von der KI. Angaben sind Schätzungen.',
  hybrid: 'Katalog und neue Ziele, getrennt gruppiert.',
};
