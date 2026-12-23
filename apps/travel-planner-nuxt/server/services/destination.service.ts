/**
 * Destination-Service – Lesezugriff auf den Reiseziel-Katalog.
 *
 * @remarks
 * Die Server-Routen unter `server/api/destinations/` lesen den Katalog über
 * diese Funktionen; der
 * Katalog ist für alle nur lesbar. Gleiche Funktionsnamen wie der
 * Destination-Service der React-App, aber gegen die Datenbank statt gegen die
 * Mock-API. Fehlt ein Reiseziel, liefern die Funktionen `null`; die Server-Route
 * antwortet dann mit 404.
 *
 * Aktiv ist Drizzle. Die Prisma-Variante steht jeweils auskommentiert darüber
 * (Import: `db as prisma` aus `../db/prisma/client`).
 *
 * Datenbank-Zeilen werden mit einem Schema aus `drizzle-zod` geprüft
 * (`createSelectSchema`, JSON-Spalte genauer beschrieben) und dann in den
 * Domänentyp `Destination` umgewandelt: Die Datenbank liefert `null` für leere
 * Felder, die Domänen-Schemas erwarten `undefined`.
 */

// import 'server-only'; – nicht nötig, Code in server/ landet nie im Browser

/* Imports */
import { asc, eq, inArray } from 'drizzle-orm';
import { createSelectSchema } from 'drizzle-zod';

import type { Destination } from '#shared/schemas/destination.schema';

// import { db as prisma } from '../db/prisma/client';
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
  // const rows = await prisma().destination.findMany({ orderBy: { id: 'asc' } });
  const rows = await db().select().from(destinations).orderBy(asc(destinations.id));
  return rows.map(toDestination);
}

/**
 * Lädt ein Reiseziel anhand seiner ID.
 *
 * @param id - ID des Reiseziels
 * @returns Reiseziel oder `null`, wenn es keins gibt
 */
export async function getDestinationById(id: number): Promise<Destination | null> {
  // Prisma:
  // const row = await prisma().destination.findUnique({ where: { id } });
  const [row] = await db().select().from(destinations).where(eq(destinations.id, id));
  return row ? toDestination(row) : null;
}

/**
 * Lädt ein Reiseziel anhand seiner URL-Kennung (Detailseite).
 *
 * @param slug - URL-Kennung, z. B. „lissabon-pt“
 * @returns Reiseziel oder `null`, wenn es keins gibt
 */
export async function getDestinationBySlug(slug: string): Promise<Destination | null> {
  // Prisma:
  // const row = await prisma().destination.findUnique({ where: { slug } });
  const [row] = await db().select().from(destinations).where(eq(destinations.slug, slug));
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
  // const rows = await prisma().destination.findMany({ where: { id: { in: ids } } });
  const rows = await db().select().from(destinations).where(inArray(destinations.id, ids));
  const byId = new Map(rows.map((row) => [row.id, toDestination(row)]));
  return ids.flatMap((id) => byId.get(id) ?? []);
}
