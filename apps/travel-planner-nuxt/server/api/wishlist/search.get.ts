/**
 * GET /api/wishlist/search – Wishlist durchsuchen, eine Seite je Anfrage.
 *
 * @remarks
 * Suchtext, Saison, Tags und Sortierung kommen als Suchparameter
 * (`?search=see&season=Sommer`), dieselben wie in der Adresse der Seite.
 * `getValidatedQuery` prüft sie mit dem Zod-Schema und lehnt ungültige Werte mit
 * `400` ab. `page` und `pageSize` sind nachsichtiger: Ungültige Werte werden zum
 * Standardwert, weil sie oft von Hand in der Adresse geändert werden.
 *
 * Eigene Route neben `GET /api/wishlist`: Die liefert die ganze Liste für Zähler,
 * Tag-Auswahl und Katalog, diese hier nur eine Seite und die Anzahl der Treffer.
 */

/* Imports */
import { defineHandler, getValidatedQuery } from 'nuxt/server';

import { wishlistSearchSchema } from '#shared/schemas/wishlist-search.schema';
import { paginationSchema } from '#shared/utils/pagination-params';

import { searchWishlist } from '../../services/wishlist.service';

/* Handler */
export default defineHandler(async (event) => {
  const { user } = await requireUserSession(event);
  const filter = await getValidatedQuery(event, wishlistSearchSchema);
  const pagination = await getValidatedQuery(event, paginationSchema);
  const { items, total } = await searchWishlist(user.id, filter, pagination);
  return { items, total, ...pagination };
});
