/**
 * Berechnungen und Formatierung rund um den Zeitraum einer Reise.
 *
 * @remarks
 * Nächte und Status werden nicht gespeichert, sondern aus Start- und Enddatum
 * berechnet. Alle Funktionen arbeiten mit Text im Format `JJJJ-MM-TT` und
 * rechnen in UTC, damit eine Zeitumstellung (23 oder 25 Stunden) die Anzahl der
 * Tage nicht verfälscht. Den heutigen Tag bekommen sie übergeben – so bleiben
 * sie testbar, und die Seiten geben ihn auf dem Server vor (sonst könnte der
 * Browser einen anderen Tag sehen als der Server – Hydration Mismatch).
 *
 * @workshop next
 * @exercise next/17.2 Wishlist absichern und Reisepläne mit Eigentümerprüfung ergänzen\Reisen planen und anzeigen
 */

/* Imports */
import type { Trip } from '@/schemas/trip.schema';

/* Interfaces / Types */

/** Status einer Reise am heutigen Tag. */
export type TripStatus =
  { kind: 'upcoming'; daysUntilStart: number } | { kind: 'running' } | { kind: 'past' };

/** Einordnung der Reisedauer gegenüber der empfohlenen Dauer des Ziels. */
export type DurationFit = 'fits' | 'shorter' | 'longer';

/* Constants */
const MS_PER_DAY = 24 * 60 * 60 * 1000;

const monthYearFormat = new Intl.DateTimeFormat('de-DE', {
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});
const dayMonthYearFormat = new Intl.DateTimeFormat('de-DE', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});
const dayMonthFormat = new Intl.DateTimeFormat('de-DE', {
  day: 'numeric',
  month: 'long',
  timeZone: 'UTC',
});

/* Functions */

