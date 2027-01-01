/**
 * Destination-Service – Lesezugriff auf den Reiseziel-Katalog.
 *
 * @remarks
 * Server Components lesen den Katalog direkt über diese Funktionen; der
 * Katalog ist für alle nur lesbar. Gleiche Funktionsnamen wie der
 * Destination-Service der React-App, aber gegen die Datenbank statt gegen die
 * Mock-API. Fehlt ein Reiseziel, liefern die Funktionen `null`; die Seite ruft
 * dann `notFound()` auf.
 *
 * Aktiv ist Drizzle. Die Prisma-Variante steht jeweils auskommentiert darüber
 * (Import: `prisma` aus `@/db/prisma/client`).
 *
 * Datenbank-Zeilen werden mit einem Schema aus `drizzle-zod` geprüft
 * (`createSelectSchema`, JSON-Spalte genauer beschrieben) und dann in den
 * Domänentyp `Destination` umgewandelt: Die Datenbank liefert `null` für leere
 * Felder, die Domänen-Schemas erwarten `undefined`.
 *
 * @workshop next
 * @exercise next/02.2 DestinationCard und DestinationGrid erstellen\Reiseziele laden und anzeigen
 */

/* Imports */
import 'server-only';
/** @exercise-begin next/08.1 Reiseziele und Detailinformationen dynamisch laden\Katalog aus der Datenbank laden */
/** @solution-start */
import { asc, eq, inArray } from 'drizzle-orm';
import { createSelectSchema } from 'drizzle-zod';
/** @exercise-begin next/12.2 Wishlist nach Änderungen aktualisieren\Katalog zwischenspeichern */
/** @solution-start */
import { cacheLife, cacheTag } from 'next/cache';
/** @solution-end */
/** @exercise-end */

import type { Destination } from '@/schemas/destination.schema';

import { db } from '@/db/drizzle/client';
import { destinations } from '@/db/drizzle/schemas/destinations';
// import { prisma } from '@/db/prisma/client';
import { destinationDetailsSchema, seasonSchema } from '@/schemas/destination.schema';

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
/** @solution-end */
/** @exercise-starter

import data from '@/db/seed/destinations.json';
import { type Destination, destinationSchema } from '@/schemas/destination.schema';
*/
/** @exercise-end */

/* Functions */

/** @exercise-begin next/08.1 Reiseziele und Detailinformationen dynamisch laden\Katalog aus der Datenbank laden */
/** @solution-start */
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

/** @solution-end */
/** @exercise-end */
/**
 * Lädt alle Reiseziele.
 *
 * @returns Reiseziele, nach ID sortiert
 */
export async function getDestinations(): Promise<Destination[]> {
  /** @exercise-begin next/12.2 Wishlist nach Änderungen aktualisieren\Katalog zwischenspeichern */
  /** @solution-start */
  'use cache';
  cacheLife('hours');
  cacheTag('destinations');

  /** @solution-end */
  /** @exercise-end */
  /** @exercise-begin next/08.1 Reiseziele und Detailinformationen dynamisch laden\Katalog aus der Datenbank laden */
  /** @solution-start */

  // Prisma:
  // const rows = await prisma.destination.findMany({ orderBy: { id: 'asc' } });

  // Drizzle
  const rows = await db.select().from(destinations).orderBy(asc(destinations.id));
  return rows.map(toDestination);
  /** @solution-end */
  /** @exercise-starter
  return destinationSchema.array().parse(data);
  */
  /** @exercise-end */
}

/** @exercise-begin next/10.1 CRUD-Funktionen für die Wishlist implementieren\Wishlist-Service erstellen */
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
/** @exercise-begin next/03.1 Detailseiten für Reiseziele erstellen\Detailroute anlegen */
/** @solution-start */
/**
 * Lädt ein Reiseziel anhand seiner URL-Kennung (Detailseite).
 *
 * @param slug - URL-Kennung, z. B. „lissabon-pt“
 * @returns Reiseziel oder `null`, wenn es keins gibt
 */
export async function getDestinationBySlug(slug: string): Promise<Destination | null> {
  /** @exercise-begin next/12.2 Wishlist nach Änderungen aktualisieren\Katalog zwischenspeichern */
  /** @solution-start */
  'use cache';
  cacheLife('hours');
  cacheTag('destinations');

  /** @solution-end */
  /** @exercise-end */
  /** @exercise-begin next/08.2 Reiseziele und Detailinformationen dynamisch laden\Reiseziele gezielt abfragen */
  /** @solution-start */
  // Prisma:
  // const row = await prisma.destination.findUnique({ where: { slug } });
  const [row] = await db.select().from(destinations).where(eq(destinations.slug, slug));
  return row ? toDestination(row) : null;
  /** @solution-end */
  /** @exercise-starter
  const destinations = await getDestinations();
  return destinations.find((destination) => destination.slug === slug) ?? null;
  */
  /** @exercise-end */
}

/** @solution-end */
/** @exercise-end */
/** @exercise-begin next/04.4 Ladezustände und Fehlerseiten implementieren\Detailseite in Abschnitten laden */
/** @solution-start */
/**
 * Lädt mehrere Reiseziele, z. B. „Ähnliche Reiseziele“ der Detailseite.
 *
 * @param ids - IDs aus `details.similarDestinationIds`
 * @returns Gefundene Reiseziele in der Reihenfolge von `ids`; unbekannte IDs fehlen
 */
export async function getDestinationsByIds(ids: number[]): Promise<Destination[]> {
  /** @exercise-begin next/12.2 Wishlist nach Änderungen aktualisieren\Katalog zwischenspeichern */
  /** @solution-start */
  'use cache';
  cacheLife('hours');
  cacheTag('destinations');

  /** @solution-end */
  /** @exercise-end */
  /** @exercise-begin next/08.2 Reiseziele und Detailinformationen dynamisch laden\Reiseziele gezielt abfragen */
  /** @solution-start */
  if (ids.length === 0) return [];
  // Prisma:
  // const rows = await prisma.destination.findMany({ where: { id: { in: ids } } });
  const rows = await db.select().from(destinations).where(inArray(destinations.id, ids));
  const byId = new Map(rows.map((row) => [row.id, toDestination(row)]));
  return ids.flatMap((id) => byId.get(id) ?? []);
  /** @solution-end */
  /** @exercise-starter
  const destinations = await getDestinations();
  return ids.flatMap((id) => destinations.find((destination) => destination.id === id) ?? []);
  */
  /** @exercise-end */
}
/** @solution-end */
/** @exercise-end */
