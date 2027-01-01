/**
 * Trip-Service – geplante Reisen lesen und ändern.
 *
 * @remarks
 * Die Server-Routen unter `server/api/trips/` lesen und schreiben darüber
 * (Next.js: Server Actions). Wie der Wishlist-Service: Jede Funktion bekommt
 * die `userId` des angemeldeten Benutzers (aus der Sitzung, nie aus dem
 * Formular) und filtert danach. Fremde Reisen sind schlicht „nicht gefunden“
 * (`null` bzw. `false`).
 *
 * Die Tabelle `trips` ist normalisiert; die Kartendaten (Titel, Land, Tags,
 * Bild, Preis, Dauer) holt ein Join auf `wishlist`. Geliefert wird der flache
 * Typ `Trip`, derselbe wie in React und Vue. Ändert der Benutzer den
 * Wishlist-Eintrag, sieht er die Änderung auch in der Reise.
 *
 * Eigentümerprüfung beim Anlegen: Der Fremdschlüssel stellt nur sicher, dass
 * der Wishlist-Eintrag existiert – nicht, dass er dem Benutzer gehört. Deshalb
 * sucht `createTrip` den Eintrag vorher mit `userId`.
 *
 * Aktiv ist Drizzle. Die Prisma-Variante steht jeweils auskommentiert darüber
 * (Import: `prisma` aus `../db/prisma/client`).
 *
 * @workshop nuxt
 * @exercise nuxt/17.2 Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen\Reisen speichern
 */

/* Imports */

import { and, asc, eq, sql } from 'drizzle-orm';

import type { Trip, TripFormValues } from '#shared/schemas/trip.schema';

import { tripSchema } from '#shared/schemas/trip.schema';

import { trips } from '../db/drizzle/schemas/trips';
import { wishlist } from '../db/drizzle/schemas/wishlist';
// import type { Prisma } from '../db/prisma/generated/client';
// import { prisma } from '../db/prisma/client';
import { db } from '../utils/db';

/* Constants */

/** Spalten für den flachen Typ `Trip`: Reise plus Kartendaten aus der Wishlist. */
const tripColumns = {
  id: trips.id,
  userId: trips.userId,
  wishlistId: trips.wishlistId,
  title: wishlist.title,
  country: wishlist.country,
  tags: wishlist.tags,
  imageUrl: wishlist.imageUrl,
  price: wishlist.price,
  duration: wishlist.duration,
  durationMax: wishlist.durationMax,
  startDate: trips.startDate,
  endDate: trips.endDate,
  notes: trips.notes,
};

/* Functions */

/**
 * Wandelt eine Zeile aus dem Join in eine Reise um.
 *
 * @param row - Zeile mit den Spalten aus `tripColumns` (`null` für leere Felder)
 * @returns Reise ohne `null`-Werte (leere Felder fehlen)
 */
export function toTrip(row: Record<string, unknown>): Trip {
  const { durationMax, notes, ...rest } = row;
  return tripSchema.parse({
    ...rest,
    ...(durationMax !== null && { durationMax }),
    ...(notes !== null && { notes }),
  });
}

// Prisma: Datumswerte kommen als Date (Spaltentyp @db.Date) und müssen in Text umgewandelt werden
// const toIsoDay = (date: Date) => date.toISOString().slice(0, 10);
// const prismaTripInclude = { wishlist: true } as const;
// function fromPrisma(row: Prisma.TripGetPayload<{ include: typeof prismaTripInclude }>): Trip {
//   const { wishlist: entry, startDate, endDate, ...trip } = row;
//   return toTrip({
//     ...trip,
//     title: entry.title,
//     country: entry.country,
//     tags: entry.tags,
//     imageUrl: entry.imageUrl,
//     price: entry.price,
//     duration: entry.duration,
//     durationMax: entry.durationMax,
//     startDate: toIsoDay(startDate),
//     endDate: toIsoDay(endDate),
//   });
// }

/** Abfrage aller Reisen mit Kartendaten (Join auf `wishlist`). */
function selectTrips() {
  return db
    .select(tripColumns)
    .from(trips)
    .innerJoin(wishlist, eq(trips.wishlistId, wishlist.id));
}

/**
 * Lädt alle Reisen eines Benutzers.
 *
 * @param userId - ID des angemeldeten Benutzers
 * @returns Reisen nach Startdatum aufsteigend (Einteilung und Sortierung je Abschnitt auf der Seite)
 */
export async function getTrips(userId: number): Promise<Trip[]> {
  // Prisma:
  // const rows = await prisma.trip.findMany({
  //   where: { userId },
  //   include: prismaTripInclude,
  //   orderBy: { startDate: 'asc' },
  // });
  // return rows.map(fromPrisma);
  const rows = await selectTrips().where(eq(trips.userId, userId)).orderBy(asc(trips.startDate));
  return rows.map(toTrip);
}

