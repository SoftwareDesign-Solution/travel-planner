/**
 * Auth-Actions – Server Actions für Login (und später Registrierung und Abmelden).
 *
 * @remarks
 * Laufen nur auf dem Server; das Formular ruft sie über `useActionState` auf.
 * Ablauf beim Login:
 * 1. Formulardaten mit `loginSchema` prüfen (dieselben Regeln wie im Client).
 * 2. Benutzer per E-Mail suchen und das Passwort mit `verifyPassword` prüfen.
 * 3. Sitzung im Cookie starten (`createSession`) und weiterleiten.
 *
 * Unbekannte E-Mail und falsches Passwort ergeben dieselbe Meldung, damit sich
 * nicht herausfinden lässt, welche Adressen registriert sind (React: Texte von
 * json-server-auth im `apiClient`). Für eine unbekannte E-Mail wird trotzdem
 * ein Hash berechnet, damit die Antwortzeit nichts verrät.
 *
 * React-App zum Vergleich: Thunk `loginUser` im Auth-Slice ruft den Service auf,
 * der Token landet im Store und im Browser-Speicher.
 */

'use server';

/* Imports */
import { redirect } from 'next/navigation';

import { hashPassword, verifyPassword } from '@/lib/password';
import { getRedirectTarget } from '@/lib/redirect';
import { createSession } from '@/lib/session';
import { loginSchema } from '@/schemas/auth.schema';
import { findUserByEmail } from '@/services/auth.service';

/* Interfaces / Types */

/** Zustand des Login-Formulars zwischen zwei Absendevorgängen (`useActionState`). */
export interface LoginState {
  /** Formularweiter Fehler, z. B. „E-Mail oder Passwort ist falsch.“ */
  error?: string;
  /** Fehler je Feld aus `loginSchema`. */
  fieldErrors?: Partial<Record<'email' | 'password', string>>;
  /** Eingaben zum Wiederbefüllen (ohne Passwort). */
  values?: { email: string; remember: boolean };
}

/* Constants */

const INVALID_CREDENTIALS = 'E-Mail oder Passwort ist falsch.';

/** Hash eines Zufallspassworts für den Zeitausgleich bei unbekannter E-Mail. */
let dummyHash: Promise<string> | undefined;

/* Actions */

/**
 * Meldet einen Benutzer an.
 *
 * @param _previous - Vorheriger Zustand (von `useActionState`, hier nicht gebraucht)
 * @param formData - Felder `email`, `password`, `remember` und das versteckte `redirect`
 * @returns Fehlerzustand; bei Erfolg wird stattdessen weitergeleitet
 */
export async function login(_previous: LoginState, formData: FormData): Promise<LoginState> {
  const values = {
    email: String(formData.get('email') ?? ''),
    remember: formData.get('remember') === 'on',
  };

  const parsed = loginSchema.safeParse({ ...values, password: formData.get('password') ?? '' });
  if (!parsed.success) {
    const { fieldErrors } = parsed.error.flatten();
    return {
      values,
      fieldErrors: { email: fieldErrors.email?.[0], password: fieldErrors.password?.[0] },
    };
  }

  const { email, password, remember } = parsed.data;
  const user = await findUserByEmail(email);

  if (!user) {
    dummyHash ??= hashPassword(crypto.randomUUID());
    await verifyPassword(password, await dummyHash);
    return { values, error: INVALID_CREDENTIALS };
  }
  if (!(await verifyPassword(password, user.passwordHash))) {
    return { values, error: INVALID_CREDENTIALS };
  }

  await createSession(user.id, { remember });
  // redirect wirft intern – deshalb außerhalb von try/catch
  redirect(getRedirectTarget(formData.get('redirect')));
}