/** Wandelt `JJJJ-MM-TT` in einen Zeitpunkt um Mitternacht UTC um. */
function toUtc(isoDate: string): Date {
  const [year, month, day] = isoDate.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

/**
 * Tage zwischen zwei Daten (positiv, wenn `to` später liegt).
 *
 * @param from - Erstes Datum als `JJJJ-MM-TT`
 * @param to - Zweites Datum als `JJJJ-MM-TT`
 * @returns Anzahl der Tage, z. B. `5` von `2027-04-12` bis `2027-04-17`
 */
export function daysBetween(from: string, to: string): number {
  return Math.round((toUtc(to).getTime() - toUtc(from).getTime()) / MS_PER_DAY);
}

/**
 * Anzahl der Nächte einer Reise (Abreisetag zählt nicht als Nacht).
 *
 * @param startDate - Erster Reisetag
 * @param endDate - Letzter Reisetag
 * @returns Nächte, z. B. `5`; bei ungültigem Zeitraum `0` oder negativ
 */
export function countNights(startDate: string, endDate: string): number {
  return daysBetween(startDate, endDate);
}

/**
 * Status einer Reise am heutigen Tag.
 *
 * @remarks
 * Eine Reise läuft vom Start- bis einschließlich zum Enddatum.
 *
 * @param trip - Reise mit Start- und Enddatum
 * @param today - Heutiger Tag als `JJJJ-MM-TT`
 * @returns `upcoming` mit Tagen bis zum Start, `running` oder `past`
 */
export function getTripStatus(
  trip: Pick<Trip, 'startDate' | 'endDate'>,
  today: string,
): TripStatus {
  if (trip.endDate < today) return { kind: 'past' };
  if (trip.startDate <= today) return { kind: 'running' };
  return { kind: 'upcoming', daysUntilStart: daysBetween(today, trip.startDate) };
}

/**
 * Teilt Reisen in kommende (inkl. laufender) und vergangene auf.
 *
 * @param trips - Reisen in beliebiger Reihenfolge
 * @param today - Heutiger Tag als `JJJJ-MM-TT`
 * @returns Kommende nach Start aufsteigend, vergangene zuletzt beendete zuerst
 */
export function splitTrips<T extends Pick<Trip, 'startDate' | 'endDate'>>(
  trips: T[],
  today: string,
): { upcoming: T[]; past: T[] } {
  const upcoming = trips
    .filter((trip) => trip.endDate >= today)
    .sort((a, b) => a.startDate.localeCompare(b.startDate));
  const past = trips
    .filter((trip) => trip.endDate < today)
    .sort((a, b) => b.endDate.localeCompare(a.endDate));
  return { upcoming, past };
}

/**
 * Nächste geplante Reise (läuft gerade oder beginnt als nächste).
 *
 * @param trips - Reisen, z. B. alle zu einem Wishlist-Eintrag
 * @param today - Heutiger Tag als `JJJJ-MM-TT`
 * @returns Reise oder `undefined`, wenn alle vorbei sind
 */
export function findNextTrip<T extends Pick<Trip, 'startDate' | 'endDate'>>(
  trips: T[],
  today: string,
): T | undefined {
  return splitTrips(trips, today).upcoming[0];
}

/**
 * Ordnet die Anzahl der Nächte in die empfohlene Dauer des Ziels ein.
 *
 * @param nights - Nächte der Reise
 * @param duration - Empfohlene Dauer in Tagen
 * @param durationMax - Optionale Höchstdauer in Tagen
 * @returns `fits`, `shorter` oder `longer`
 */
export function getDurationFit(
  nights: number,
  duration: number,
  durationMax?: number,
): DurationFit {
  if (nights < duration) return 'shorter';
  if (nights > (durationMax ?? duration)) return 'longer';
  return 'fits';
}

/**
 * Formatiert „N Nacht/Nächte“.
 *
 * @param nights - Anzahl der Nächte
 * @returns z. B. „1 Nacht“, „5 Nächte“
 */
export function formatNights(nights: number): string {
  return nights === 1 ? '1 Nacht' : `${nights} Nächte`;
}

/**
 * Formatiert „N Reise/Reisen“.
 *
 * @param count - Anzahl der Reisen
 * @returns z. B. „1 Reise“, „4 Reisen“
 */
export function formatTripCount(count: number): string {
  return count === 1 ? '1 Reise' : `${count} Reisen`;
}

/**
 * Formatiert den Monat des Reisebeginns, z. B. für „Geplant: April 2027“.
 *
 * @param isoDate - Datum als `JJJJ-MM-TT`
 * @returns Monat und Jahr, z. B. „April 2027“
 */
export function formatTripMonth(isoDate: string): string {
  return monthYearFormat.format(toUtc(isoDate));
}

/**
 * Formatiert einen Zeitraum kompakt.
 *
 * @param startDate - Erster Reisetag
 * @param endDate - Letzter Reisetag
 * @returns z. B. „12.–16. Dezember 2026“, „28. April – 3. Mai 2027“ oder
 *   „28. Dezember 2026 – 3. Januar 2027“
 */
export function formatTripRange(startDate: string, endDate: string): string {
  const start = toUtc(startDate);
  const end = toUtc(endDate);

  if (start.getUTCFullYear() !== end.getUTCFullYear()) {
    return `${dayMonthYearFormat.format(start)} – ${dayMonthYearFormat.format(end)}`;
  }
  if (start.getUTCMonth() !== end.getUTCMonth()) {
    return `${dayMonthFormat.format(start)} – ${dayMonthYearFormat.format(end)}`;
  }
  return `${start.getUTCDate()}.–${dayMonthYearFormat.format(end)}`;
}

/**
 * Formatiert den Status für das Badge der Reisekarte.
 *
 * @param status - Ergebnis von {@link getTripStatus}
 * @returns z. B. „in 23 Tagen“, „morgen“, „läuft gerade“, „vorbei“
 */
export function formatTripStatus(status: TripStatus): string {
  switch (status.kind) {
    case 'running':
      return 'läuft gerade';
    case 'past':
      return 'vorbei';
    case 'upcoming':
      return status.daysUntilStart === 1 ? 'morgen' : `in ${status.daysUntilStart} Tagen`;
  }
}
