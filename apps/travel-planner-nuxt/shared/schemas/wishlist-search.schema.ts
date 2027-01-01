/**
 * Wishlist-Suche – Suchparameter von `GET /api/wishlist/search` prüfen.
 *
 * @remarks
 * Die Wishlist-Seite filtert auf dem Server (Kapitel 24 im Nuxt-Workshop), der
 * Katalog weiterhin im Browser. Beide nutzen dieselben Parameter in der Adresse
 * (`?search=see&season=Sommer&tags=Strand,Kultur&sort=price&dir=desc`) und
 * dasselbe Filtermodell {@link DestinationFilter}; das Destination-Filter-Schema
 * und die Funktionen des Katalogs bleiben unverändert.
 *
 * Anders als `parseFilterParams` im Browser ist das Schema streng: Unbekannte
 * Saisons oder Sortierungen und zu lange Suchtexte lehnt die Server-Route mit
 * `400` ab. Die Seite erzeugt die Parameter mit `toFilterParams`, gültige
 * Anfragen sind also die Regel.
 *
 * @workshop nuxt
 * @exercise nuxt/22.1 Filterung der Wishlist mit einem KI-Agenten auf den Server verlagern\Suche und Filter in die Datenbank verlagern
 */

/* Imports */
import { z } from 'zod';

import {
  DEFAULT_DESTINATION_FILTER,
  type DestinationFilter,
  sortDirectionSchema,
  sortFieldSchema,
} from './destination-filter.schema';
import { seasonSchema } from './destination.schema';

/* Constants */

/** Höchstlänge des Suchtexts. */
export const WISHLIST_SEARCH_MAX_LENGTH = 100;

/* Schemas */

/** Suchparameter der Adresse, umgewandelt in einen vollständigen Filter. */
export const wishlistSearchSchema = z
  .object({
    search: z.string().trim().max(WISHLIST_SEARCH_MAX_LENGTH).optional(),
    season: seasonSchema.optional(),
    /** Kommagetrennt, z. B. `Strand,Kultur`. */
    tags: z.string().optional(),
    sort: sortFieldSchema.optional(),
    dir: sortDirectionSchema.optional(),
  })
  .transform(
    ({ search, season, tags, sort, dir }): DestinationFilter => ({
      search: search ?? DEFAULT_DESTINATION_FILTER.search,
      season: season ?? DEFAULT_DESTINATION_FILTER.season,
      tags: [
        ...new Set(
          (tags ?? '')
            .split(',')
            .map((tag) => tag.trim())
            .filter(Boolean),
        ),
      ],
      sortField: sort ?? DEFAULT_DESTINATION_FILTER.sortField,
      sortDirection: dir ?? DEFAULT_DESTINATION_FILTER.sortDirection,
    }),
  );
