/**
 * Erwartete Werte aus den Seed-Daten (`server/db/seed/destinations.json`).
 *
 * @remarks
 * Dieselben Reiseziele wie in der Mock-API von React und Vue; Gegenstück zur
 * Cypress-Fixture `catalog.json`.
 */
export const CATALOG = {
  total: 12,
  lissabon: { id: 1, slug: 'lissabon-pt', title: 'Lissabon', country: 'Portugal', price: 749 },
  cheapest: { id: 9, slug: 'marrakesch-ma', title: 'Marrakesch', price: 649 },
  mostExpensive: { id: 11, title: 'Patagonien', price: 3299 },
  bySeason: { Sommer: 4 },
  byTag: { Städtereise: 5 },
} as const;
