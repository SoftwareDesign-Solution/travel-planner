/**
 * GET /api/auth/me – der angemeldete Benutzer.
 *
 * @remarks
 * `requireUserSession` antwortet ohne gültige Sitzung mit `401`. Der Browser
 * liest die Sitzung meist über `useUserSession()` (eingebaute Route
 * `GET /api/_auth/session`); diese Route bleibt als ausdrücklicher Endpunkt im
 * Auth-Vertrag, z. B. für Tests oder andere Clients.
 *
 * @workshop nuxt
 * @exercise nuxt/15.1 Benutzerbezogene Navigation und Abmeldung erstellen\Navigation anpassen
 */

/* Imports */
import { defineHandler } from 'nuxt/server';

/* Handler */
export default defineHandler(async (event) => {
  const { user } = await requireUserSession(event);
  return user;
});
