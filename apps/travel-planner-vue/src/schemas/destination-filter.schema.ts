/**
 * Destination-Filter – Filtermodell für Katalog und Wishlist.
 *
 * @remarks
 * Suchtext, Saison, Tags, Sortierfeld und Sortierrichtung. Katalog und Wishlist
 * nutzen dasselbe Modell und dieselben Filterfunktionen. Die Reisezeiten
 * (`SEASONS`, `seasonSchema`) liegen im Destination-Schema.
 */

/* Imports */
import { z } from 'zod';

import { seasonSchema } from './destination.schema';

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

/** Vollständiger Filterzustand einer Liste. */
export const destinationFilterSchema = z.object({
  /** Suchtext für Titel, Land und Beschreibung; leer = keine Suche. */
  search: z.string(),
  /** Gewählte Reisezeit; `null` = alle Saisons. */
  season: seasonSchema.nullable(),
  /** Gewählte Tags; ein Reiseziel muss alle enthalten. Leer = kein Tag-Filter. */
  tags: z.array(z.string().trim().min(1)),
  sortField: sortFieldSchema,
  sortDirection: sortDirectionSchema,
});

/* Types */

export type SortField = z.infer<typeof sortFieldSchema>;
export type SortDirection = z.infer<typeof sortDirectionSchema>;
export type DestinationFilter = z.infer<typeof destinationFilterSchema>;

/* Constants (abhängig von den Typen) */

/** Ausgangszustand: keine Filter, sortiert nach Name aufsteigend. Auch für „Filter zurücksetzen“. */
export const DEFAULT_DESTINATION_FILTER: DestinationFilter = {
  search: '',
  season: null,
  tags: [],
  sortField: 'title',
  sortDirection: 'asc',
};
