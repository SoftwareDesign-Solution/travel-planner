/**
 * Anfragen-Service – Tageslimit für das Sprachmodell (KI-Vorschläge).
 *
 * @remarks
 * Ablauf einer Anfrage an `llm`:
 * 1. {@link reserveRequest} trägt sie ein, **bevor** das Modell aufgerufen wird.
 * 2. Klappt schon der Start nicht, nimmt {@link releaseRequest} den Eintrag zurück –
 *    ein Fehler des Anbieters soll niemanden eine Anfrage kosten.
 * 3. Am Ende ergänzt {@link completeRequest} die Dauer.
 *
 * Eine abgebrochene Anfrage zählt mit: Das Modell hat dann schon gearbeitet.
 * „Heute“ ist der Kalendertag in Deutschland, unabhängig von der Zeitzone des Servers.
 *
 * Aktiv ist Drizzle. Die Prisma-Variante steht jeweils auskommentiert darüber
 * (Import: `prisma` aus `@/db/prisma/client`).
 *
 * @workshop next
 * @exercise next/23 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen
 */

/* Imports */
import 'server-only';
import { and, count, eq, gte, sql } from 'drizzle-orm';

import type { SuggestMode, SuggestProvider } from '@/schemas/suggestion.schema';

import { type Database, db } from '@/db/drizzle/client';
import { suggestionRequests } from '@/db/drizzle/schemas/suggestion-requests';
import { users } from '@/db/drizzle/schemas/users';
// import { prisma } from '@/db/prisma/client';
import { getDailyLimit } from '@/lib/ai/daily-limit';

/* Interfaces / Types */

/** Eingetragene Anfrage. */
export interface ReservedRequest {
  id: number;
  /** Verbleibende Anfragen für heute, diese schon abgezogen. */
  remainingToday: number;
}

/* Constants */

/** Zeitzone, in der ein Tag beginnt und endet. */
const TIME_ZONE = 'Europe/Berlin';

/** Beginn des heutigen Tages; berechnet in der Datenbank, damit nur eine Uhr zählt. */
const startOfToday = sql`date_trunc('day', now(), ${TIME_ZONE})`;

/* Functions */

/**
 * Zählt die heutigen Anfragen, wahlweise innerhalb einer Transaktion.
 *
 * @param executor - Drizzle-Client oder Transaktion
 * @param userId - ID des angemeldeten Benutzers
 */
async function countToday(executor: Pick<Database, 'select'>, userId: number): Promise<number> {
  // Prisma kennt keine Zeitzone im Filter, daher als SQL:
  // const [row] = await prisma.$queryRaw<{ count: number }[]>`
  //   SELECT count(*)::int AS count FROM suggestion_requests
  //   WHERE user_id = ${userId} AND created_at >= date_trunc('day', now(), ${TIME_ZONE})`;
  const [row] = await executor
    .select({ count: count() })
    .from(suggestionRequests)
    .where(
      and(eq(suggestionRequests.userId, userId), gte(suggestionRequests.createdAt, startOfToday)),
    );
  return row.count;
}

/**
 * Verbleibende Anfragen an das Sprachmodell für heute.
 *
 * @param userId - ID des angemeldeten Benutzers
 * @returns Anzahl, mindestens `0`
 */
export async function getRemainingRequests(userId: number): Promise<number> {
  return Math.max(0, getDailyLimit() - (await countToday(db, userId)));
}

/**
 * Trägt eine Anfrage ein, sofern das Tageslimit noch nicht erreicht ist.
 *
 * @remarks
 * Zählen und Eintragen sind zwei Schritte: Ohne Sperre könnten zwei gleichzeitige
 * Anfragen beide „noch eine frei“ sehen und beide eintragen. Deshalb sperrt die
 * Transaktion zuerst die Zeile des Benutzers (`FOR UPDATE`); eine zweite Anfrage
 * derselben Person wartet, bis die erste fertig ist. Andere Benutzer betrifft das nicht.
 *
 * @param userId - ID des angemeldeten Benutzers
 * @param request - Provider und Datenquelle
 * @returns Eintrag oder `null`, wenn das Tageslimit erreicht ist
 */
export async function reserveRequest(
  userId: number,
  request: { provider: SuggestProvider; mode: SuggestMode },
): Promise<ReservedRequest | null> {
  const dailyLimit = getDailyLimit();

  // Prisma:
  // return prisma.$transaction(async (tx) => {
  //   await tx.$queryRaw`SELECT id FROM users WHERE id = ${userId} FOR UPDATE`;
  //   … zählen wie in countToday, aber mit tx …
  //   if (used >= dailyLimit) return null;
  //   const { id } = await tx.suggestionRequest.create({ data: { userId, ...request } });
  //   return { id, remainingToday: dailyLimit - used - 1 };
  // });
  return db.transaction(async (tx) => {
    await tx.select({ id: users.id }).from(users).where(eq(users.id, userId)).for('update');

    const used = await countToday(tx, userId);
    if (used >= dailyLimit) return null;

    const [row] = await tx
      .insert(suggestionRequests)
      .values({ userId, ...request })
      .returning({ id: suggestionRequests.id });
    return { id: row.id, remainingToday: dailyLimit - used - 1 };
  });
}

/**
 * Nimmt eine Anfrage zurück, wenn das Modell gar nicht erst geantwortet hat.
 *
 * @param id - ID aus {@link reserveRequest}
 */
export async function releaseRequest(id: number): Promise<void> {
  // Prisma:
  // await prisma.suggestionRequest.deleteMany({ where: { id } });
  await db.delete(suggestionRequests).where(eq(suggestionRequests.id, id));
}

/**
 * Ergänzt die Dauer einer abgeschlossenen Anfrage.
 *
 * @param id - ID aus {@link reserveRequest}
 * @param durationMs - Dauer in Millisekunden
 */
export async function completeRequest(id: number, durationMs: number): Promise<void> {
  // Prisma:
  // await prisma.suggestionRequest.updateMany({
  //   where: { id },
  //   data: { durationMs: Math.round(durationMs) },
  // });
  await db
    .update(suggestionRequests)
    .set({ durationMs: Math.round(durationMs) })
    .where(eq(suggestionRequests.id, id));
}
