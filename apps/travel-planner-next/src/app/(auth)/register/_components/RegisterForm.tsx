/**
 * RegisterForm – Formular „Konto erstellen“ mit Name, E-Mail, Passwort und Nutzungsbedingungen.
 *
 * @remarks
 * Wie {@link LoginForm}: normales `<form>` mit der Server Action `register`,
 * Zustand und `isPending` aus `useActionState`, geprüft auf dem Server mit
 * `registerSchema`.
 *
 * Die Anzeige der Passwortstärke braucht das Passwort schon beim Tippen – dafür
 * genügt ein `useState`, das `onChange` füllt; das Feld selbst bleibt
 * ungesteuert (React: `watch('password')` von react-hook-form).
 *
 * @workshop next
 * @exercise next/14.1 Login und Registrierung implementieren\Registrierung
 */

'use client';

/* Imports */
import { useActionState, useState } from 'react';

import { register, type RegisterState } from '@/actions/auth.actions';
import { Checkbox } from '@/components/ui/Checkbox';
import { FormError } from '@/components/ui/FormError';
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

/** @exercise-begin next/16.2 Persönlichen Bereich des Travel Planners schützen\Nach der Anmeldung zurückkehren */
/** @solution-start */
/* Props */
export interface RegisterFormProps {
  /** Seite, auf die nach der Registrierung weitergeleitet wird (aus `?redirect=`). */
  redirectTo?: string;
}

/** @solution-end */
/** @exercise-end */
/* Component */
/** @exercise-begin next/16.2 Persönlichen Bereich des Travel Planners schützen\Nach der Anmeldung zurückkehren */
/** @solution-start */
export function RegisterForm({ redirectTo }: RegisterFormProps) {
  /** @solution-end */
  /** @exercise-starter
export function RegisterForm() {
*/
  /** @exercise-end */
  /* Hooks (Formular) */
  const [state, formAction, isPending] = useActionState<RegisterState, FormData>(register, {});

  /* State */
  const [password, setPassword] = useState('');

  /* Derived Values */
  const strength = passwordStrength(password);

  /* Render */
  return (
    <form action={formAction} className="flex flex-col gap-5">
      <FormError message={state.error} />

      {/* @exercise-begin next/16.2 Persönlichen Bereich des Travel Planners schützen\Nach der Anmeldung zurückkehren */}
      {/* @solution-start */}
      {redirectTo && <input type="hidden" name="redirect" value={redirectTo} />}

      {/* @solution-end */}
      {/* @exercise-end */}
      <div className="grid grid-cols-2 gap-3.5">
        <InputField
          label="Vorname"
          name="firstName"
          autoComplete="given-name"
          required
          defaultValue={state.values?.firstName}
          error={state.fieldErrors?.firstName}
        />
        <InputField
          label="Nachname"
          name="lastName"
          autoComplete="family-name"
          required
          defaultValue={state.values?.lastName}
          error={state.fieldErrors?.lastName}
        />
      </div>

      <InputField
        label="E-Mail"
        name="email"
        type="email"
        autoComplete="email"
        required
        defaultValue={state.values?.email}
        error={state.fieldErrors?.email}
      />

      <PasswordField
        label="Passwort"
        name="password"
        autoComplete="new-password"
        required
        onChange={(event) => setPassword(event.target.value)}
        error={state.fieldErrors?.password}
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
        <Checkbox
          name="acceptTerms"
          defaultChecked={state.values?.acceptTerms}
          aria-invalid={state.fieldErrors?.acceptTerms ? true : undefined}
        >
          Ich akzeptiere die Nutzungsbedingungen und die Datenschutzerklärung.
        </Checkbox>
        {state.fieldErrors?.acceptTerms && (
          <p role="alert" className="error-msg">
            <span aria-hidden="true">!</span> {state.fieldErrors.acceptTerms}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="focus-ring cursor-pointer rounded-lg bg-ink py-4 text-[15px] font-semibold text-white hover:bg-ink/90 disabled:opacity-60"
      >
        {isPending ? 'Konto wird erstellt …' : 'Konto erstellen'}
      </button>
    </form>
  );
}
