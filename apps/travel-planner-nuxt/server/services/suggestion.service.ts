/**
 * Vorschlags-Service – Daten, auf denen die KI-Vorschläge beruhen.
 *
 * @remarks
 * Wishlist und Reisezeitraum liest der Server selbst für den angemeldeten Benutzer
 * (`userId` aus der Sitzung). Der Browser schickt nur Wunsch und Auswahl mit – so
 * kann niemand Vorschläge zu fremden Wishlists abfragen.
 *
 * @workshop nuxt
 * @exercise nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen
 */

/* Imports */

import type { SuggestInfo } from '#shared/schemas/suggestion.schema';

import { toIsoDate } from '#shared/utils/iso-date';
import { getActivePeriod } from '#shared/utils/travel-period';

import type { SuggestContext } from '../ai/providers/types';

import { getDailyLimit } from '../ai/daily-limit';
import { getAvailableProviders, getDefaultProvider } from '../ai/providers';
import { getTopTags } from '../utils/top-tags';
import { getDestinations } from './destination.service';
import { getRemainingRequests } from './suggestion-request.service';
import { getTravelPeriod } from './travel-period.service';
import { getWishlist } from './wishlist.service';

/* Functions */

/** Wishlist mit häufigsten Typen und noch gültigem Reisezeitraum. */
async function getProfile(userId: number) {
  const [wishlist, period] = await Promise.all([getWishlist(userId), getTravelPeriod(userId)]);
  return {
    wishlist,
    topTags: getTopTags(wishlist),
    period: getActivePeriod(period, toIsoDate(new Date())),
  };
}

/**
 * Lädt alles, was ein Provider für seine Vorschläge braucht.
 *
 * @param userId - ID des angemeldeten Benutzers
 * @returns Katalog, Wishlist, häufigste Typen und Reisezeitraum
 */
export async function getSuggestData(
  userId: number,
): Promise<Pick<SuggestContext, 'catalog' | 'wishlist' | 'topTags' | 'period'>> {
  const [catalog, profile] = await Promise.all([getDestinations(), getProfile(userId)]);
  return { catalog, ...profile };
}

/**
 * Stellt zusammen, was das Panel beim Öffnen anzeigt.
 *
 * @param userId - ID des angemeldeten Benutzers
 * @returns Verfügbare Provider, Restlimit, Zeitraum, Typen und gemerkte Ziele
 */
export async function getSuggestInfo(userId: number): Promise<SuggestInfo> {
  const [{ wishlist, topTags, period }, remainingToday] = await Promise.all([
    getProfile(userId),
    getRemainingRequests(userId),
  ]);
  return {
    availableProviders: getAvailableProviders(),
    defaultProvider: getDefaultProvider(),
    dailyLimit: getDailyLimit(),
    remainingToday,
    period,
    topTags,
    // Nur das Nötige an den Browser, nicht `details`
    wishlist: wishlist.map(({ title, country, destinationId }) => ({
      title,
      country,
      destinationId,
    })),
  };
}
