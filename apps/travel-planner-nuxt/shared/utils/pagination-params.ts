/**
 * Pagination in der Adresse – `page` und `pageSize` lesen und schreiben.
 *
 * @remarks
 * Seite und Seitengröße stehen wie die Filter in den Suchparametern
 * (`/wishlist?page=2&pageSize=4&season=Sommer`). Ungültige Werte führen nie
 * zu einem Fehler, sondern zum Standardwert. Ob es die Seite gibt, weiß erst die
 * Datenbankabfrage; das prüft die Seite selbst.
 *
 * Ohne Importe aus der App, die Nuxt-App nutzt eine Kopie dieser Datei.
 *
 * @workshop nuxt
 * @exercise nuxt/22.2 Filterung der Wishlist mit einem KI-Agenten auf den Server verlagern\Paginierung ergänzen
 */

/* Imports */
import { z } from 'zod';

/* Constants */

/** Auswählbare Seitengrößen („Pro Seite“). */
export const PAGE_SIZES = [4, 8, 12] as const;

/** Seitengröße ohne Angabe in der Adresse. */
export const DEFAULT_PAGE_SIZE = 4;

/**
 * Nur über die Adresse erreichbar, nicht in der Auswahl: Mit `pageSize=1` ergeben
 * 12 Einträge 12 Seiten, so sind die Auslassungen („…“) auch mit wenig Daten sichtbar.
 */
export const TEST_PAGE_SIZE = 1;

/* Schemas */

/** Erster Wert eines Parameters (bei `?page=1&page=2` der erste). */
const firstValue = (value: unknown) => (Array.isArray(value) ? value[0] : value);

/** Suchparameter der Pagination; ungültige Werte werden zum Standardwert. */
export const paginationSchema = z.object({
  page: z.preprocess(firstValue, z.coerce.number().int().min(1)).catch(1),
  pageSize: z
    .preprocess(firstValue, z.coerce.number().pipe(z.literal([TEST_PAGE_SIZE, ...PAGE_SIZES])))
    .catch(DEFAULT_PAGE_SIZE),
});

/* Types */

export type Pagination = z.infer<typeof paginationSchema>;

/** Suchparameter der Adresse, wie Next.js und Nuxt sie liefern. */
export type PaginationQuery = Record<string, unknown>;

/* Functions */

/**
 * Liest Seite und Seitengröße aus den Suchparametern.
 *
 * @param query - Suchparameter der Adresse
 * @returns Gültige Werte; fehlende oder ungültige durch den Standard ersetzt
 */
export function parsePagination(query: PaginationQuery): Pagination {
  return paginationSchema.parse({ page: query.page, pageSize: query.pageSize });
}

/**
 * Baut die Adresse einer Seite und behält alle übrigen Parameter (Filter, `pageSize`).
 *
 * @param params - Aktuelle Suchparameter
 * @param page - Gewünschte Seite
 * @param pathname - Pfad der Liste
 * @returns Adresse, z. B. `/wishlist?season=Sommer&page=2`
 */
export function hrefFor(
  params: Record<string, string | string[] | undefined>,
  page: number,
  pathname = '/wishlist',
): string {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (key === 'page' || value === undefined) continue;
    for (const entry of [value].flat()) query.append(key, entry);
  }
  query.set('page', String(page));
  return `${pathname}?${query}`;
}
