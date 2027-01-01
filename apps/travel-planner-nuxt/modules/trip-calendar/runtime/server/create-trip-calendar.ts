/**
 * Kalender-Datei einer Reise im Format iCalendar (RFC 5545).
 *
 * @remarks
 * Reine Funktionen ohne Zugriff auf Anfrage, Datenbank oder Uhrzeit: Alles kommt
 * als Parameter. Deshalb lassen sie sich ohne Server testen.
 *
 * Eine Reise ist ein ganztägiger Termin (`VALUE=DATE`, ohne Uhrzeit und Zeitzone).
 * Das Enddatum ist laut iCalendar exklusiv, also der erste Tag **nach** dem
 * Termin. Damit der Abreisetag im Kalender noch dazugehört, steht in `DTEND` der
 * Folgetag.
 *
 * @workshop nuxt
 * @exercise nuxt/19.2 Kalender-Export als Modul und UI-Komponenten als Layer bereitstellen\Kalender-Datei ausliefern
 */

/* Imports */
import type { Trip } from '#shared/schemas/trip.schema';

import { toUtc } from '#shared/utils/iso-date';

/* Interfaces / Types */

/** Angaben einer Reise, die in der Kalender-Datei stehen. */
export type CalendarTrip = Pick<
  Trip,
  'id' | 'title' | 'country' | 'startDate' | 'endDate' | 'notes'
>;

/** Optionen für {@link createTripCalendar}. */
export interface TripCalendarOptions {
  /** Name der App für `PRODID`. */
  productName: string;
  /** Zeitpunkt, zu dem die Datei entsteht (`DTSTAMP`). */
  createdAt: Date;
}

/* Constants */

/** Zeilenende laut RFC 5545, unabhängig vom Betriebssystem. */
const LINE_BREAK = '\r\n';

/** Höchstlänge einer Zeile in Bytes (nicht Zeichen), ohne Zeilenende. */
const MAX_LINE_BYTES = 75;

/** Umschreibung für Dateinamen; übrige Akzente entfallen. */
const REPLACEMENTS: Record<string, string> = { ä: 'ae', ö: 'oe', ü: 'ue', ß: 'ss' };

/* Functions */

/** Schützt Zeichen, die in iCalendar eine eigene Bedeutung haben. */
function escapeText(text: string): string {
  return text
    .replace(/[\\;,]/g, (char) => `\\${char}`)
    .replace(/\r\n|\r|\n/g, '\\n');
}

/** Datum als `JJJJMMTT`, auf Wunsch um `days` Tage verschoben. */
function toCalendarDate(isoDate: string, days = 0): string {
  const date = toUtc(isoDate);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10).replaceAll('-', '');
}

/** Zeitpunkt in UTC, z. B. `20270105T093000Z`. */
function toCalendarTimestamp(date: Date): string {
  return `${date.toISOString().slice(0, 19).replace(/[-:]/g, '')}Z`;
}

/**
 * Bricht eine zu lange Zeile um; Folgezeilen beginnen mit einem Leerzeichen.
 *
 * @remarks
 * Gezählt werden Bytes: „ü“ belegt in UTF-8 zwei, ein Emoji vier. Die Schleife
 * läuft über ganze Zeichen, damit keines in der Mitte zerschnitten wird.
 */
function foldLine(line: string): string {
  const encoder = new TextEncoder();
  let result = '';
  let bytes = 0;
  for (const char of line) {
    const size = encoder.encode(char).length;
    if (bytes + size > MAX_LINE_BYTES) {
      result += `${LINE_BREAK} `;
      bytes = 1; // das Leerzeichen zählt mit
    }
    result += char;
    bytes += size;
  }
  return result;
}

/**
 * Erzeugt den Inhalt der Kalender-Datei zu einer Reise.
 *
 * @param trip - Reise mit Ziel, Zeitraum und Notizen
 * @param options - Name der App und Zeitpunkt der Erstellung
 * @returns Text im Format iCalendar mit einem ganztägigen Termin
 */
export function createTripCalendar(
  trip: CalendarTrip,
  { productName, createdAt }: TripCalendarOptions,
): string {
  const destination = escapeText(`${trip.title}, ${trip.country}`);
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    `PRODID:-//${escapeText(productName)}//DE`,
    'BEGIN:VEVENT',
    // Bleibt gleich: Beim erneuten Import können Kalender den Termin wiedererkennen
    `UID:trip-${trip.id}@travel-planner`,
    `DTSTAMP:${toCalendarTimestamp(createdAt)}`,
    `DTSTART;VALUE=DATE:${toCalendarDate(trip.startDate)}`,
    `DTEND;VALUE=DATE:${toCalendarDate(trip.endDate, 1)}`,
    `SUMMARY:${destination}`,
    `LOCATION:${destination}`,
    ...(trip.notes ? [`DESCRIPTION:${escapeText(trip.notes)}`] : []),
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  return lines.map((line) => foldLine(line) + LINE_BREAK).join('');
}

/**
 * Baut den Dateinamen der Kalender-Datei.
 *
 * @remarks
 * Nur Kleinbuchstaben, Ziffern und Bindestriche: Der Name steht in einem
 * HTTP-Header, dort sind Umlaute und Anführungszeichen nicht erlaubt.
 *
 * @param trip - Reise mit Ziel und Startdatum
 * @returns z. B. `reise-lissabon-2027-04-12.ics`
 */
export function createCalendarFileName(trip: Pick<Trip, 'title' | 'startDate'>): string {
  const name = trip.title
    .toLowerCase()
    .replace(/[äöüß]/g, (char) => REPLACEMENTS[char] ?? char)
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return `${['reise', name, trip.startDate].filter(Boolean).join('-')}.ics`;
}
