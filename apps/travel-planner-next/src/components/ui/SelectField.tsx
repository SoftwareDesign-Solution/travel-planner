/**
 * SelectField – Auswahlfeld mit Label und Fehlermeldung, z. B. für die Saison.
 *
 * @remarks
 * Alle übrigen Props gehen an das `<select>`, daher direkt mit
 * `{...register('season')}` aus react-hook-form nutzbar. Die Optionen sind
 * einfache Texte; Wert und Anzeige sind gleich.
 */

/* Imports */
import type { ComponentProps } from 'react';

import { FieldShell } from './FieldShell';

/* Props */
export type SelectFieldProps = Omit<ComponentProps<'select'>, 'id'> & {
  /** Sichtbares Label über dem Feld. */
  label: string;
  /** Fehlermeldung unter dem Feld. */
  error?: string;
  /** Auswählbare Werte, z. B. `SEASONS`. */
  options: readonly string[];
};

/* Component */
export function SelectField({ label, error, options, className = '', ...select }: SelectFieldProps) {
  /* Render */
  return (
    <FieldShell label={label} error={error}>
      {(id, describedBy) => (
        <select
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={`field cursor-pointer ${error ? 'field-error' : ''} ${className}`}
          {...select}
        >
          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      )}
    </FieldShell>
  );
}
