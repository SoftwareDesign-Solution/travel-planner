/**
 * PasswordField – Passwortfeld mit „zeigen / verbergen“.
 *
 * @remarks
 * Baut auf {@link InputField} auf und schaltet nur den `type` zwischen
 * `password` und `text` um. Für react-hook-form wie ein normales Feld nutzbar.
 */

/* Imports */
import { useState } from 'react';

import { InputField, type InputFieldProps } from './InputField';

/* Props */
export type PasswordFieldProps = Omit<InputFieldProps, 'trailing' | 'type'>;

/* Component */
export function PasswordField(props: PasswordFieldProps) {
  /* State */
  const [isVisible, setIsVisible] = useState(false);

  /* Render */
  return (
    <InputField
      {...props}
      type={isVisible ? 'text' : 'password'}
      trailing={
        <button
          type="button"
          onClick={() => setIsVisible((visible) => !visible)}
          /** @exercise-begin storybook-react/06 Accessibility-Befund im Formular beheben */
          /** @solution-start */
          aria-label={isVisible ? 'Passwort verbergen' : 'Passwort zeigen'}
          /** @solution-end */
          /** @exercise-starter
          aria-label={isVisible ? 'Passwort verbergen' : 'Passwort anzeigen'}
          */
          /** @exercise-end */
          className="focus-ring cursor-pointer rounded font-mono text-xs text-teal-ink"
        >
          {isVisible ? 'verbergen' : 'zeigen'}
        </button>
      }
    />
  );
}
