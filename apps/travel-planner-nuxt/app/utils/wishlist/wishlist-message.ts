/**
 * Wishlist-Meldungen – Texte nach dem Merken eines Reiseziels.
 */

/* Functions */

/**
 * Liefert die Bestätigung nach dem Merken.
 *
 * @param title - Name des Reiseziels, z. B. „Kyoto“
 * @returns Meldung, z. B. „Kyoto ist jetzt in deiner Wishlist.“
 */
export function formatWishlistMessage(title: string): string {
  return `${title} ist jetzt in deiner Wishlist.`;
}
