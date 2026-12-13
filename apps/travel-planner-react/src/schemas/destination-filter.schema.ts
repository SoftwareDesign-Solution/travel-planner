/**
 * Destination-Filter – Sortierfelder und Sortierrichtungen für Katalog und Wishlist.
 *
 * @remarks
 * Die Reisezeiten (`SEASONS`, `seasonSchema`) liegen im Destination-Schema.
 * Das vollständige Filtermodell (Suchtext, Saison, Tags, Sortierung) folgt in Phase 6.
 */

/* Imports */
import { z } from 'zod';

/* Constants */

/** Felder, nach denen Reiseziele sortiert werden können. */
export const SORT_FIELDS = ['title', 'price'] as const;

/** Mögliche Sortierrichtungen. */
export const SORT_DIRECTIONS = ['asc', 'desc'] as const;

/** Anzeigetexte für die Sortierfelder. */
export const SORT_FIELD_LABELS = {
  price: 'Preis',
  title: 'Name',
} as const satisfies Record<(typeof SORT_FIELDS)[number], string>;

/** Anzeigetexte für die Sortierrichtungen. */
export const SORT_DIRECTION_LABELS = {
  asc: 'Aufsteigend',
  desc: 'Absteigend',
} as const satisfies Record<(typeof SORT_DIRECTIONS)[number], string>;

/* Schemas */

/** Sortierfeld. */
export const sortFieldSchema = z.enum(SORT_FIELDS);

/** Sortierrichtung. */
export const sortDirectionSchema = z.enum(SORT_DIRECTIONS);

/* Types */

export type SortField = z.infer<typeof sortFieldSchema>;
export type SortDirection = z.infer<typeof sortDirectionSchema>;
