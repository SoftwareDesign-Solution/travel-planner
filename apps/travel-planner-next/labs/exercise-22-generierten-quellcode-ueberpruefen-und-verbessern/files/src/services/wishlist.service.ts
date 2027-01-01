/** Wishlist-Service – persönliche Wishlist-Einträge lesen und ändern. */

/* Imports */
import 'server-only';
import { and, arrayContains, asc, desc, eq, sql, type SQL } from 'drizzle-orm';
import { createSelectSchema } from 'drizzle-zod';
import { cacheLife, cacheTag } from 'next/cache';

import type { DestinationFilter } from '@/schemas/destination-filter.schema';
import type { Destination } from '@/schemas/destination.schema';
import type {
  CreateWishlist,
  UpdateWishlist,
  Wishlist,
  WishlistFormValues,
} from '@/schemas/wishlist.schema';
import type { Pagination } from '@/utils/pagination-params';

import { db } from '@/db/drizzle/client';
import { wishlist } from '@/db/drizzle/schemas/wishlist';
import { destinationDetailsSchema, seasonSchema } from '@/schemas/destination.schema';
import { collectTags } from '@/utils/filter-destinations';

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
  'use cache';
  // Die Benutzer-ID gehört zum Cache-Schlüssel: Jeder bekommt nur seine eigene Wishlist
  cacheTag(`wishlist:${userId}`);

  const rows = await db
    .select()
    .from(wishlist)
    .where(eq(wishlist.userId, userId))
    .orderBy(asc(wishlist.id));
  return rows.map(toWishlist);
}

/**
 * Baut die Bedingung für die Suche.
 */
export function buildWhere(
  userId: number,
  { search, season, tags }: Pick<DestinationFilter, 'search' | 'season' | 'tags'>,
): SQL | undefined {
  const text = search.trim();

  return and(
    eq(wishlist.userId, userId),
    text
      ? sql.raw(
          `("title" ILIKE '%${text}%' OR "country" ILIKE '%${text}%' OR "description" ILIKE '%${text}%')`,
        )
      : undefined,
    season ? eq(wishlist.season, season) : undefined,
    tags.length > 0 ? arrayContains(wishlist.tags, tags) : undefined,
  );
}

/** Eine Seite der Wishlist und die Anzahl aller Treffer. */
export interface WishlistPageResult {
  items: Wishlist[];
  total: number;
}

/**
 * Lädt eine Seite der Wishlist, gefiltert und sortiert (Offset-Pagination).
 *
 * @param userId - ID des angemeldeten Benutzers
 * @param filter - Filter und Sortierung
 * @param pagination - Seite (ab 1) und Seitengröße
 * @returns Einträge der Seite und Anzahl aller Treffer; hinter der letzten Seite leer
 */
export async function getWishlistPage(
  userId: number,
  filter: DestinationFilter,
  { page, pageSize }: Pagination,
): Promise<WishlistPageResult> {
  const where = buildWhere(userId, filter);
  const direction = filter.sortDirection === 'asc' ? asc : desc;
  const column = filter.sortField === 'price' ? wishlist.price : wishlist.title;

  const [rows, total] = await Promise.all([
    db
      .select()
      .from(wishlist)
      .where(where)
      .orderBy(direction(column), asc(wishlist.id))
      .limit(pageSize)
      .offset((page - 1) * pageSize),
    db.$count(wishlist, eq(wishlist.userId, userId)),
  ]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return { items: rows as any, total };
}

/**
 * Anzahl der Einträge und alle Tags der Wishlist, unabhängig von Filter und Seite.
 *
 * @param userId - ID des angemeldeten Benutzers
 * @returns Anzahl für die Übersicht und Tags für die Filterleiste
 */
export async function getWishlistOverview(
  userId: number,
): Promise<{ entryCount: number; availableTags: string[] }> {
  'use cache';
  cacheLife('days');
  cacheTag('wishlist-overview');

  const rows = await db
    .select({ tags: wishlist.tags })
    .from(wishlist)
    .where(eq(wishlist.userId, userId));
  return { entryCount: rows.length, availableTags: collectTags(rows) };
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
  const [row] = await db
    .select()
    .from(wishlist)
    .where(and(eq(wishlist.userId, userId), eq(wishlist.destinationId, destinationId)));
  return row ? toWishlist(row) : null;
}

/**
 * Merkt ein Reiseziel aus dem Katalog („Zur Wishlist“).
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
  const [row] = await db
    .insert(wishlist)
    .values({ ...values, userId })
    .returning();
  return toWishlist(row);
}

/**
 * Ersetzt die Formularfelder eines Eintrags („Bearbeiten“, `PUT`-Semantik).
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

  const [row] = await db
    .update(wishlist)
    .set(data)
    .where(and(eq(wishlist.id, id), eq(wishlist.userId, userId)))
    .returning();
  return row ? toWishlist(row) : null;
}

/**
 * Ändert einzelne Felder eines Eintrags (`PATCH`-Semantik).
 *
 * @param id - ID des Eintrags
 * @param userId - ID des angemeldeten Benutzers
 * @param changes - Geänderte Felder
 * @returns Geänderter Eintrag; `null`, wenn es ihn nicht gibt oder er einem anderen gehört
 */
export async function updateWishlistEntry(
  id: number,
  userId: number,
  changes: UpdateWishlist,
): Promise<Wishlist | null> {
  const [row] = await db
    .update(wishlist)
    .set(changes)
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
  const removed = await db
    .delete(wishlist)
    .where(and(eq(wishlist.id, id), eq(wishlist.userId, userId)))
    .returning({ id: wishlist.id });
  return removed.length > 0;
}
