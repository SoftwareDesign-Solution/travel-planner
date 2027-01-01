/**
 * Slugs für neue Ziele der KI, nach denselben Regeln wie im Katalog (`SLUG_PATTERN`).
 *
 * @workshop nuxt
 * @exercise nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen
 */

/* Constants */

/** Umschreibung nach den Regeln des Katalogs; übrige Akzente entfallen. */
const REPLACEMENTS: Record<string, string> = { ä: 'ae', ö: 'oe', ü: 'ue', ß: 'ss' };

/** Laut ISO 3166 für „unbekannt“ frei; nötig, weil jeder Slug auf einen Ländercode endet. */
const UNKNOWN_COUNTRY_CODE = 'zz';

/* Functions */

/**
 * Baut die URL-Kennung eines Ziels.
 *
 * @param title - Name des Ziels
 * @param countryCode - Ländercode mit zwei Buchstaben, Groß- und Kleinschreibung egal
 * @returns z. B. `rom-it` oder `muenchen-de`; `null`, wenn der Name keine lateinischen Zeichen hat
 */
export function createSlug(title: string, countryCode: string): string | null {
  const name = title
    .toLowerCase()
    .replace(/[äöüß]/g, (char) => REPLACEMENTS[char] ?? char)
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const code = countryCode.trim().toLowerCase();
  return name ? `${name}-${/^[a-z]{2}$/.test(code) ? code : UNKNOWN_COUNTRY_CODE}` : null;
}
