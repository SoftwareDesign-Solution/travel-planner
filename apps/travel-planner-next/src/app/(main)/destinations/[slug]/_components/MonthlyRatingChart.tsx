/**
 * MonthlyRatingChart – Balkendiagramm „Beste Reisezeit“ mit einer Bewertung je Monat.
 *
 * @remarks
 * Zwölf Balken (Januar bis Dezember), Höhe und Farbe nach Bewertung 1 bis 5.
 * Für Screenreader steht jede Bewertung als Text im Balken („April: 5 von 5“),
 * die sichtbare Grafik ist dafür ausgeblendet.
 *
 * Next.js: unverändert aus der React-App, Server Component (kein Browser-Code).
 *
 * @workshop next
 * @exercise next/03.1 Detailseiten für Reiseziele erstellen\Detailroute anlegen
 */

/* Constants */

/** Monatsnamen für Screenreader und Initialen für die Achse. */
const MONTHS = [
  'Januar',
  'Februar',
  'März',
  'April',
  'Mai',
  'Juni',
  'Juli',
  'August',
  'September',
  'Oktober',
  'November',
  'Dezember',
] as const;

/** Farbe je Bewertung (Index = Bewertung 1–5). */
const RATING_COLORS = ['', 'bg-line', 'bg-line', 'bg-teal-line', 'bg-teal', 'bg-teal-dark'];

/* Props */
export interface MonthlyRatingChartProps {
  /** Zwölf Bewertungen von 1 (ungünstig) bis 5 (ideal), Januar bis Dezember. */
  ratings: number[];
}

/* Component */
export function MonthlyRatingChart({ ratings }: MonthlyRatingChartProps) {
  /* Render */
  return (
    <ol className="grid h-28 grid-cols-12 items-end gap-1.5" aria-label="Bewertung der Reisezeit je Monat">
      {MONTHS.map((month, index) => {
        const rating = ratings[index] ?? 1;
        return (
          <li key={month} className="flex h-full flex-col justify-end gap-1.5">
            <span
              aria-hidden="true"
              className={`block rounded-sm ${RATING_COLORS[rating] ?? 'bg-line'}`}
              // Mindesthöhe, damit auch Bewertung 1 als Balken erkennbar bleibt
              style={{ height: `${Math.max(rating, 1) * 16}%` }}
            />
            <span aria-hidden="true" className="text-center font-mono text-[11px] text-ink-mute">
              {month.charAt(0)}
            </span>
            <span className="sr-only">
              {month}: {rating} von 5
            </span>
          </li>
        );
      })}
    </ol>
  );
}
