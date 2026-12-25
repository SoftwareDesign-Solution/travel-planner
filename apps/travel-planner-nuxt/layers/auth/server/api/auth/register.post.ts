/**
 * POST /api/auth/register – Konto anlegen und direkt anmelden.
 *
 * @remarks
 * Prüft die Eingaben mit `registerSchema`, hasht das Passwort mit
 * `hashPassword` von nuxt-auth-utils (scrypt) und legt den Benutzer an. Ist die
 * E-Mail vergeben, antwortet die Route mit `409`. Danach startet
 * `setUserSession` die Sitzung im verschlüsselten Cookie; der Browser liest sie
 * mit `useUserSession().fetch()`. Erfolg: `201` mit dem neuen Benutzer.
 *
 * Nuxt und Next.js teilen die Datenbank, die Anmeldung aber nicht: Konten
 * beider Apps nutzen verschiedene Hash-Formate und funktionieren nur in der
 * App, in der sie angelegt wurden.
 *
 * Vor Phase 11b: `server/api/auth/register.post.ts`.
 */

/* Imports */
import { createError, defineHandler, setResponseStatus } from 'nuxt/server';
// Vorher: `#shared` zeigt immer auf die App, nie auf den Layer (Phase 11b)
// import { registerSchema } from '#shared/schemas/auth.schema';
import { registerSchema } from '#layers/auth/shared/schemas/auth.schema';

import { createUser } from '../../services/auth.service';

/* Handler */
export default defineHandler(async (event) => {
  const { firstName, lastName, email, password } = await readValidatedForm(event, registerSchema);

  const user = await createUser({
    firstName,
    lastName,
    email,
    passwordHash: await hashPassword(password),
  });
  if (!user) {
    throw createError({
      status: 409,
      message: 'Für diese E-Mail-Adresse gibt es bereits ein Konto.',
    });
  }

  await setUserSession(event, { user });
  setResponseStatus(event, 201);
  return user;
});
