/**
 * InputField – Textfeld mit Label, Fehlermeldung und optionalem Element rechts im Feld.
 *
 * @remarks
 * Alle übrigen Props gehen an das `<input>`, daher funktioniert es direkt mit
 * react-hook-form: `<InputField label="E-Mail" {...register('email')} error={…} />`.
 * Seit React 19 wird `ref` als normale Prop durchgereicht.
 */

/* Imports */
import type { ComponentProps, ReactNode } from 'react';

import { FieldShell } from './FieldShell';

/* Props */
export type InputFieldProps = Omit<ComponentProps<'input'>, 'id'> & {
  /** Sichtbares Label über dem Feld. */
  label: string;
  /** Fehlermeldung unter dem Feld. */
  error?: string;
  /** Zusätzlicher Inhalt unter dem Feld. */
  hint?: ReactNode;
  /** Element rechts im Feld, z. B. „zeigen“ beim Passwort. */
  trailing?: ReactNode;
};

/* Component */
export function InputField({
  label,
  error,
  hint,
  trailing,
  className = '',
  ...input
}: InputFieldProps) {
  /* Render */
  return (
    <FieldShell label={label} error={error} hint={hint}>
      {(id, describedBy) => (
        <div className="relative">
          <input
            id={id}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
            className={`field ${error ? 'field-error' : ''} ${trailing ? 'pr-24' : ''} ${className}`}
            {...input}
          />
          {trailing && (
            <div className="absolute right-3.5 top-1/2 -translate-y-1/2">{trailing}</div>
          )}
        </div>
      )}
    </FieldShell>
  );
}
