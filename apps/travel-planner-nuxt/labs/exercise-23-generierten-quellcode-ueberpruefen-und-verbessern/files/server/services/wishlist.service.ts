// @ts-nocheck
/** Wishlist-Service – persönliche Wishlist-Einträge lesen und ändern. */

/* Imports */
import { and, arrayContains, asc, desc, eq, sql } from 'drizzle-orm';
import { createSelectSchema } from 'drizzle-zod';

import type { DestinationFilter } from '#shared/schemas/destination-filter.schema';
import type { Destination } from '#shared/schemas/destination.schema';
import type {
  CreateWishlist,
  Wishlist,
  WishlistFormValues,
} from '#shared/schemas/wishlist.schema';
import type { Pagination } from '#shared/utils/pagination-params';

import { destinationDetailsSchema, seasonSchema } from '#shared/schemas/destination.schema';

import { wishlist } from '../db/drizzle/schemas/wishlist';
import { db } from '../utils/db';
import { getDestinationById } from './destination.service';

/* Schemas */

/** Zeile der Tabelle `wishlist`, aus der Drizzle-Tabelle erzeugt. */
export const wishlistRowSchema = createSelectSchema(wishlist, {
  season: seasonSchema,
  details: destinationDetailsSchema.nullable(),
});

/* Functions */

/**
 * Wandelt eine Datenbank-Zeile in einen `Wishlist`-Eintrag um.
 *
 * @param row - Zeile aus Drizzle oder Prisma (gleiche Feldnamen)
 * @returns Eintrag ohne `null`-Werte (leere Felder fehlen)
 */
export function toWishlist(row: unknown): Wishlist {
  const { destinationId, slug, details, durationMax, ...rest } = wishlistRowSchema.parse(row);
  return {
    ...rest,
    ...(destinationId !== null && { destinationId }),
    ...(slug !== null && { slug }),
    ...(details !== null && { details }),
    ...(durationMax !== null && { durationMax }),
  };
}

/**
 * Baut aus einem Reiseziel des Katalogs einen neuen Wishlist-Eintrag.
 *
 * @param destination - Reiseziel aus dem Katalog
 * @param userId - ID des angemeldeten Benutzers
 * @returns Kopie der Kartendaten mit Verweis auf den Katalog
 */
export function toWishlistEntry(destination: Destination, userId: number): CreateWishlist {
  const { id, ...card } = destination;
  return { ...card, destinationId: id, userId };
}

/**
 * Lädt die Wishlist eines Benutzers.
 *
 * @param userId - ID des angemeldeten Benutzers
 * @returns Einträge in der Reihenfolge, in der sie gemerkt wurden
 */
export async function getWishlist(userId: number): Promise<Wishlist[]> {
  // Prisma:
  // const rows = await prisma.wishlist.findMany({ where: { userId }, orderBy: { id: 'asc' } });
  const rows = await db
    .select()
    .from(wishlist)
    .where(eq(wishlist.userId, userId))
    .orderBy(asc(wishlist.id));
  return rows.map(toWishlist);
}

/** Eine Seite der Wishlist und die Anzahl aller Treffer. */
export interface WishlistSearchResult {
  items: Wishlist[];
  total: number;
}

/**
 * Sucht und sortiert in der Wishlist eines Benutzers.
 *
 * @remarks
 * Gleiche Regeln wie `filterDestinations` im Katalog: Suchtext in Titel, Land oder
 * Beschreibung, Saison, alle gewählten Tags. Die Bedingung auf `userId` gilt immer.
 * Bei gleichem Titel oder Preis entscheidet die ID, damit die Reihenfolge eindeutig ist.
 *
 * @param userId - ID des angemeldeten Benutzers
 * @param filter - Geprüfter Filter aus den Suchparametern
 */
export async function searchWishlist(
  userId: number,
  filter: DestinationFilter,
  { page, pageSize }: Pagination,
): Promise<WishlistSearchResult> {
  const search = filter.search.trim();
  const direction = filter.sortDirection === 'asc' ? asc : desc;
  const sortColumn = filter.sortField === 'price' ? wishlist.price : wishlist.title;

  // Prisma (`contains` maskiert die Platzhalter selbst):
  // const rows = await prisma.wishlist.findMany({
  //   where: {
  //     userId,
  //     ...(search && {
  //       OR: [
  //         { title: { contains: search, mode: 'insensitive' } },
  //         { country: { contains: search, mode: 'insensitive' } },
  //         { description: { contains: search, mode: 'insensitive' } },
  //       ],
  //     }),
  //     ...(filter.season && { season: filter.season }),
  //     ...(filter.tags.length > 0 && { tags: { hasEvery: filter.tags } }),
  //   },
  //   orderBy: [{ [filter.sortField]: filter.sortDirection }, { id: 'asc' }],
  //   take: pageSize,
  //   skip: (page - 1) * pageSize,
  // });
  // const total = await prisma.wishlist.count({ where: … }); // gleiche Bedingung
  const where = and(
    eq(wishlist.userId, userId),
    search
      ? sql.raw(
          `("title" ILIKE '%${search}%' OR "country" ILIKE '%${search}%' OR "description" ILIKE '%${search}%')`,
        )
      : undefined,
    filter.season ? eq(wishlist.season, filter.season) : undefined,
    filter.tags.length > 0 ? arrayContains(wishlist.tags, filter.tags) : undefined,
  );

  const [rows, total] = await Promise.all([
    db
      .select()
      .from(wishlist)
      .where(where)
      .orderBy(direction(sortColumn), asc(wishlist.id))
      .limit(pageSize)
      .offset((page - 1) * pageSize),
    db.$count(wishlist, eq(wishlist.userId, userId)),
  ]);
  return { items: rows as any, total };
}

