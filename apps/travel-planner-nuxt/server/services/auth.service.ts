/**
 * Auth-Service – Benutzer in der Datenbank suchen und anlegen.
 *
 * @remarks
 * Nur der Datenzugriff. Passwort und Sitzung behandeln die Server-Routen unter
 * `server/api/auth/`. Den Passwort-Hash liefert nur `findUserByEmail`.
 *
 * @workshop nuxt
 * @exercise nuxt/11.1 CRUD-Funktionen für die Wishlist implementieren\Wishlist-Service erstellen
 */

/* Imports */
import { eq } from 'drizzle-orm';

import type { PublicUser } from '#shared/schemas/user.schema';

import { users } from '../db/drizzle/schemas/users';
import { db } from '../utils/db';
/** @exercise-begin nuxt/14.2 Registrierung und Anmeldung implementieren\Konto registrieren */
/** @solution-start */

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

/** @solution-end */
/** @exercise-end */

/* Functions */

/** Spalten eines `PublicUser`, ohne Passwort-Hash. */
const publicColumns = {
  id: users.id,
  firstName: users.firstName,
  lastName: users.lastName,
  email: users.email,
};

/** @exercise-begin nuxt/17.1 Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen\Wishlist absichern */
/** @solution-start */
/** @solution-end */
/** @exercise-starter
// Vorläufig arbeiten alle mit dem Testkonto aus dem Seed
const TEST_USER_EMAIL = 'anna@example.com';

// Liefert das Testkonto Anna; Aufgabe 17 ersetzt die Funktion durch die echte Sitzung
export async function getTestUser(): Promise<PublicUser> {
  const [row] = await db.select(publicColumns).from(users).where(eq(users.email, TEST_USER_EMAIL));
  if (!row) throw new Error('Das Testkonto fehlt. Bitte pnpm db:seed ausführen.');
  return row;
}
*/
/** @exercise-end */
/** @exercise-begin nuxt/14.3 Registrierung und Anmeldung implementieren\Mit E-Mail und Passwort anmelden */
/** @solution-start */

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
/** @solution-end */
/** @exercise-end */
/** @exercise-begin nuxt/25.1 Suchkomponente automatisiert testen\Suchfunktion testen */
/** @solution-start */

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
/** @solution-end */
/** @exercise-end */
/** @exercise-begin nuxt/14.2 Registrierung und Anmeldung implementieren\Konto registrieren */
/** @solution-start */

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
/** @solution-end */
/** @exercise-end */
