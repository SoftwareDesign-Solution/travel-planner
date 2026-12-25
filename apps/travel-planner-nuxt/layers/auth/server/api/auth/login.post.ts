/**
 * POST /api/auth/login – mit E-Mail und Passwort anmelden.
 *
 * @remarks
 * Prüft die Eingaben mit `loginSchema`, sucht den Benutzer und vergleicht das
 * Passwort mit `verifyPassword` von nuxt-auth-utils. Unbekannte E-Mail und
 * falsches Passwort ergeben dieselbe Antwort (`401`), damit sich nicht
 * herausfinden lässt, welche Adressen registriert sind. Bei unbekannter E-Mail
 * wird trotzdem ein Hash geprüft, damit die Antwortzeit nichts verrät.
 *
 * In der Sitzung steht der öffentliche Benutzer ohne Passwort-Hash
 * (`shared/types/auth.d.ts`).
 *
 * Vor Phase 11b: `server/api/auth/login.post.ts`.
 */

/* Imports */
import { createError, defineHandler } from 'nuxt/server';
// Vorher: `#shared` zeigt immer auf die App, nie auf den Layer (Phase 11b)
// import { loginSchema } from '#shared/schemas/auth.schema';
import { loginSchema } from '#layers/auth/shared/schemas/auth.schema';

import { findUserByEmail } from '../../services/auth.service';

/* Constants */

const INVALID_CREDENTIALS = 'E-Mail oder Passwort ist falsch.';

/** Hash eines Zufallspassworts für den Zeitausgleich bei unbekannter E-Mail. */
let dummyHash: Promise<string> | undefined;

/* Functions */

/** `verifyPassword`, das bei einem fremden Hash-Format (z. B. aus Next.js) `false` liefert. */
async function passwordMatches(hash: string, password: string): Promise<boolean> {
  try {
    return await verifyPassword(hash, password);
  } catch {
    return false;
  }
}

/* Handler */
export default defineHandler(async (event) => {
  const { email, password } = await readValidatedForm(event, loginSchema);
  const user = await findUserByEmail(email);

  if (!user) {
    dummyHash ??= hashPassword(crypto.randomUUID());
    await passwordMatches(await dummyHash, password);
    throw createError({ status: 401, message: INVALID_CREDENTIALS });
  }
  if (!(await passwordMatches(user.passwordHash, password))) {
    throw createError({ status: 401, message: INVALID_CREDENTIALS });
  }

  const { passwordHash: _passwordHash, ...publicUser } = user;
  await setUserSession(event, { user: publicUser });
  return publicUser;
});
