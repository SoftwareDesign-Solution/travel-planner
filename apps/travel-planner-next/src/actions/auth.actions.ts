/**
 * Auth-Actions – Server Actions für Login, Registrierung und Abmelden.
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
 *
 * @workshop next
 * @exercise next/14.1 Login und Registrierung implementieren\Registrierung
 */

'use server';

/* Imports */
import { redirect } from 'next/navigation';
import { z } from 'zod';

import { hashPassword, verifyPassword } from '@/lib/password';
/** @exercise-begin next/16.2 Persönlichen Bereich des Travel Planners schützen\Nach der Anmeldung zurückkehren */
/** @solution-start */
import { getRedirectTarget } from '@/lib/redirect';
/** @solution-end */
/** @exercise-end */
/** @exercise-begin next/15.1 Benutzerbezogene Navigation erstellen\Session erstellen und prüfen */
/** @solution-start */
import { createSession, deleteSession } from '@/lib/session';
/** @solution-end */
/** @exercise-end */
import { loginSchema, registerSchema } from '@/schemas/auth.schema';
import { createUser, findUserByEmail } from '@/services/auth.service';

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
const EMAIL_TAKEN = 'Für diese E-Mail-Adresse gibt es bereits ein Konto.';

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
    const { fieldErrors } = z.flattenError(parsed.error);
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

  /** @exercise-begin next/15.1 Benutzerbezogene Navigation erstellen\Session erstellen und prüfen */
  /** @solution-start */
  await createSession(user.id, { remember });
  /** @solution-end */
  /** @exercise-end */
  // redirect wirft intern – deshalb außerhalb von try/catch
  /** @exercise-begin next/16.2 Persönlichen Bereich des Travel Planners schützen\Nach der Anmeldung zurückkehren */
  /** @solution-start */
  redirect(getRedirectTarget(formData.get('redirect')));
  /** @solution-end */
  /** @exercise-starter
  redirect('/destinations');
  */
  /** @exercise-end */
}

/** Zustand des Registrierungsformulars zwischen zwei Absendevorgängen (`useActionState`). */
export interface RegisterState {
  /** Formularweiter Fehler, z. B. bei bereits vergebener E-Mail. */
  error?: string;
  /** Fehler je Feld aus `registerSchema`. */
  fieldErrors?: Partial<
    Record<'firstName' | 'lastName' | 'email' | 'password' | 'acceptTerms', string>
  >;
  /** Eingaben zum Wiederbefüllen (ohne Passwort). */
  values?: { firstName: string; lastName: string; email: string; acceptTerms: boolean };
}

/**
 * Registriert einen Benutzer und meldet ihn direkt an.
 *
 * @remarks
 * Ablauf wie beim Login: Eingaben mit `registerSchema` prüfen, Passwort mit
 * `hashPassword` hashen, Benutzer anlegen, Sitzung starten, weiterleiten. Ist
 * die E-Mail schon vergeben, liefert `createUser` `null` (Unique-Index auf
 * `users.email`) – dieselbe Meldung wie in der React-App.
 *
 * Die Sitzung endet mit dem Browser („Angemeldet bleiben“ gibt es nur beim
 * Login; React: Registrierung speichert im `sessionStorage`).
 *
 * @param _previous - Vorheriger Zustand (von `useActionState`, hier nicht gebraucht)
 * @param formData - Felder `firstName`, `lastName`, `email`, `password`, `acceptTerms` und das versteckte `redirect`
 * @returns Fehlerzustand; bei Erfolg wird stattdessen weitergeleitet
 */
export async function register(
  _previous: RegisterState,
  formData: FormData,
): Promise<RegisterState> {
  const values = {
    firstName: String(formData.get('firstName') ?? ''),
    lastName: String(formData.get('lastName') ?? ''),
    email: String(formData.get('email') ?? ''),
    acceptTerms: formData.get('acceptTerms') === 'on',
  };

  const parsed = registerSchema.safeParse({ ...values, password: formData.get('password') ?? '' });
  if (!parsed.success) {
    const { fieldErrors } = z.flattenError(parsed.error);
    return {
      values,
      fieldErrors: {
        firstName: fieldErrors.firstName?.[0],
        lastName: fieldErrors.lastName?.[0],
        email: fieldErrors.email?.[0],
        password: fieldErrors.password?.[0],
        acceptTerms: fieldErrors.acceptTerms?.[0],
      },
    };
  }

  const { firstName, lastName, email, password } = parsed.data;
  const user = await createUser({
    firstName,
    lastName,
    email,
    passwordHash: await hashPassword(password),
  });
  if (!user) return { values, error: EMAIL_TAKEN };

  /** @exercise-begin next/15.1 Benutzerbezogene Navigation erstellen\Session erstellen und prüfen */
  /** @solution-start */
  await createSession(user.id, { remember: false });
  /** @solution-end */
  /** @exercise-end */
  // redirect wirft intern – deshalb außerhalb von try/catch
  /** @exercise-begin next/16.2 Persönlichen Bereich des Travel Planners schützen\Nach der Anmeldung zurückkehren */
  /** @solution-start */
  redirect(getRedirectTarget(formData.get('redirect')));
  /** @solution-end */
  /** @exercise-starter
  redirect('/destinations');
  */
  /** @exercise-end */
}

/** @exercise-begin next/15.2 Benutzerbezogene Navigation erstellen\Navigation anpassen */
/** @solution-start */
/**
 * Meldet den Benutzer ab und führt zum Katalog.
 *
 * @remarks
 * Löscht das Sitzungs-Cookie und leitet auf dem Server weiter. Nach einer
 * Server Action mit `redirect` lädt Next.js die Seite samt Layout neu vom
 * Server – der Header zeigt danach wieder Anmelden und Registrieren.
 *
 * React braucht dafür die eigene Route `/logout`, damit `ProtectedRoutes` nicht
 * auf das Abmelden reagiert und zum Login umleitet. Hier gibt es dieses Problem
 * nicht: Geschützte Seiten prüfen die Sitzung auf dem Server, und die
 * Weiterleitung passiert, bevor eine geschützte Seite erneut gerendert wird.
 */
export async function logout(): Promise<void> {
  await deleteSession();
  redirect('/destinations');
}
/** @solution-end */
/** @exercise-end */
