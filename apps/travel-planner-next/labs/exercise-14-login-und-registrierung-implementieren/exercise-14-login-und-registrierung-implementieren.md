- [14. Login und Registrierung implementieren](#14-login-und-registrierung-implementieren)
  - [14.1 Registrierung](#141-registrierung)
  - [14.2 Anmeldung](#142-anmeldung)

Bearbeitungszeit: 50 Minuten

The solution branch for the whole lab is `solution-14-login-und-registrierung-implementieren`

# 14. Login und Registrierung implementieren

In dieser Aufgabe registrieren sich Benutzer und melden sich mit E-Mail und Passwort an. Die Prüfung läuft vollständig auf dem Server.

**Ausgangslage**

- `registerSchema`, `loginSchema`, `hashPassword` und `verifyPassword` sind fertig.
- Kopieren Sie den Inhalt von `files` aus dem Lab-Ordner in Ihr Projekt:
  - Die Route Group `(auth)` enthält Layout und Seiten für `/login` und `/register`.
  - `RegisterForm` und `LoginForm` sind Vorlagen mit allen Feldern. Sie schicken noch nichts ab.
  - `password-strength.ts` berechnet die Stärke eines Passworts für das Formular.
- `Checkbox`, `PasswordField` und `FormError` liegen in `src/components/ui`.
- Die Session folgt erst in Aufgabe 15. Bis dahin zeigen Header und Wishlist weiterhin Annas Daten, auch nach einer erfolgreichen Anmeldung.

## 14.1 Registrierung

1. Erstellen Sie `src/services/auth.service.ts`:

   | Funktion | Ergebnis |
   | --- | --- |
   | `findUserByEmail(email)` | Benutzer **mit** Passwort-Hash oder `null` |
   | `findUserById(id)` | Benutzer **ohne** Passwort-Hash oder `null`; Sie brauchen die Funktion in Aufgabe 15 |
   | `createUser(input)` | Neuer Benutzer ohne Passwort-Hash; `null`, wenn die E-Mail schon vergeben ist |

2. Erstellen Sie in `src/actions/auth.actions.ts` die Server Action `register` für `useActionState`:
   - Sie liest die Felder aus `FormData` und prüft sie mit `registerSchema`.
   - Bei Fehlern liefert sie Meldungen je Feld und die Eingaben zurück, aber nie das Passwort.
   - Ist alles gültig, speichert sie den Benutzer mit gehashtem Passwort und leitet zu `/destinations` weiter.
3. Verbinden Sie `RegisterForm` mit der Action. Zeigen Sie die Fehler an den Feldern an und behalten Sie die Eingaben nach einem Fehler.
4. Ersetzen Sie im `AppHeader` die Buttons „Anmelden“ und „Registrieren“ durch Links zu `/login` und `/register`.

**Akzeptanzkriterien**

- [ ] Nach einer Registrierung landen Sie im Katalog. In der Tabelle `users` steht der neue Benutzer. `password_hash` beginnt mit `scrypt$`.
- [ ] Registrieren Sie dieselbe E-Mail ein zweites Mal in Großbuchstaben, erscheint „Für diese E-Mail-Adresse gibt es bereits ein Konto.“
- [ ] Nach einem Fehler sind Vorname, Nachname und E-Mail noch ausgefüllt, das Passwort ist leer.
- [ ] Ein Passwort mit sieben Zeichen lehnt der Server ab. Die Meldung steht am Feld.

**Hinweise**

- `<form action={formAction}>` übergibt der Action die Werte als `FormData`. React Hook Form brauchen Sie hier nicht.
- Eine Checkbox fehlt in `FormData`, wenn sie nicht angehakt ist. Sonst hat sie den Wert `on`.
- Prüfen Sie nicht vorher, ob es die E-Mail schon gibt. Zwei gleichzeitige Registrierungen kämen sonst beide durch. `onConflictDoNothing({ target: users.email })` überlässt das der Datenbank.
- `redirect` löst intern einen Fehler aus. Rufen Sie es außerhalb von `try`/`catch` auf.
- React leert ein Formular nach der Action. Deshalb liefert die Action die Eingaben für `defaultValue` zurück.
- **Prisma statt Drizzle:** `create` löst bei doppelter E-Mail den Fehler `P2002` aus. Fangen Sie ihn ab und liefern Sie `null`.
- Dokumentation: [Authentifizierung](https://nextjs.org/docs/app/guides/authentication), [redirect](https://nextjs.org/docs/app/api-reference/functions/redirect)

<details>
<summary>Show solution</summary>
<p>

**/src/services/auth.service.ts**

```ts
/* Imports */
import 'server-only';
import { eq } from 'drizzle-orm';

import type { PublicUser } from '@/schemas/user.schema';

import { db } from '@/db/drizzle/client';
import { users } from '@/db/drizzle/schemas/users';

/* Interfaces / Types */

/** Benutzer mit Passwort-Hash – nur für die Anmeldung, nie an den Client. */
export interface UserWithPasswordHash extends PublicUser {
  passwordHash: string;
}

/** Daten für einen neuen Benutzer; das Passwort ist bereits gehasht. */
export interface CreateUserInput {
  firstName: string;
  lastName: string;
  email: string;
  passwordHash: string;
}

/* Functions */

/** Spalten eines `PublicUser`, ohne Passwort-Hash. */
const publicColumns = {
  id: users.id,
  firstName: users.firstName,
  lastName: users.lastName,
  email: users.email,
};

/**
 * Sucht einen Benutzer anhand seiner E-Mail (Anmeldung).
 *
 * @param email - E-Mail-Adresse; wird klein geschrieben verglichen
 * @returns Benutzer mit Passwort-Hash oder `null`
 */
export async function findUserByEmail(email: string): Promise<UserWithPasswordHash | null> {
  const [row] = await db.select().from(users).where(eq(users.email, email.toLowerCase()));
  return row ?? null;
}

/**
 * Lädt einen Benutzer anhand seiner ID, z. B. für die aktuelle Sitzung.
 *
 * @param id - ID des Benutzers
 * @returns Benutzer ohne Passwort-Hash oder `null`
 */
export async function findUserById(id: number): Promise<PublicUser | null> {
  const [row] = await db.select(publicColumns).from(users).where(eq(users.id, id));
  return row ?? null;
}

/**
 * Legt einen neuen Benutzer an (Registrierung).
 *
 * @param input - Name, E-Mail und bereits gehashtes Passwort
 * @returns Neuer Benutzer ohne Passwort-Hash; `null`, wenn die E-Mail schon vergeben ist
 */
export async function createUser(input: CreateUserInput): Promise<PublicUser | null> {
  const data = { ...input, email: input.email.toLowerCase() };

  const [row] = await db
    .insert(users)
    .values(data)
    .onConflictDoNothing({ target: users.email })
    .returning(publicColumns);
  return row ?? null;
}
```

**/src/actions/auth.actions.ts** (Ausschnitt; `EMAIL_TAKEN` ist „Für diese E-Mail-Adresse gibt es bereits ein Konto.“)

```ts
/** Zustand des Registrierungsformulars zwischen zwei Absendevorgängen (`useActionState`). */
export interface RegisterState {
  /** Formularweiter Fehler, z. B. bei bereits vergebener E-Mail. */
  error?: string;

/**
 * Registriert einen Benutzer und meldet ihn direkt an.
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

  // redirect wirft intern – deshalb außerhalb von try/catch
  redirect('/destinations');
}
```

**/src/app/(auth)/register/_components/RegisterForm.tsx**

```tsx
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

/* Component */
export function RegisterForm() {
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
```

**/src/components/AppHeader.tsx**

```diff
         <div className="flex flex-wrap items-center gap-2.5">
           <button type="button" className="btn-ghost cursor-pointer">
             <span aria-hidden="true">✦ </span>KI-Vorschläge
           </button>
           <AddWishlistEntryButton />
-          <button type="button" className="btn-ghost cursor-pointer">
-            Anmelden
-          </button>
-          <button type="button" className="btn-primary cursor-pointer">
-            Registrieren
-          </button>
+          <Link href="/login" className="btn-ghost">
+            Anmelden
+          </Link>
+          <Link href="/register" className="btn-primary">
+            Registrieren
+          </Link>
         </div>
       </div>
```

</p>
</details>

## 14.2 Anmeldung

1. Ergänzen Sie in `auth.actions.ts` die Server Action `login`. Sie prüft die Eingaben mit `loginSchema`, sucht den Benutzer und vergleicht das Passwort.
2. Stimmt etwas nicht, liefert sie immer dieselbe Meldung: „E-Mail oder Passwort ist falsch.“ Sie verrät nicht, ob es die E-Mail gibt.
3. Berechnen Sie auch bei unbekannter E-Mail einen Hash. Sonst verrät die kürzere Antwortzeit, dass es die Adresse nicht gibt.
4. Verbinden Sie `LoginForm` mit der Action.

**Akzeptanzkriterien**

- [ ] Mit dem richtigen Passwort landen Sie im Katalog.
- [ ] Bei falschem Passwort und bei unbekannter E-Mail erscheint dieselbe Meldung. Die E-Mail bleibt ausgefüllt.
- [ ] Beide Antworten dauern etwa gleich lang. Vergleichen Sie die Zeiten im Netzwerk-Tab.
- [ ] Mit `anna@example.com` und dem Passwort `kein-passwort` ist keine Anmeldung möglich.
- [ ] `pnpm build` läuft ohne Fehler durch.

**Hinweise**

- Den Hash für den Vergleich bei unbekannter E-Mail müssen Sie nur einmal berechnen. Merken Sie sich das Promise in einer Variablen der Datei.
- Eine Datei mit `'use server'` darf nur asynchrone Funktionen exportieren. Typen sind erlaubt, Konstanten nur ohne `export`.
- Dokumentation: [useActionState](https://react.dev/reference/react/useActionState)

<details>
<summary>Show solution</summary>
<p>

**/src/actions/auth.actions.ts** (vollständig)

```ts
'use server';

/* Imports */
import { redirect } from 'next/navigation';
import { z } from 'zod';

import { hashPassword, verifyPassword } from '@/lib/password';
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

  // redirect wirft intern – deshalb außerhalb von try/catch
  redirect('/destinations');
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

  // redirect wirft intern – deshalb außerhalb von try/catch
  redirect('/destinations');
}
```

**/src/app/(auth)/login/_components/LoginForm.tsx**

```tsx
'use client';

/* Imports */
import { useActionState } from 'react';

import { login, type LoginState } from '@/actions/auth.actions';
import { Checkbox } from '@/components/ui/Checkbox';
import { FormError } from '@/components/ui/FormError';
import { InputField } from '@/components/ui/InputField';
import { PasswordField } from '@/components/ui/PasswordField';

/* Component */
export function LoginForm() {
  /* Hooks (Formular) */
  const [state, formAction, isPending] = useActionState<LoginState, FormData>(login, {});

  /* Render */
  return (
    <form action={formAction} className="flex flex-col gap-6">
      <FormError message={state.error} />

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
```

</p>
</details>

## Lösung vergleichen

Zeigt alle Änderungen dieser Aufgabe:

```bash
git diff origin/solution-13-authentifizierung-konfigurieren origin/solution-14-login-und-registrierung-implementieren
```
