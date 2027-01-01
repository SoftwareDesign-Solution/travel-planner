/**
 * Häufigste Typen (Tags) der Wishlist.
 *
 * @workshop nuxt
 * @exercise nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen
 */

/* Imports */
import type { Wishlist } from '#shared/schemas/wishlist.schema';

/* Constants */

/** So viele Typen fließen in die Vorschläge ein. */
export const TOP_TAG_COUNT = 2;

/* Functions */

/**
 * Ermittelt die häufigsten Typen der Wishlist.
 *
 * @remarks
 * Kommen Typen gleich oft vor, zählt das zuletzt gemerkte Ziel zuerst – es sagt am
 * meisten über die aktuellen Pläne. Das klappt, weil `Map` die Reihenfolge des
 * Einfügens behält und `sort` gleichwertige Einträge nicht vertauscht.
 *
 * @param wishlist - Einträge in der Reihenfolge, in der sie gemerkt wurden
 * @returns Höchstens {@link TOP_TAG_COUNT} Typen, häufigster zuerst
 */
export function getTopTags(wishlist: Pick<Wishlist, 'tags'>[]): string[] {
  const counts = new Map<string, number>();
  for (const { tags } of [...wishlist].reverse()) {
    for (const tag of tags) counts.set(tag, (counts.get(tag) ?? 0) + 1);
  }
  return [...counts]
    .sort(([, countA], [, countB]) => countB - countA)
    .slice(0, TOP_TAG_COUNT)
    .map(([tag]) => tag);
}
