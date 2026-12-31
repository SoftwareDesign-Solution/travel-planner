/**
 * TextAreaField – mehrzeiliges Textfeld mit Label und Fehlermeldung, z. B. für die Beschreibung.
 *
 * @remarks
 * Alle übrigen Props gehen an das `<textarea>`, daher direkt mit
 * `{...register('description')}` aus react-hook-form nutzbar. Optional zeigt
 * `hint` einen Zusatz unter dem Feld, etwa einen Zeichenzähler.
 */

/* Imports */
import type { ComponentProps, ReactNode } from 'react';

import { FieldShell } from './FieldShell';

/* Props */
export type TextAreaFieldProps = Omit<ComponentProps<'textarea'>, 'id'> & {
  /** Sichtbares Label über dem Feld. */
  label: string;
  /** Fehlermeldung unter dem Feld. */
  error?: string;
  /** Zusätzlicher Inhalt unter dem Feld. */
  hint?: ReactNode;
};

/* Component */
export function TextAreaField({
  label,
  error,
  hint,
  className = '',
  rows = 4,
  ...textarea
}: TextAreaFieldProps) {
  /* Render */
  return (
    <FieldShell label={label} error={error} hint={hint}>
      {(id, describedBy) => (
        <textarea
          id={id}
          rows={rows}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={`field resize-y text-sm leading-relaxed ${error ? 'field-error' : ''} ${className}`}
          {...textarea}
        />
      )}
    </FieldShell>
  );
}
