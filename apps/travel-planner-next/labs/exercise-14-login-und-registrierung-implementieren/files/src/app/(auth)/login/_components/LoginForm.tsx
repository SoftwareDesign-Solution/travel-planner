/**
 * LoginForm – Vorlage: Alle Felder sind da, abgeschickt wird noch nichts.
 */

'use client';

/* Imports */

import { Checkbox } from '@/components/ui/Checkbox';
import { InputField } from '@/components/ui/InputField';
import { PasswordField } from '@/components/ui/PasswordField';

/* Component */
export function LoginForm() {
  /* Render */
  return (
    <form className="flex flex-col gap-6">
      <InputField label="E-Mail" name="email" type="email" autoComplete="email" required />

      <PasswordField label="Passwort" name="password" autoComplete="current-password" required />

      <Checkbox name="remember">Angemeldet bleiben</Checkbox>

      <button
        type="submit"
        className="btn-primary cursor-pointer py-4 text-[15px] disabled:opacity-60"
      >
        Anmelden
      </button>
    </form>
  );
}
