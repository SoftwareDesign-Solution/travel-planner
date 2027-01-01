/**
 * RegisterForm – Vorlage: Alle Felder sind da, abgeschickt wird noch nichts.
 */

'use client';

/* Imports */
import { useState } from 'react';

import { Checkbox } from '@/components/ui/Checkbox';
import { InputField } from '@/components/ui/InputField';
import { PasswordField } from '@/components/ui/PasswordField';
import { PASSWORD_STRENGTH_LABELS, passwordStrength } from '@/utils/password-strength';

/* Constants */

/** Farben der drei Balken je Stärke-Stufe. */
const STRENGTH_BARS = [
  ['bg-line', 'bg-line', 'bg-line'],
  ['bg-coral', 'bg-line', 'bg-line'],
  ['bg-coral', 'bg-teal', 'bg-line'],
  ['bg-coral', 'bg-teal', 'bg-teal'],
] as const;

/* Component */
export function RegisterForm() {
  /* State */
  const [password, setPassword] = useState('');

  /* Derived Values */
  const strength = passwordStrength(password);

  /* Render */
  return (
    <form className="flex flex-col gap-5">
      <div className="grid grid-cols-2 gap-3.5">
        <InputField label="Vorname" name="firstName" autoComplete="given-name" required />
        <InputField label="Nachname" name="lastName" autoComplete="family-name" required />
      </div>

      <InputField label="E-Mail" name="email" type="email" autoComplete="email" required />

      <PasswordField
        label="Passwort"
        name="password"
        autoComplete="new-password"
        required
        onChange={(event) => setPassword(event.target.value)}
        hint={
          <div className="mt-1 flex items-center gap-2.5" aria-live="polite">
            {STRENGTH_BARS[strength].map((color, index) => (
              <span key={index} className={`h-1 flex-1 rounded ${color}`} />
            ))}
            <span className="w-12 font-mono text-[11px] text-ink-soft">
              {PASSWORD_STRENGTH_LABELS[strength]}
            </span>
          </div>
        }
      />

      <div>
        <Checkbox name="acceptTerms">
          Ich akzeptiere die Nutzungsbedingungen und die Datenschutzerklärung.
        </Checkbox>
      </div>

      <button
        type="submit"
        className="focus-ring cursor-pointer rounded-lg bg-ink py-4 text-[15px] font-semibold text-white hover:bg-ink/90 disabled:opacity-60"
      >
        Konto erstellen
      </button>
    </form>
  );
}
