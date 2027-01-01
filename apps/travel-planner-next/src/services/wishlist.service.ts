/**
 * Wishlist-Service – persönliche Wishlist-Einträge lesen und ändern.
 *
 * @remarks
 * Server Components lesen darüber, Server Actions schreiben darüber. Jede
 * Funktion bekommt die `userId` des angemeldeten Benutzers (aus der Sitzung,
 * nie aus dem Formular) und filtert danach: Fremde Einträge sind schlicht
 * „nicht gefunden“ (`null` bzw. `false`) – wie die `600`-Regel von
 * json-server-auth in React und Vue.
 *
 * Ein Wishlist-Eintrag ist eine Kopie der Kartendaten. Einträge aus dem Katalog
 * behalten `destinationId`, `slug` und `details`; eigene Einträge („Ziel
 * hinzufügen“) haben sie nicht. Bearbeiten ersetzt alle Formularfelder
 * (`PUT`-Semantik), damit geleerte optionale Felder wirklich entfallen.
 *
 * Aktiv ist Drizzle. Die Prisma-Variante steht jeweils auskommentiert darüber
 * (Import: `prisma` aus `@/db/prisma/client`).
 *
 * @workshop next
 * @exercise next/10.1 CRUD-Funktionen für die Wishlist implementieren\Wishlist-Service erstellen
 */

/* Imports */
import 'server-only';
/** @exercise-begin next/21 Filterung der Wishlist mit einem KI-Agenten auf den Server verlagern */
/** @solution-start */
/** @exercise-begin next/23 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen */
/** @solution-start */
import { and, arrayContains, asc, desc, eq, ilike, isNull, or, type SQL } from 'drizzle-orm';
/** @solution-end */
/** @exercise-starter
import { and, arrayContains, asc, desc, eq, ilike, or, type SQL } from 'drizzle-orm';
*/
/** @exercise-end */
/** @solution-end */
/** @exercise-starter
import { and, asc, eq } from 'drizzle-orm';
*/
/** @exercise-end */
import { createSelectSchema } from 'drizzle-zod';
/** @exercise-begin next/12.3 Wishlist nach Änderungen aktualisieren\Wishlist gezielt aktualisieren */
/** @solution-start */
import { cacheTag } from 'next/cache';
/** @solution-end */
/** @exercise-end */

/** @exercise-begin next/21 Filterung der Wishlist mit einem KI-Agenten auf den Server verlagern */
/** @solution-start */
import type { DestinationFilter } from '@/schemas/destination-filter.schema';
/** @solution-end */
/** @exercise-end */
import type { Destination } from '@/schemas/destination.schema';
/** @exercise-begin next/11.1 Formular für eigene Ziele mit Validierung erstellen\Eigenes Ziel anlegen */
/** @solution-start */
import type {
  CreateWishlist,
  UpdateWishlist,
  Wishlist,
  WishlistFormValues,
} from '@/schemas/wishlist.schema';
/** @solution-end */
/** @exercise-starter
import type { CreateWishlist, Wishlist } from '@/schemas/wishlist.schema';
*/
/** @exercise-end */
/** @exercise-begin next/21 Filterung der Wishlist mit einem KI-Agenten auf den Server verlagern */
/** @solution-start */
import type { Pagination } from '@/utils/pagination-params';
/** @solution-end */
/** @exercise-end */

import { db } from '@/db/drizzle/client';
import { wishlist } from '@/db/drizzle/schemas/wishlist';
/** @exercise-begin next/23 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen */
/** @solution-start */
import { wishlistDetailsSchema } from '@/schemas/destination-details.schema';
import { seasonSchema } from '@/schemas/destination.schema';
/** @solution-end */
/** @exercise-starter
import { destinationDetailsSchema, seasonSchema } from '@/schemas/destination.schema';
*/
/** @exercise-end */
/** @exercise-begin next/21 Filterung der Wishlist mit einem KI-Agenten auf den Server verlagern */
/** @solution-start */
import { collectTags } from '@/utils/filter-destinations';
/** @solution-end */
/** @exercise-end */

import { getDestinationById } from './destination.service';

/* Schemas */

