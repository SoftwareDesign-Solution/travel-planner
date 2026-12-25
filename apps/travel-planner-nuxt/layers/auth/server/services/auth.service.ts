/**
 * Auth-Service – Benutzer in der Datenbank suchen und anlegen.
 *
 * @remarks
 * Nur der Datenzugriff: Passwort hashen und prüfen sowie die Sitzung (Cookie)
 * übernehmen die Server-Routen unter `server/api/auth/` (Phase 8). Nach außen
 * geht nie der Passwort-Hash – {@link findUserByEmail} liefert ihn nur für die
 * Anmeldung, alle anderen Funktionen einen `PublicUser`.
 *
 * Aktiv ist Drizzle. Die Prisma-Variante steht jeweils auskommentiert darüber
 * (Import: `db as prisma` aus `../db/prisma/client`).
 *
 * Vor Phase 11b: `server/services/auth.service.ts`.
 */

// import 'server-only'; – nicht nötig, Code in server/ landet nie im Browser

/* Imports */
import { eq } from 'drizzle-orm';

// Vorher: `#shared` zeigt immer auf die App, nie auf den Layer (Phase 11b)
// import type { PublicUser } from '#shared/schemas/user.schema';
import type { PublicUser } from '#layers/auth/shared/schemas/user.schema';

// Vorher: feste Pfade in der App. `db` und `users` liefert weiterhin die App, jetzt als
// automatische Importe aus ihrem `server/utils/db.ts` (Phase 11b)
// import { users } from '../db/drizzle/schemas/users';
// import { db } from '../utils/db';
// import { Prisma } from '../db/prisma/generated/client';
// import { db as prisma } from '../db/prisma/client';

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
  // const row = await prisma().user.findUnique({ where: { email: email.toLowerCase() } });
  // return row;
  const [row] = await db().select().from(users).where(eq(users.email, email.toLowerCase()));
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
  // return prisma().user.findUnique({
  //   where: { id },
  //   select: { id: true, firstName: true, lastName: true, email: true },
  // });
  const [row] = await db().select(publicColumns).from(users).where(eq(users.id, id));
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
  //   return await prisma().user.create({
  //     data,
  //     select: { id: true, firstName: true, lastName: true, email: true },
  //   });
  // } catch (error) {
  //   if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') return null;
  //   throw error;
  // }
  const [row] = await db()
    .insert(users)
    .values(data)
    .onConflictDoNothing({ target: users.email })
    .returning(publicColumns);
  return row ?? null;
}
