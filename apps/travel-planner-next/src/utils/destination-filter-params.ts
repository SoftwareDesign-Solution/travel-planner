/**
 * Filter in der Adresse – Umwandlung zwischen `DestinationFilter` und Suchparametern.
 *
 * @remarks
 * Next.js hält den Filter des Katalogs in der Adresse
 * (`/destinations?search=see&season=Sommer&tags=Strand,Kultur&sort=price&dir=desc`):
 * Er überlebt Neuladen, lässt sich als Link teilen und der Zurück-Button
 * funktioniert. Werte, die dem Ausgangszustand entsprechen, fehlen in der
 * Adresse; unbekannte oder ungültige Werte werden ignoriert.
 */

/* Imports */
import {
  DEFAULT_DESTINATION_FILTER,
  type DestinationFilter,
  sortDirectionSchema,
  sortFieldSchema,
} from '@/schemas/destination-filter.schema';
import { seasonSchema } from '@/schemas/destination.schema';

/* Interfaces / Types */

/** Suchparameter, wie Next.js sie einer Seite übergibt (`searchParams`). */
export type SearchParamsRecord = Record<string, string | string[] | undefined>;

/* Functions */

/** Erster Wert eines Parameters (bei `?a=1&a=2` der erste). */
function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

/**
 * Liest den Filter aus den Suchparametern.
 *
 * @param params - Suchparameter der Seite
 * @returns Vollständiger Filter; fehlende oder ungültige Werte aus dem Ausgangszustand
 */
export function parseFilterParams(params: SearchParamsRecord): DestinationFilter {
  const season = seasonSchema.safeParse(first(params.season));
  const sortField = sortFieldSchema.safeParse(first(params.sort));
  const sortDirection = sortDirectionSchema.safeParse(first(params.dir));
  const tags = (first(params.tags) ?? '')
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean);

  return {
    search: first(params.search) ?? DEFAULT_DESTINATION_FILTER.search,
    season: season.success ? season.data : DEFAULT_DESTINATION_FILTER.season,
    tags: [...new Set(tags)],
    sortField: sortField.success ? sortField.data : DEFAULT_DESTINATION_FILTER.sortField,
    sortDirection: sortDirection.success
      ? sortDirection.data
      : DEFAULT_DESTINATION_FILTER.sortDirection,
  };
}

/**
 * Schreibt den Filter als Suchparameter; Werte des Ausgangszustands fehlen.
 *
 * @param filter - Filterzustand
 * @returns Suchparameter, z. B. für `router.replace(\`?${params}\`)`
 */
export function toFilterParams(filter: DestinationFilter): URLSearchParams {
  const params = new URLSearchParams();
  const search = filter.search.trim();

  if (search) params.set('search', search);
  if (filter.season) params.set('season', filter.season);
  if (filter.tags.length > 0) params.set('tags', filter.tags.join(','));
  if (filter.sortField !== DEFAULT_DESTINATION_FILTER.sortField) {
    params.set('sort', filter.sortField);
  }
  if (filter.sortDirection !== DEFAULT_DESTINATION_FILTER.sortDirection) {
    params.set('dir', filter.sortDirection);
  }
  return params;
}