/** Zeile der Tabelle `wishlist`, aus der Drizzle-Tabelle erzeugt. */
export const wishlistRowSchema = createSelectSchema(wishlist, {
  season: seasonSchema,
  /** @exercise-begin next/23 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen */
  /** @solution-start */
  details: wishlistDetailsSchema.nullable(),
  /** @solution-end */
  /** @exercise-starter
  details: destinationDetailsSchema.nullable(),
  */
  /** @exercise-end */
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
  /** @exercise-begin next/12.3 Wishlist nach Änderungen aktualisieren\Wishlist gezielt aktualisieren */
  /** @solution-start */
  'use cache';
  // Die Benutzer-ID gehört zum Cache-Schlüssel: Jeder bekommt nur seine eigene Wishlist
  cacheTag(`wishlist:${userId}`);

  /** @solution-end */
  /** @exercise-end */
  // Prisma:
  // const rows = await prisma.wishlist.findMany({ where: { userId }, orderBy: { id: 'asc' } });
  const rows = await db
    .select()
    .from(wishlist)
    .where(eq(wishlist.userId, userId))
    .orderBy(asc(wishlist.id));
  return rows.map(toWishlist);
}

/** @exercise-begin next/21 Filterung der Wishlist mit einem KI-Agenten auf den Server verlagern */
/** @solution-start */
/**
 * Übersetzt Suche, Saison und Tags in eine Bedingung für die Datenbank.
 *
 * @remarks
 * Gleiche Regeln wie `filterDestinations`: Der Suchtext darf in Titel, Land oder
 * Beschreibung stehen, ein Eintrag muss alle gewählten Tags haben. Die `userId`
 * ist immer Teil der Bedingung, fremde Einträge kommen nie zurück.
 *
 * @param userId - ID des angemeldeten Benutzers
 * @param filter - Filterzustand; die Sortierung spielt hier keine Rolle
 * @returns Bedingung für `where`
 */
export function buildWhere(
  userId: number,
  { search, season, tags }: Pick<DestinationFilter, 'search' | 'season' | 'tags'>,
): SQL | undefined {
  // %, _ und \ sind in LIKE Sonderzeichen; im Suchtext stehen sie für sich selbst
  const text = search.trim().replace(/[\\%_]/g, '\\$&');
  const pattern = `%${text}%`;

  return and(
    eq(wishlist.userId, userId),
    text
      ? or(
          ilike(wishlist.title, pattern),
          ilike(wishlist.country, pattern),
          ilike(wishlist.description, pattern),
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
 * @remarks
 * Die Datenbank liefert nur die Zeilen der Seite (`LIMIT`/`OFFSET`), eine zweite
 * Abfrage zählt die Treffer. Bei gleichem Titel oder Preis entscheidet die ID –
 * sonst wäre die Reihenfolge offen und ein Eintrag könnte auf zwei Seiten stehen.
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
    db.$count(wishlist, where),
  ]);
  return { items: rows.map(toWishlist), total };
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
  const rows = await db
    .select({ tags: wishlist.tags })
    .from(wishlist)
    .where(eq(wishlist.userId, userId));
  return { entryCount: rows.length, availableTags: collectTags(rows) };
}

/** @solution-end */
/** @exercise-end */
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

/** @exercise-begin next/23 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen */
/** @solution-start */
/**
 * Sucht ein eigenes Ziel aus den KI-Vorschlägen für die Detailseite (Phase 11a).
 *
 * @param slug - URL-Kennung, z. B. `rom-it`
 * @param userId - ID des angemeldeten Benutzers
 * @returns Eintrag oder `null`; bei mehreren gleichen Zielen das zuletzt gespeicherte
 */
export async function findWishlistEntryBySlug(
  slug: string,
  userId: number,
): Promise<Wishlist | null> {
  // Prisma:
  // const row = await prisma.wishlist.findFirst({
  //   where: { slug, userId, destinationId: null },
  //   orderBy: { id: 'desc' },
  // });
  const [row] = await db
    .select()
    .from(wishlist)
    .where(
      and(eq(wishlist.slug, slug), eq(wishlist.userId, userId), isNull(wishlist.destinationId)),
    )
    .orderBy(desc(wishlist.id))
    .limit(1);
  return row ? toWishlist(row) : null;
}

/** @solution-end */
/** @exercise-end */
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

/** @exercise-begin next/11.1 Formular für eigene Ziele mit Validierung erstellen\Eigenes Ziel anlegen */
/** @solution-start */
/**
 * Legt einen eigenen Eintrag ohne Katalog-Bezug an („Ziel hinzufügen“).
 *
 * @param values - Geprüfte Formularwerte (`wishlistFormSchema`)
 * @param userId - ID des angemeldeten Benutzers
 * @param extras - Slug und Zusatzinformationen der KI; fehlen bei selbst angelegten Zielen
 * @returns Der angelegte Eintrag
 */
export async function createOwnWishlistEntry(
  values: WishlistFormValues,
  userId: number,
  /** @exercise-begin next/23 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen */
  /** @solution-start */
  extras?: Pick<Wishlist, 'slug' | 'details'>,
  /** @solution-end */
  /** @exercise-end */
): Promise<Wishlist> {
  // Prisma:
  // const row = await prisma.wishlist.create({
  //   data: { ...values, userId, ...extras, details: extras?.details as Prisma.InputJsonValue },
  // });
  const [row] = await db
    .insert(wishlist)
    /** @exercise-begin next/23 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen */
    /** @solution-start */
    .values({ ...values, userId, ...extras })
    /** @solution-end */
    /** @exercise-starter
    .values({ ...values, userId })
    */
    /** @exercise-end */
    .returning();
  return toWishlist(row);
}

/** @solution-end */
/** @exercise-end */
/** @exercise-begin next/11.2 Formular für eigene Ziele mit Validierung erstellen\Einträge bearbeiten */
/** @solution-start */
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

/** @solution-end */
/** @exercise-end */
/** @exercise-begin next/11.2 Formular für eigene Ziele mit Validierung erstellen\Einträge bearbeiten */
/** @solution-start */
/**
 * Ändert einzelne Felder eines Eintrags (`PATCH`-Semantik).
 *
 * @remarks
 * Nur für echte Teil-Änderungen, z. B. „nur den Preis anpassen“. Felder mit
 * `undefined` bleiben unverändert – zum Bearbeiten im Formular daher
 * {@link replaceWishlistEntry} verwenden.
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
  // Prisma:
  // const { details, ...rest } = changes;
  // const data = { ...rest, ...(details && { details: details as Prisma.InputJsonValue }) };
  // const { count } = await prisma.wishlist.updateMany({ where: { id, userId }, data });
  // const row = count ? await prisma.wishlist.findUnique({ where: { id } }) : null;
  const [row] = await db
    .update(wishlist)
    .set(changes)
    .where(and(eq(wishlist.id, id), eq(wishlist.userId, userId)))
    .returning();
  return row ? toWishlist(row) : null;
}

/** @solution-end */
/** @exercise-end */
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