/**
 * Lädt eine Reise des Benutzers.
 *
 * @param id - ID der Reise
 * @param userId - ID des angemeldeten Benutzers
 * @returns Reise oder `null`, wenn es sie nicht gibt oder sie einem anderen gehört
 */
export async function getTrip(id: number, userId: number): Promise<Trip | null> {
  // Prisma:
  // const row = await prisma.trip.findFirst({ where: { id, userId }, include: prismaTripInclude });
  // return row ? fromPrisma(row) : null;
  const [row] = await selectTrips().where(and(eq(trips.id, id), eq(trips.userId, userId)));
  return row ? toTrip(row) : null;
}

/**
 * Prüft, ob für einen Wishlist-Eintrag Reisen geplant sind.
 *
 * @param wishlistId - ID des Wishlist-Eintrags
 * @param userId - ID des angemeldeten Benutzers
 * @returns `true`, wenn mindestens eine Reise auf den Eintrag verweist
 */
export async function hasTripsForWishlistEntry(
  wishlistId: number,
  userId: number,
): Promise<boolean> {
  // Prisma:
  // return (await prisma.trip.count({ where: { wishlistId, userId } })) > 0;
  const [row] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(trips)
    .where(and(eq(trips.wishlistId, wishlistId), eq(trips.userId, userId)));
  return (row?.count ?? 0) > 0;
}

/**
 * Plant eine Reise zu einem Ziel aus der eigenen Wishlist.
 *
 * @param userId - ID des angemeldeten Benutzers
 * @param values - Geprüfte Formularwerte (mit `wishlistId`)
 * @returns Die angelegte Reise; `null`, wenn der Wishlist-Eintrag nicht dem Benutzer gehört
 */
export async function createTrip(userId: number, values: TripFormValues): Promise<Trip | null> {
  // Eigentümerprüfung: Der Fremdschlüssel allein prüft nicht, wem der Eintrag gehört
  // Prisma:
  // const entry = await prisma.wishlist.findFirst({ where: { id: values.wishlistId, userId } });
  const [entry] = await db
    .select({ id: wishlist.id })
    .from(wishlist)
    .where(and(eq(wishlist.id, values.wishlistId), eq(wishlist.userId, userId)));
  if (!entry) return null;

  // Prisma:
  // const row = await prisma.trip.create({
  //   data: {
  //     userId,
  //     wishlistId: values.wishlistId,
  //     startDate: new Date(values.startDate),
  //     endDate: new Date(values.endDate),
  //     notes: values.notes ?? null,
  //   },
  //   include: prismaTripInclude,
  // });
  // return fromPrisma(row);
  const [created] = await db
    .insert(trips)
    .values({
      userId,
      wishlistId: values.wishlistId,
      startDate: values.startDate,
      endDate: values.endDate,
      notes: values.notes ?? null,
    })
    .returning({ id: trips.id });
  return getTrip(created.id, userId);
}

/**
 * Speichert Zeitraum und Notizen einer Reise; Ziel und Besitzer bleiben.
 *
 * @remarks
 * Geleerte Notizen werden zu `NULL` (`PUT`-Semantik wie beim Wishlist-Eintrag).
 *
 * @param id - ID der Reise
 * @param userId - ID des angemeldeten Benutzers
 * @param values - Geprüfte Formularwerte (`wishlistId` wird ignoriert)
 * @returns Die gespeicherte Reise; `null`, wenn es sie nicht gibt oder sie einem anderen gehört
 */
export async function updateTrip(
  id: number,
  userId: number,
  values: TripFormValues,
): Promise<Trip | null> {
  // Prisma:
  // const { count } = await prisma.trip.updateMany({
  //   where: { id, userId },
  //   data: {
  //     startDate: new Date(values.startDate),
  //     endDate: new Date(values.endDate),
  //     notes: values.notes ?? null,
  //   },
  // });
  // return count > 0 ? getTrip(id, userId) : null;
  const updated = await db
    .update(trips)
    .set({ startDate: values.startDate, endDate: values.endDate, notes: values.notes ?? null })
    .where(and(eq(trips.id, id), eq(trips.userId, userId)))
    .returning({ id: trips.id });
  return updated.length > 0 ? getTrip(id, userId) : null;
}

/**
 * Löscht eine Reise; das Ziel bleibt in der Wishlist.
 *
 * @param id - ID der Reise
 * @param userId - ID des angemeldeten Benutzers
 * @returns `true`, wenn eine Reise gelöscht wurde; `false`, wenn es sie nicht gibt oder sie einem anderen gehört
 */
export async function deleteTrip(id: number, userId: number): Promise<boolean> {
  // Prisma:
  // const { count } = await prisma.trip.deleteMany({ where: { id, userId } });
  // return count > 0;
  const removed = await db
    .delete(trips)
    .where(and(eq(trips.id, id), eq(trips.userId, userId)))
    .returning({ id: trips.id });
  return removed.length > 0;
}
