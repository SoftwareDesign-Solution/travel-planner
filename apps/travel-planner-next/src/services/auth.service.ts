/**
 * Auth-Service – Benutzer in der Datenbank suchen und anlegen.
 *
 * @remarks
 * Nur der Datenzugriff: Passwort hashen und prüfen sowie die Sitzung (Cookie)
 * übernehmen die Server Actions mit `lib/session.ts` (Phase 8). Nach außen
 * geht nie der Passwort-Hash – {@link findUserByEmail} liefert ihn nur für die
 * Anmeldung, alle anderen Funktionen einen `PublicUser`.
 *
 * Aktiv ist Drizzle. Die Prisma-Variante steht jeweils auskommentiert darüber
 * (Import: `prisma` aus `@/db/prisma/client`).
 *
 * @workshop next
 * @exercise next/14.1 Login und Registrierung implementieren\Registrierung
 */

/* Imports */
import 'server-only';
import { eq } from 'drizzle-orm';

import type { PublicUser } from '@/schemas/user.schema';

import { db } from '@/db/drizzle/client';
import { users } from '@/db/drizzle/schemas/users';
// import { Prisma } from '@/db/prisma/generated/client';
// import { prisma } from '@/db/prisma/client';

/* Interfaces / Types */

/** Benutzer mit Passwort-Hash – nur für die Anmeldung, nie an den Client. */
export interface UserWithPasswordHash extends PublicUser {
  passwordHash: string;
}

/** Daten für einen neuen Benutzer; das Passwort ist bereits gehasht. */
export interface CreateUserInput {
  firstName: string;
  lastName: string;
  email: string;
  passwordHash: string;
}

/* Functions */

/** Spalten eines `PublicUser`, ohne Passwort-Hash. */
const publicColumns = {
  id: users.id,
  firstName: users.firstName,
  lastName: users.lastName,
  email: users.email,
};

/**
 * Sucht einen Benutzer anhand seiner E-Mail (Anmeldung).
 *
 * @param email - E-Mail-Adresse; wird klein geschrieben verglichen
 * @returns Benutzer mit Passwort-Hash oder `null`
 */
export async function findUserByEmail(email: string): Promise<UserWithPasswordHash | null> {
  // Prisma:
  // const row = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  // return row;
  const [row] = await db.select().from(users).where(eq(users.email, email.toLowerCase()));
  return row ?? null;
}

/**
 * Lädt einen Benutzer anhand seiner ID, z. B. für die aktuelle Sitzung.
 *
 * @param id - ID des Benutzers
 * @returns Benutzer ohne Passwort-Hash oder `null`
 */
export async function findUserById(id: number): Promise<PublicUser | null> {
  // Prisma:
  // return prisma.user.findUnique({
  //   where: { id },
  //   select: { id: true, firstName: true, lastName: true, email: true },
  // });
  const [row] = await db.select(publicColumns).from(users).where(eq(users.id, id));
  return row ?? null;
}

/**
 * Legt einen neuen Benutzer an (Registrierung).
 *
 * @param input - Name, E-Mail und bereits gehashtes Passwort
 * @returns Neuer Benutzer ohne Passwort-Hash; `null`, wenn die E-Mail schon vergeben ist
 */
export async function createUser(input: CreateUserInput): Promise<PublicUser | null> {
  const data = { ...input, email: input.email.toLowerCase() };

  // Prisma (P2002 = Unique-Einschränkung verletzt, hier: E-Mail vergeben):
  // try {
  //   return await prisma.user.create({
  //     data,
  //     select: { id: true, firstName: true, lastName: true, email: true },
  //   });
  // } catch (error) {
  //   if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') return null;
  //   throw error;
  // }
  const [row] = await db
    .insert(users)
    .values(data)
    .onConflictDoNothing({ target: users.email })
    .returning(publicColumns);
  return row ?? null;
}
