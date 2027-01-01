/**
 * DurationPresets – Kacheln zur schnellen Wahl der Reisedauer (z. B. „Kurzurlaub · 4–6 Tage“).
 *
 * @remarks
 * Eine Kachel setzt zwei Formularfelder auf einmal: `duration` und
 * `durationMax`. Die Felder darunter bleiben frei änderbar; die Kachel ist
 * aktiv, solange beide Werte genau passen.
 *
 * Next.js: unverändert aus der React-App; wird nur im Client-Formular
 * {@link WishlistEntryForm} verwendet (`onSelect` ist eine Funktion).
 *
 * @workshop next
 * @exercise next/11.1 Formular für eigene Ziele mit Validierung erstellen\Eigenes Ziel anlegen
 */

/* Constants */

/** Vorauswahl für die Reisedauer in Tagen. */
export const DURATION_PRESETS = [
  { label: 'Wochenende', min: 2, max: 3 },
  { label: 'Kurzurlaub', min: 4, max: 6 },
  { label: 'Eine Woche', min: 7, max: 9 },
  { label: 'Zwei Wochen', min: 12, max: 16 },
  { label: 'Große Reise', min: 19, max: 23 },
  { label: 'Langer Aufenthalt', min: 25, max: 35 },
] as const;

/* Props */
export interface DurationPresetsProps {
  /** Aktuelle Mindestdauer. */
  duration?: number;
  /** Aktuelle Höchstdauer. */
  durationMax?: number;
  /** Wird mit Mindest- und Höchstdauer der gewählten Kachel aufgerufen. */
  onSelect: (duration: number, durationMax: number) => void;
}

/* Component */
export function DurationPresets({ duration, durationMax, onSelect }: DurationPresetsProps) {
  /* Render */
  return (
    <fieldset>
      <legend className="label-cap mb-2">Reisedauer</legend>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {DURATION_PRESETS.map(({ label, min, max }) => {
          const isActive = duration === min && durationMax === max;
          return (
            <button
              key={label}
              type="button"
              aria-pressed={isActive}
              onClick={() => onSelect(min, max)}
              className={`focus-ring cursor-pointer rounded-lg border px-3 py-2.5 text-center ${
                isActive
                  ? 'border-teal bg-teal-soft text-teal-ink'
                  : 'border-line bg-shell text-ink hover:border-teal-line'
              }`}
            >
              <span className="block text-[13px] font-semibold">{label}</span>
              <span className="block font-mono text-[11px] text-ink-soft">
                {min}–{max} Tage
              </span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
