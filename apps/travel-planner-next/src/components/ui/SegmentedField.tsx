/**
 * SegmentedField – Auswahl als zusammenhängende Schaltflächen, für dunklen Hintergrund.
 *
 * @remarks
 * Technisch Radiobuttons: Pfeiltasten, Gruppenname und Sperren einzelner Werte
 * bringt der Browser mit.
 */

/* Imports */
import { useId } from 'react';

/* Props */
export interface SegmentedFieldProps<T extends string> {
  /** Beschriftung vor den Schaltflächen. */
  label: string;
  /** Alle Werte in der Reihenfolge der Anzeige. */
  options: readonly T[];
  /** Gewählter Wert; `undefined`, solange er nicht feststeht. */
  value?: T;
  /** Ist ein Wert gerade wählbar? */
  isAvailable: (option: T) => boolean;
  onChange: (value: T) => void;
}

/* Component */
export function SegmentedField<T extends string>({
  label,
  options,
  value,
  isAvailable,
  onChange,
}: SegmentedFieldProps<T>) {
  /* Hooks */
  const id = useId();

  /* Render */
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
      <span id={id} className="w-24 text-paper/60">
        {label}
      </span>
      <div
        role="radiogroup"
        aria-labelledby={id}
        className="flex rounded-lg border border-paper/25 p-0.5"
      >
        {options.map((option) => (
          <label
            key={option}
            className="cursor-pointer rounded-md px-2.5 py-1 text-paper/80 has-checked:bg-teal has-checked:text-white has-disabled:cursor-not-allowed has-disabled:text-paper/35 has-disabled:line-through has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-paper"
          >
            <input
              type="radio"
              name={id}
              value={option}
              checked={value === option}
              onChange={() => onChange(option)}
              disabled={!isAvailable(option)}
              className="sr-only"
            />
            {option}
          </label>
        ))}
      </div>
    </div>
  );
}
