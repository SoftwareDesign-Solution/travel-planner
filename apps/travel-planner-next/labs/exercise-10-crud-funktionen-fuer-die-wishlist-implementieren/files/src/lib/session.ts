/** Session – vorläufig arbeitet jeder mit dem Testkonto. */

/* Imports */
import 'server-only';
import { eq } from 'drizzle-orm';
import { cache } from 'react';

import { db } from '@/db/drizzle/client';
import { users } from '@/db/drizzle/schemas/users';

// Vorläufig: Alle arbeiten mit dem Testkonto aus dem Seed.
// In Aufgabe 15 ersetzen Sie den Inhalt dieser Datei durch eine echte Session.
const TEST_USER_EMAIL = 'anna@example.com';

// Benutzer ohne Passwort-Hash
export interface PublicUser {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
}

// Geprüfte Session: ID und Daten des angemeldeten Benutzers
export interface VerifiedSession {
  userId: number;
  user: PublicUser;
}

// Angemeldeter Benutzer oder null; je Anfrage nur eine Abfrage
export const getCurrentUser = cache(async (): Promise<PublicUser | null> => {
  const [user] = await db
    .select({
      id: users.id,
      firstName: users.firstName,
      lastName: users.lastName,
      email: users.email,
    })
    .from(users)
    .where(eq(users.email, TEST_USER_EMAIL));
  return user ?? null;
});

// Verlangt eine Anmeldung
export async function verifySession(): Promise<VerifiedSession> {
  const user = await getCurrentUser();
  if (!user) throw new Error('Das Testkonto fehlt. Bitte pnpm db:seed ausführen.');
  return { userId: user.id, user };
}
