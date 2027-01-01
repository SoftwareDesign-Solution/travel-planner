/**
 * LoginForm – Formular „Anmelden“ mit E-Mail, Passwort und „Angemeldet bleiben“.
 *
 * @remarks
 * Ein normales `<form>` mit der Server Action `login` als `action`.
 * `useActionState` liefert den Zustand der letzten Antwort (Fehler, Eingaben)
 * und `isPending` für den Button. Das Formular funktioniert dadurch sogar ohne
 * JavaScript; mit JavaScript schickt React es ohne Neuladen der Seite ab.
 *
 * Geprüft wird auf dem Server mit `loginSchema`; die Feldfehler kommen mit der
 * Antwort zurück. `required` und `type="email"` geben schon vorher einen
 * Hinweis im Browser (React: react-hook-form mit `zodResolver` im Client).
 *
 * @workshop next
 * @exercise next/14.2 Login und Registrierung implementieren\Anmeldung
 */

'use client';

/* Imports */
import { useActionState } from 'react';

import { login, type LoginState } from '@/actions/auth.actions';
import { Checkbox } from '@/components/ui/Checkbox';
import { FormError } from '@/components/ui/FormError';
import { InputField } from '@/components/ui/InputField';
import { PasswordField } from '@/components/ui/PasswordField';

/** @exercise-begin next/16.2 Persönlichen Bereich des Travel Planners schützen\Nach der Anmeldung zurückkehren */
/** @solution-start */
/* Props */
export interface LoginFormProps {
  /** Seite, auf die nach dem Login weitergeleitet wird (aus `?redirect=`). */
  redirectTo?: string;
}

/** @solution-end */
/** @exercise-end */
/* Component */
/** @exercise-begin next/16.2 Persönlichen Bereich des Travel Planners schützen\Nach der Anmeldung zurückkehren */
/** @solution-start */
export function LoginForm({ redirectTo }: LoginFormProps) {
  /** @solution-end */
  /** @exercise-starter
export function LoginForm() {
*/
  /** @exercise-end */
  /* Hooks (Formular) */
  const [state, formAction, isPending] = useActionState<LoginState, FormData>(login, {});

  /* Render */
  return (
    <form action={formAction} className="flex flex-col gap-6">
      <FormError message={state.error} />

      {/* @exercise-begin next/16.2 Persönlichen Bereich des Travel Planners schützen\Nach der Anmeldung zurückkehren */}
      {/* @solution-start */}
      {redirectTo && <input type="hidden" name="redirect" value={redirectTo} />}

      {/* @solution-end */}
      {/* @exercise-end */}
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
        autoComplete="current-password"
        required
        error={state.fieldErrors?.password}
      />

      <Checkbox name="remember" defaultChecked={state.values?.remember}>
        Angemeldet bleiben
      </Checkbox>

      <button
        type="submit"
        disabled={isPending}
        className="btn-primary cursor-pointer py-4 text-[15px] disabled:opacity-60"
      >
        {isPending ? 'Wird angemeldet …' : 'Anmelden'}
      </button>
    </form>
  );
}
