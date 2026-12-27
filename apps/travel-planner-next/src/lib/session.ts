/**
 * Sitzung – Anmeldung im verschlüsselten Cookie lesen, setzen und beenden.
 *
 * @remarks
 * Selbst geschrieben statt einer Bibliothek, damit im Workshop sichtbar wird,
 * was eine Sitzung ausmacht (gleicher Mechanismus wie in Nuxt mit `useSession`):
 * - Das Cookie enthält nur `userId` und `expiresAt`, verschlüsselt mit
 *   `SESSION_SECRET` ({@link encryptSession}).
 * - `httpOnly`: JavaScript im Browser kann es nicht lesen (Schutz bei XSS).
 * - `secure` in der Produktion: nur über HTTPS.
 * - `sameSite: 'lax'`: wird bei Formular-Posts von fremden Seiten nicht
 *   mitgeschickt (Schutz vor CSRF); Server Actions prüfen zusätzlich den Origin.
 * - „Angemeldet bleiben“: mit `expires` ein dauerhaftes Cookie, sonst ein
 *   Sitzungs-Cookie, das beim Schließen des Browsers verschwindet
 *   (React: `localStorage` bzw. `sessionStorage`).
 *
 * Cookies setzen und löschen dürfen nur Server Actions und Route Handlers;
 * lesen geht auch in Server Components.
 */

/* Imports */
import 'server-only';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { cache } from 'react';

import type { PublicUser } from '@/schemas/user.schema';

import { findUserById } from '@/services/auth.service';

import { decryptSession, encryptSession, type SessionPayload } from './session-crypto';

/* Constants */

/** Name des Cookies. */
export const SESSION_COOKIE = 'travel_planner_session';

/** Gültigkeit einer Sitzung: 7 Tage. */
export const SESSION_DURATION_MS = 7 * 24 * 60 * 60 * 1000;

/* Functions */

/** Geheimnis aus der Umgebung; ohne es gibt es keine Anmeldung. */
function getSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret) {
    throw new Error('SESSION_SECRET fehlt – siehe apps/travel-planner-next/.env.example');
  }
  return secret;
}

/**
 * Startet eine Sitzung, z. B. nach Login oder Registrierung (nur in Server Actions).
 *
 * @param userId - ID des angemeldeten Benutzers
 * @param options - `remember`: Cookie über das Schließen des Browsers hinaus behalten
 */
export async function createSession(
  userId: number,
  { remember = false }: { remember?: boolean } = {},
): Promise<void> {
  const expiresAt = Date.now() + SESSION_DURATION_MS;
  const cookieStore = await cookies();

  cookieStore.set(SESSION_COOKIE, encryptSession({ userId, expiresAt }, getSecret()), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    // Ohne expires ein Sitzungs-Cookie; der Ablauf steht trotzdem im Inhalt
    ...(remember && { expires: new Date(expiresAt) }),
  });
}

/**
 * Beendet die Sitzung („Abmelden“, nur in Server Actions).
 */
export async function deleteSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}

/**
 * Liest die Sitzung aus dem Cookie.
 *
 * @returns Inhalt der Sitzung oder `null`, wenn niemand angemeldet ist
 */
export const getSession = cache(async (): Promise<SessionPayload | null> => {
  const cookieStore = await cookies();
  return decryptSession(cookieStore.get(SESSION_COOKIE)?.value, getSecret());
});

/**
 * Liefert den angemeldeten Benutzer, frisch aus der Datenbank.
 *
 * @remarks
 * Mit `cache` je Anfrage nur einmal – Header, Seite und Actions können es
 * beliebig oft aufrufen. Gibt es den Benutzer nicht mehr, gilt die Sitzung als
 * ungültig.
 *
 * @returns Benutzer ohne Passwort-Hash oder `null`
 */
export const getCurrentUser = cache(async (): Promise<PublicUser | null> => {
  const session = await getSession();
  return session ? findUserById(session.userId) : null;
});

/** Geprüfte Sitzung: ID und Daten des angemeldeten Benutzers. */
export interface VerifiedSession {
  userId: number;
  user: PublicUser;
}

/**
 * Verlangt eine Anmeldung, z. B. in geschützten Seiten oder in Server Actions.
 *
 * @remarks
 * Name wie im Data Access Layer der Next.js-Doku (`verifySession`). Anders als
 * dort prüft die Funktion auch, ob es den Benutzer noch gibt (`getCurrentUser`).
 * Services bekommen die `userId` aus dieser Prüfung, nie aus Formular oder URL.
 * Bis 27.12.2026 hieß die Funktion `requireUser` und lieferte nur den Benutzer.
 *
 * @param redirectTo - Seite, auf die nach dem Login zurückgeleitet wird (React: `state.from`)
 * @returns Geprüfte Sitzung; ohne Anmeldung leitet die Funktion zum Login weiter
 */
export async function verifySession(redirectTo?: string): Promise<VerifiedSession> {
  const user = await getCurrentUser();
  if (!user) {
    redirect(redirectTo ? `/login?redirect=${encodeURIComponent(redirectTo)}` : '/login');
  }
  return { userId: user.id, user };
}
