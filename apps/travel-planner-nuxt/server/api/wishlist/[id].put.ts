/**
 * PUT /api/wishlist/:id – einen eigenen Eintrag ändern (folgt mit Phase 10).
 *
 * @remarks
 * Bis zum Bearbeiten-Formular antwortet die Route mit `501`. Dann prüft sie
 * den Body mit `wishlistFormSchema` und speichert über `replaceWishlistEntry`.
 */

/* Handler */
export default defineEventHandler(async (event) => {
  await requireUserSession(event);
  throw createError({ statusCode: 501, statusMessage: 'Bearbeiten folgt.' });
});
