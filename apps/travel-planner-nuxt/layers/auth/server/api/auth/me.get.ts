/**
 * GET /api/auth/me – der angemeldete Benutzer.
 *
 * @remarks
 * `requireUserSession` antwortet ohne gültige Sitzung mit `401`. Der Browser
 * liest die Sitzung meist über `useUserSession()` (eingebaute Route
 * `GET /api/_auth/session`); diese Route bleibt als ausdrücklicher Endpunkt im
 * Auth-Vertrag, z. B. für Tests oder andere Clients.
 *
 * Vor Phase 11b: `server/api/auth/me.get.ts`.
 */

/* Handler */
export default defineEventHandler(async (event) => {
  const { user } = await requireUserSession(event);
  return user;
});
