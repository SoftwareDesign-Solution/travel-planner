/**
 * Tests für die Kalender-Datei einer Reise.
 *
 * @workshop nuxt
 * @exercise nuxt/25.1 Suchkomponente automatisiert testen\Suchfunktion testen
 */

/* Imports */
import {
  type CalendarTrip,
  createCalendarFileName,
  createTripCalendar,
} from './create-trip-calendar';

/* Constants */
const TRIP: CalendarTrip = {
  id: 5,
  title: 'Lissabon',
  country: 'Portugal',
  startDate: '2027-04-12',
  endDate: '2027-04-17',
};

const OPTIONS = {
  productName: 'Travel Planner',
  createdAt: new Date('2027-01-05T09:30:00.123Z'),
};

/* Functions */

/** Zeilen der Datei, ohne die leere nach dem letzten Zeilenende. */
function toLines(trip: Partial<CalendarTrip> = {}) {
  return createTripCalendar({ ...TRIP, ...trip }, OPTIONS)
    .split('\r\n')
    .slice(0, -1);
}

describe('createTripCalendar', () => {
  it('erzeugt einen vollständigen Kalender mit einem ganztägigen Termin', () => {
    expect(toLines()).toEqual([
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Travel Planner//DE',
      'BEGIN:VEVENT',
      'UID:trip-5@travel-planner',
      'DTSTAMP:20270105T093000Z',
      'DTSTART;VALUE=DATE:20270412',
      // Abreise am 17., exklusives Enddatum am 18.
      'DTEND;VALUE=DATE:20270418',
      String.raw`SUMMARY:Lissabon\, Portugal`,
      String.raw`LOCATION:Lissabon\, Portugal`,
      'END:VEVENT',
      'END:VCALENDAR',
    ]);
  });

  it('beendet jede Zeile mit CRLF', () => {
    const calendar = createTripCalendar({ ...TRIP, notes: 'Tram 28\nfrüh fahren' }, OPTIONS);

    expect(calendar.endsWith('END:VCALENDAR\r\n')).toBe(true);
    expect(calendar.replaceAll('\r\n', '')).not.toMatch(/[\r\n]/);
  });

  it.each([
    ['Monatswechsel', '2027-04-30', '20270501'],
    ['Jahreswechsel', '2026-12-31', '20270101'],
    ['Schaltjahr', '2028-02-28', '20280229'],
    ['Zeitumstellung', '2027-03-28', '20270329'],
  ])('rechnet das exklusive Enddatum richtig: %s', (_name, endDate, expected) => {
    expect(toLines({ endDate })).toContain(`DTEND;VALUE=DATE:${expected}`);
  });

  it('schützt Sonderzeichen und Zeilenumbrüche in den Notizen', () => {
    expect(toLines({ notes: 'Hotel; Tram 28, früh\r\nC:\\Tickets' })).toContain(
      String.raw`DESCRIPTION:Hotel\; Tram 28\, früh\nC:\\Tickets`,
    );
  });

  it('bricht lange Zeilen nach höchstens 75 Bytes um, ohne Zeichen zu zerschneiden', () => {
    const notes = 'Frühstück in der Bäckerei 🥐 '.repeat(12).trim();
    const lines = toLines({ notes });

    for (const line of lines) {
      expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
    }
    // Umbrüche entfernt, steht der Text wieder vollständig da
    expect(lines.join('\r\n').replaceAll('\r\n ', '')).toContain(`DESCRIPTION:${notes}`);
  });
});

describe('createCalendarFileName', () => {
  it('verwendet Ziel und Startdatum', () => {
    expect(createCalendarFileName(TRIP)).toBe('reise-lissabon-2027-04-12.ics');
  });

  it('schreibt Umlaute um und entfernt andere Sonderzeichen', () => {
    expect(createCalendarFileName({ ...TRIP, title: 'Málaga & "Südküste"' })).toBe(
      'reise-malaga-suedkueste-2027-04-12.ics',
    );
    expect(createCalendarFileName({ ...TRIP, title: '東京' })).toBe('reise-2027-04-12.ics');
  });
});
