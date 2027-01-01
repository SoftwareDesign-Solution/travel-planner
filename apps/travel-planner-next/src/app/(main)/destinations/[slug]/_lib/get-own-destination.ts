/**
 * Eigenes Ziel aus den KI-Vorschlägen laden – einmal je Anfrage (Phase 11a).
 *
 * @remarks
 * Ziele der KI stehen nicht im Katalog, sondern in der Wishlist des Benutzers. Die
 * Detailseite sucht deshalb erst im Katalog und danach hier.
 *
 * @workshop next
 * @exercise next/23 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen
 */

/* Imports */
import { cache } from 'react';

import { getCurrentUser } from '@/lib/session';
import { findWishlistEntryBySlug } from '@/services/wishlist.service';

/* Functions */

/** Wishlist-Eintrag des angemeldeten Benutzers mit Zusatzinformationen; sonst `null`. */
export const getOwnDestination = cache(async (slug: string) => {
  const user = await getCurrentUser();
  const entry = user && (await findWishlistEntryBySlug(slug, user.id));
  return entry?.details ? { ...entry, details: entry.details } : null;
});
