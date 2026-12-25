/**
 * GET /api/suggestions – was das Panel beim Öffnen braucht.
 *
 * @remarks
 * Verfügbare Provider, Restlimit, Reisezeitraum, häufigste Typen und gemerkte Ziele
 * (`suggestInfoSchema`). Die Vorschläge selbst liefert `index.post.ts`.
 */

/* Imports */
import { defineHandler } from 'nuxt/server';

import { getSuggestInfo } from '../../services/suggestion.service';

/* Handler */
export default defineHandler(async (event) => {
  const { user } = await requireUserSession(event);
  return getSuggestInfo(user.id);
});
