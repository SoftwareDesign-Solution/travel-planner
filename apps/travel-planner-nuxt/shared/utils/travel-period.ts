/**
 * Berechnungen und Formatierung rund um den Reisezeitraum (KI-Vorschläge).
 *
 * @remarks
 * Arbeitet wie `trip-dates.ts` mit Text im Format `JJJJ-MM-TT`, damit weder
 * Zeitzone noch Zeitumstellung das Ergebnis verändern.
 *
 * Liegt in `shared/`, weil Seite und Server die Funktionen brauchen.
 *
 * @workshop nuxt
 * @exercise nuxt/24 KI-Vorschläge im Travel Planner ergänzen und in die Wishlist übernehmen
 */

/* Imports */
import type { TravelPeriod } from '../schemas/travel-period.schema';

import { daysBetween } from './iso-date';

/* Constants */

/** Kurze Monatsnamen, Index 0 = Januar. */
export const MONTH_LABELS = [
  'Jan',
  'Feb',
  'Mär',
  'Apr',
  'Mai',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Okt',
  'Nov',
  'Dez',
] as const;

/* Functions */

/**
 * Länge des Reisezeitraums in Tagen.
 *
 * @remarks
 * Der Abreisetag zählt nicht mit, wie bei den Nächten einer Reise: So lässt sich
 * der Wert direkt mit der Dauer eines Reiseziels vergleichen.
 *
 * @param period - Reisezeitraum
 * @returns Tage, z. B. `14` vom 21.12. bis 04.01.
 */
export function countPeriodDays(period: TravelPeriod): number {
  return daysBetween(period.startDate, period.endDate);
}

/**
 * Monate, die der Reisezeitraum berührt.
 *
 * @remarks
 * Passend zu `details.monthlyRatings` eines Reiseziels (Index 0 = Januar). Jeder
 * Monat kommt höchstens einmal vor, auch wenn der Zeitraum länger als ein Jahr ist.
 *
 * @param period - Reisezeitraum
 * @returns Monate als Index in zeitlicher Reihenfolge, z. B. `[11, 0]` für Dezember und Januar
 */
export function getPeriodMonths(period: TravelPeriod): number[] {
  const [startYear, startMonth] = period.startDate.split('-').map(Number);
  const [endYear, endMonth] = period.endDate.split('-').map(Number);
  const monthCount = (endYear - startYear) * 12 + (endMonth - startMonth) + 1;

  return Array.from(
    { length: Math.min(monthCount, 12) },
    (_, offset) => (startMonth - 1 + offset) % 12,
  );
}

/**
 * Formatiert den Reisezeitraum kurz mit Tag und Monat.
 *
 * @param period - Reisezeitraum
 * @returns z. B. „21.12.–04.01.“
 */
export function formatTravelPeriod(period: TravelPeriod): string {
  const toDayMonth = (isoDate: string) => {
    const [, month, day] = isoDate.split('-');
    return `${day}.${month}.`;
  };
  return `${toDayMonth(period.startDate)}–${toDayMonth(period.endDate)}`;
}

/**
 * Formatiert den Reisezeitraum mit kurzem Monatsnamen, z. B. für die Wishlist-Seite.
 *
 * @param period - Reisezeitraum
 * @returns z. B. „21. Dez – 04. Jan“
 */
export function formatTravelPeriodWithMonths(period: TravelPeriod): string {
  const toDayMonth = (isoDate: string) => {
    const [, month, day] = isoDate.split('-');
    return `${day}. ${MONTH_LABELS[Number(month) - 1]}`;
  };
  return `${toDayMonth(period.startDate)} – ${toDayMonth(period.endDate)}`;
}

/**
 * Reisezeitraum, der noch nicht vorbei ist.
 *
 * @param period - Gespeicherter Zeitraum oder `null`
 * @param today - Heutiger Tag als `JJJJ-MM-TT`
 * @returns Zeitraum; `null`, wenn keiner festgelegt oder er schon vorbei ist
 */
export function getActivePeriod(period: TravelPeriod | null, today: string): TravelPeriod | null {
  return period && period.endDate >= today ? period : null;
}

/**
 * Formatiert die Monate eines Zeitraums kurz, z. B. für „Dez/Jan: beste Reisezeit“.
 *
 * @param months - Monate aus {@link getPeriodMonths}
 * @returns z. B. „Dez“, „Dez/Jan“ oder „Mai–Aug“
 */
export function formatMonths(months: number[]): string {
  const labels = months.map((month) => MONTH_LABELS[month]);
  return labels.length > 2 ? `${labels[0]}–${labels[labels.length - 1]}` : labels.join('/');
}
