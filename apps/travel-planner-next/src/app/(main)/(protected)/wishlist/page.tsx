/**
 * WishlistPage – persönliche Wishlist unter `/wishlist` (nur mit Anmeldung).
 *
 * @remarks
 * Erste geschützte Seite, vorerst als Platzhalter; Einträge laden und
 * bearbeiten folgt mit der Wishlist (Phase 9). Den Benutzer liest die Seite
 * selbst mit `requireUser` – das Layout von `(protected)` hat ihn schon
 * geprüft, dank `cache` kostet der zweite Aufruf nichts.
 */

/* Imports */
import type { Metadata } from 'next';

import { requireUser } from '@/lib/session';

/* Metadata */
export const metadata: Metadata = {
  title: 'Meine Wishlist',
};

/* Component */
export default async function WishlistPage() {
  /* Daten */
  const user = await requireUser('/wishlist');

  /* Render */
  return (
    <div className="page-container py-10">
      <h1 className="font-display text-[44px] leading-none">Meine Wishlist</h1>
      <p className="mt-3 text-[15px] text-ink-soft">
        Hallo {user.firstName}, hier entsteht deine Wishlist.
      </p>
    </div>
  );
}
