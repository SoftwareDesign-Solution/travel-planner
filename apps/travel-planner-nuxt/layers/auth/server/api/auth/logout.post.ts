/**
 * POST /api/auth/logout – abmelden.
 *
 * @remarks
 * Löscht die Sitzung mit `clearUserSession`. Der Browser nutzt meist
 * `useUserSession().clear()`; das ruft die eingebaute Route von nuxt-auth-utils
 * (`DELETE /api/_auth/session`) auf und macht dasselbe. Diese Route bleibt als
 * ausdrücklicher Endpunkt im Auth-Vertrag, z. B. für Tests oder andere Clients.
 *
 * Vor Phase 11b: `server/api/auth/logout.post.ts`.
 */

/* Imports */
import { defineHandler } from 'nuxt/server';

/* Handler */
export default defineHandler(async (event) => {
  await clearUserSession(event);
  return { loggedOut: true };
});