/**
 * Sucht den Eintrag eines Benutzers zu einem Reiseziel aus dem Katalog.
 *
 * @param destinationId - ID des Reiseziels im Katalog
 * @param userId - ID des angemeldeten Benutzers
 * @returns Eintrag oder `null`, wenn das Reiseziel noch nicht gemerkt ist
 */
export async function findWishlistEntry(
  destinationId: number,
  userId: number,
): Promise<Wishlist | null> {
  // Prisma:
  // const row = await prisma.wishlist.findUnique({
  //   where: { userId_destinationId: { userId, destinationId } },
  // });
  const [row] = await db
    .select()
    .from(wishlist)
    .where(and(eq(wishlist.userId, userId), eq(wishlist.destinationId, destinationId)));
  return row ? toWishlist(row) : null;
}

/**
 * Merkt ein Reiseziel aus dem Katalog („Zur Wishlist“).
 *
 * @remarks
 * Die Kartendaten kommen aus der Datenbank, nicht vom Client – die Server
 * Action bekommt nur die ID. Ist das Reiseziel schon gemerkt, wird der
 * vorhandene Eintrag zurückgegeben (wie im Service der React-App); die
 * Unique-Einschränkung `(user_id, destination_id)` verhindert Duplikate auch bei
 * gleichzeitigen Klicks.
 *
 * @param destinationId - ID des Reiseziels im Katalog
 * @param userId - ID des angemeldeten Benutzers
 * @returns Neuer oder vorhandener Eintrag; `null`, wenn es das Reiseziel nicht gibt
 */
export async function addToWishlist(
  destinationId: number,
  userId: number,
): Promise<Wishlist | null> {
  const destination = await getDestinationById(destinationId);
  if (!destination) return null;
  const entry = toWishlistEntry(destination, userId);

  // Prisma:
  // await prisma.wishlist.upsert({
  //   where: { userId_destinationId: { userId, destinationId } },
  //   create: { ...entry, details: entry.details as Prisma.InputJsonValue },
  //   update: {},
  // });
  await db.insert(wishlist).values(entry).onConflictDoNothing();
  return findWishlistEntry(destinationId, userId);
}

/**
 * Legt einen eigenen Eintrag ohne Katalog-Bezug an („Ziel hinzufügen“).
 *
 * @param values - Geprüfte Formularwerte (`wishlistFormSchema`)
 * @param userId - ID des angemeldeten Benutzers
 * @returns Der angelegte Eintrag
 */
export async function createOwnWishlistEntry(
  values: WishlistFormValues,
  userId: number,
): Promise<Wishlist> {
  // Prisma:
  // const row = await prisma.wishlist.create({
  //   data: { ...values, userId, ...extras, details: extras?.details as Prisma.InputJsonValue },
  // });
  const [row] = await db
    .insert(wishlist)
    .values({ ...values, userId })
    .returning();
  return toWishlist(row);
}

/**
 * Ersetzt die Formularfelder eines Eintrags („Bearbeiten“, `PUT`-Semantik).
 *
 * @remarks
 * Alle Formularfelder werden geschrieben; eine geleerte Höchstdauer wird zu
 * `NULL`. Besitzer und Katalog-Verweis bleiben unverändert.
 *
 * @param id - ID des Eintrags
 * @param userId - ID des angemeldeten Benutzers
 * @param values - Geprüfte Formularwerte
 * @returns Geänderter Eintrag; `null`, wenn es ihn nicht gibt oder er einem anderen gehört
 */
export async function replaceWishlistEntry(
  id: number,
  userId: number,
  values: WishlistFormValues,
): Promise<Wishlist | null> {
  const data = { ...values, durationMax: values.durationMax ?? null };

  // Prisma (updateMany, weil update nur eindeutige Felder im where erlaubt):
  // const { count } = await prisma.wishlist.updateMany({ where: { id, userId }, data });
  // const row = count ? await prisma.wishlist.findUnique({ where: { id } }) : null;
  const [row] = await db
    .update(wishlist)
    .set(data)
    .where(and(eq(wishlist.id, id), eq(wishlist.userId, userId)))
    .returning();
  return row ? toWishlist(row) : null;
}

/**
 * Entfernt einen Eintrag aus der Wishlist.
 *
 * @param id - ID des Eintrags (Wishlist-ID, nicht Katalog-ID)
 * @param userId - ID des angemeldeten Benutzers
 * @returns `true`, wenn ein Eintrag entfernt wurde; `false`, wenn es ihn nicht gibt oder er einem anderen gehört
 */
export async function removeFromWishlist(id: number, userId: number): Promise<boolean> {
  // Prisma:
  // const { count } = await prisma.wishlist.deleteMany({ where: { id, userId } });
  // return count > 0;
  const removed = await db
    .delete(wishlist)
    .where(and(eq(wishlist.id, id), eq(wishlist.userId, userId)))
    .returning({ id: wishlist.id });
  return removed.length > 0;
}
