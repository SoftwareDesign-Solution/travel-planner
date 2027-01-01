/**
 * Reisezeitraum-Service – gewünschten Reisezeitraum eines Benutzers lesen und speichern.
 *
 * @remarks
 * Der Zeitraum steht in zwei Spalten der Tabelle `users`. Er gehört nicht zu
 * `PublicUser`: Nur die Wishlist-Seite und die KI-Vorschläge brauchen ihn,
 * Header und Sitzung nicht. Wie in den anderen Services kommt die `userId` immer
 * aus der Sitzung, nie vom Client.
 *
 * Aktiv ist Drizzle. Die Prisma-Variante steht jeweils auskommentiert darüber
 * (Import: `prisma` aus `@/db/prisma/client`).
 *
 * @workshop next
 * @exercise next/23 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen
 */

/* Imports */
import 'server-only';
import { eq } from 'drizzle-orm';

import type { TravelPeriod } from '@/schemas/travel-period.schema';

import { db } from '@/db/drizzle/client';
import { users } from '@/db/drizzle/schemas/users';
// import { prisma } from '@/db/prisma/client';
import { travelPeriodSchema } from '@/schemas/travel-period.schema';

/* Functions */

// Prisma: Datumswerte kommen als Date (Spaltentyp @db.Date) und müssen in Text umgewandelt werden
// const toIsoDay = (date: Date | null | undefined) => date?.toISOString().slice(0, 10) ?? null;

/**
 * Lädt den Reisezeitraum eines Benutzers.
 *
 * @param userId - ID des angemeldeten Benutzers
 * @returns Zeitraum oder `null`, wenn keiner festgelegt ist
 */
export async function getTravelPeriod(userId: number): Promise<TravelPeriod | null> {
  // Prisma:
  // const user = await prisma.user.findUnique({
  //   where: { id: userId },
  //   select: { travelStartDate: true, travelEndDate: true },
  // });
  // const row = {
  //   startDate: toIsoDay(user?.travelStartDate),
  //   endDate: toIsoDay(user?.travelEndDate),
  // };
  const [row] = await db
    .select({ startDate: users.travelStartDate, endDate: users.travelEndDate })
    .from(users)
    .where(eq(users.id, userId));
  return row?.startDate && row.endDate ? travelPeriodSchema.parse(row) : null;
}

/**
 * Speichert den Reisezeitraum eines Benutzers oder entfernt ihn.
 *
 * @param userId - ID des angemeldeten Benutzers
 * @param period - Geprüfter Zeitraum; `null` entfernt ihn
 */
export async function saveTravelPeriod(userId: number, period: TravelPeriod | null): Promise<void> {
  // Prisma:
  // await prisma.user.update({
  //   where: { id: userId },
  //   data: {
  //     travelStartDate: period && new Date(period.startDate),
  //     travelEndDate: period && new Date(period.endDate),
  //   },
  // });
  await db
    .update(users)
    .set({
      travelStartDate: period?.startDate ?? null,
      travelEndDate: period?.endDate ?? null,
    })
    .where(eq(users.id, userId));
}
