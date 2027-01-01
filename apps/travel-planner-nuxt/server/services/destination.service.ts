/**
 * Destination-Service – Lesezugriff auf den Reiseziel-Katalog.
 *
 * @remarks
 * Der Katalog ist für alle nur lesbar. Fehlt ein Reiseziel, liefern die Funktionen
 * `null`; die Server-Route antwortet dann mit 404.
 *
 * @workshop nuxt
 * @exercise nuxt/06.1 REST-API für Reiseziele erstellen\Liste der Reiseziele ausliefern
 */

/** @exercise-begin nuxt/10.4 Datenmodell erstellen und Reiseziele importieren\Reiseziele aus der Datenbank laden */
/** @solution-start */
/* Imports */
import { asc, eq, inArray } from 'drizzle-orm';
import { createSelectSchema } from 'drizzle-zod';

import type { Destination } from '#shared/schemas/destination.schema';

import { destinationDetailsSchema, seasonSchema } from '#shared/schemas/destination.schema';

import { destinations } from '../db/drizzle/schemas/destinations';
import { db } from '../utils/db';

/* Schemas */

/**
 * Zeile der Tabelle `destinations`, aus der Drizzle-Tabelle erzeugt.
 *
 * @remarks
 * `season` und `details` sind in der Datenbank nur Text bzw. JSON; hier werden
 * sie wie im Domänen-Schema genau geprüft.
 */
export const destinationRowSchema = createSelectSchema(destinations, {
  season: seasonSchema,
  details: destinationDetailsSchema,
});

/* Functions */

/**
 * Wandelt eine Datenbank-Zeile in ein `Destination` um.
 *
 * @param row - Zeile aus Drizzle oder Prisma (gleiche Feldnamen)
 * @returns Reiseziel ohne `null`-Werte
 */
export function toDestination(row: unknown): Destination {
  const { durationMax, ...rest } = destinationRowSchema.parse(row);
  return { ...rest, ...(durationMax !== null && { durationMax }) };
}

/**
 * Lädt alle Reiseziele.
 *
 * @returns Reiseziele, nach ID sortiert
 */
export async function getDestinations(): Promise<Destination[]> {
  // Prisma:
  // const rows = await prisma.destination.findMany({ orderBy: { id: 'asc' } });
  const rows = await db.select().from(destinations).orderBy(asc(destinations.id));
  return rows.map(toDestination);
}

/** @exercise-begin nuxt/11.1 CRUD-Funktionen für die Wishlist implementieren\Wishlist-Service erstellen */
/** @solution-start */
/**
 * Lädt ein Reiseziel anhand seiner ID.
 *
 * @param id - ID des Reiseziels
 * @returns Reiseziel oder `null`, wenn es keins gibt
 */
export async function getDestinationById(id: number): Promise<Destination | null> {
  // Prisma:
  // const row = await prisma.destination.findUnique({ where: { id } });
  const [row] = await db.select().from(destinations).where(eq(destinations.id, id));
  return row ? toDestination(row) : null;
}
/** @solution-end */
/** @exercise-end */

/**
 * Lädt ein Reiseziel anhand seiner URL-Kennung (Detailseite).
 *
 * @param slug - URL-Kennung, z. B. „lissabon-pt“
 * @returns Reiseziel oder `null`, wenn es keins gibt
 */
export async function getDestinationBySlug(slug: string): Promise<Destination | null> {
  // Prisma:
  // const row = await prisma.destination.findUnique({ where: { slug } });
  const [row] = await db.select().from(destinations).where(eq(destinations.slug, slug));
  return row ? toDestination(row) : null;
}

/**
 * Lädt mehrere Reiseziele, z. B. „Ähnliche Reiseziele“ der Detailseite.
 *
 * @param ids - IDs aus `details.similarDestinationIds`
 * @returns Gefundene Reiseziele in der Reihenfolge von `ids`; unbekannte IDs fehlen
 */
export async function getDestinationsByIds(ids: number[]): Promise<Destination[]> {
  if (ids.length === 0) return [];
  // Prisma:
  // const rows = await prisma.destination.findMany({ where: { id: { in: ids } } });
  const rows = await db.select().from(destinations).where(inArray(destinations.id, ids));
  const byId = new Map(rows.map((row) => [row.id, toDestination(row)]));
  return ids.flatMap((id) => byId.get(id) ?? []);
}
/** @solution-end */
/** @exercise-starter
// Imports
import { type Destination, destinationSchema } from '#shared/schemas/destination.schema';

import data from '../db/seed/destinations.json';

// Data

// Vorläufig aus der JSON-Datei, geprüft mit dem Schema
const destinations = destinationSchema.array().parse(data);

// Functions

// Lädt alle Reiseziele
export async function getDestinations(): Promise<Destination[]> {
  return destinations;
}

// Lädt ein Reiseziel anhand seiner URL-Kennung; `null`, wenn es keins gibt
export async function getDestinationBySlug(slug: string): Promise<Destination | null> {
  return destinations.find((destination) => destination.slug === slug) ?? null;
}

// Lädt mehrere Reiseziele in der Reihenfolge von `ids`; unbekannte IDs fehlen
export async function getDestinationsByIds(ids: number[]): Promise<Destination[]> {
  return ids.flatMap((id) => destinations.find((destination) => destination.id === id) ?? []);
}
*/
/** @exercise-end */
