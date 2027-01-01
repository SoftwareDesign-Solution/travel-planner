- [14. Registrierung und Anmeldung implementieren](#14-registrierung-und-anmeldung-implementieren)
  - [14.1 Nuxt Auth Utils einrichten](#141-nuxt-auth-utils-einrichten)
  - [14.2 Konto registrieren](#142-konto-registrieren)
  - [14.3 Mit E-Mail und Passwort anmelden](#143-mit-e-mail-und-passwort-anmelden)

Bearbeitungszeit: 50 Minuten

The solution branch for the whole lab is `solution-14-registrierung-und-anmeldung-implementieren`

# 14. Registrierung und Anmeldung implementieren

In dieser Aufgabe bekommt der Travel Planner eigene Benutzerkonten. Sie speichern Passwörter als Hash und merken sich die Anmeldung in einem verschlüsselten Cookie.

**Ausgangslage**

- Die Tabelle `users` ist angelegt. Die Wishlist gehört noch dem Testkonto Anna. Das bleibt bis Aufgabe 17 so, auch wenn Sie sich mit einem anderen Konto anmelden.
- Das Paket `nuxt-auth-utils` ist installiert, aber noch nicht eingebunden.
- Kopieren Sie den Inhalt von `files` aus dem Lab-Ordner in Ihr Projekt. Er enthält das Layout `auth.vue`, die Seiten für Login und Registrierung und die Anzeige der Passwortstärke. In beiden Seiten fehlt das Absenden (`TODO`). Bis zum Ende von 14.1 meldet TypeScript dort Fehler.

## 14.1 Nuxt Auth Utils einrichten

1. Ergänzen Sie `nuxt-auth-utils` in der `nuxt.config.ts` unter `modules`.
2. Erzeugen Sie ein Geheimnis und tragen Sie es als `NUXT_APP_SECRET` in die `.env` ein. In der `.env.example` bleibt die Variable **ohne Wert**:

   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
   ```

3. Erstellen Sie `shared/schemas/auth.schema.ts` mit `loginSchema` und `registerSchema`. Verwenden Sie die Regeln aus `userSchema`. Bei der Registrierung muss der Benutzer den Nutzungsbedingungen zustimmen.
4. Beschreiben Sie in `shared/types/auth.d.ts`, was in der Sitzung steht: `id`, `firstName`, `lastName` und `email`.

**Akzeptanzkriterien**

- [ ] `pnpm typecheck` meldet keine Fehler.
- [ ] `useUserSession().user.value` kennt im Editor die Felder `firstName` und `email`.
- [ ] `git status` zeigt die `.env` nicht an.

**Hinweise**

- Aus dem Geheimnis entsteht der Schlüssel, mit dem das Cookie verschlüsselt wird. Ändern Sie es, sind alle Benutzer abgemeldet.
- Ältere Anleitungen verwenden `NUXT_SESSION_PASSWORD`. Diese Variable wertet die installierte Version nicht mehr aus.
- Beim Login prüfen Sie nur, ob ein Passwort eingegeben ist. Eine Längenprüfung würde Angreifern verraten, welche Regeln gelten.
- Mit `declare module '#auth-utils'` ergänzen Sie die Typen des Moduls.
- Dokumentation: [Nuxt Auth Utils](https://nuxt.com/modules/auth-utils), [Sitzungen in Nuxt](https://nuxt.com/docs/4.x/guide/recipes/sessions-and-authentication)

<details>
<summary>Show solution</summary>
<p>

**/shared/schemas/auth.schema.ts**

```ts
/* Imports */
import { z } from 'zod';

import { userSchema } from './user.schema';

/* Schemas */

/** Login-Formular. */
export const loginSchema = z.object({
  /** Wird wie bei der Registrierung getrimmt und kleingeschrieben. */
  email: userSchema.shape.email,
  // Beim Login keine Längenprüfung: Ein falsches Passwort meldet der Server
  password: z.string().min(1, 'Bitte gib dein Passwort ein.'),
});

/** Registrierungsformular. */
export const registerSchema = userSchema.omit({ id: true }).extend({
  acceptTerms: z
    .boolean()
    .refine((accepted) => accepted, 'Bitte akzeptiere die Nutzungsbedingungen.'),
});

/* Types */

/** Geprüfte Login-Daten (nach Trimmen und Kleinschreibung). */
export type LoginValues = z.infer<typeof loginSchema>;

/** Geprüfte Registrierungsdaten. */
export type RegisterValues = z.infer<typeof registerSchema>;
```

**/shared/types/auth.d.ts**

```ts
/**
 * Typen für nuxt-auth-utils – was in der Sitzung über den Benutzer steht.
 *
 * @remarks
 * nuxt-auth-utils kennt die Felder des Benutzers nicht. Über Module
 * Augmentation von `#auth-utils` sind `session.user` auf dem Server
 * (`requireUserSession`) und `user` im Browser (`useUserSession`) getypt.
 * Gespeichert wird der öffentliche Benutzer ohne Passwort-Hash – das Cookie
 * ist verschlüsselt, landet aber im Browser.
 */

declare module '#auth-utils' {
  /** Angemeldeter Benutzer, wie `PublicUser` aus `shared/schemas/user.schema.ts`. */
  interface User {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
  }
}

export {};
```

**/nuxt.config.ts**

```diff
 export default defineNuxtConfig({
   modules: [
     '@nuxt/ui',
+    // Sitzung im verschlüsselten Cookie (setUserSession, useUserSession, …)
+    'nuxt-auth-utils',
   ],
   devtools: { enabled: true },
   // Sprache der Seite; die Titel-Vorlage steht in app.vue, Funktionen sind hier nicht erlaubt
```

</p>
</details>

## 14.2 Konto registrieren

1. Ergänzen Sie in `auth.service.ts` die Funktion `createUser`. Ist die E-Mail-Adresse vergeben, liefert sie `null`.
2. Erstellen Sie `POST /api/auth/register`:
   - Prüfen Sie die Eingaben mit `registerSchema`.
   - Speichern Sie das Passwort als Hash.
   - Bei einer vergebenen Adresse antworten Sie mit dem Status 409 und einer Meldung.
   - Melden Sie den neuen Benutzer gleich an.
3. Vervollständigen Sie `onSubmit` in `register.vue`.
4. Ersetzen Sie in der Kopfzeile den Button „Registrieren“ durch einen Link.

**Akzeptanzkriterien**

- [ ] Nach der Registrierung erscheint der Katalog.
- [ ] In der Spalte `password_hash` steht ein Text, der mit `$scrypt$` beginnt, nicht das Passwort.
- [ ] Eine zweite Registrierung mit derselben Adresse zeigt „Für diese E-Mail-Adresse gibt es bereits ein Konto.“
- [ ] Die Antwort des Endpunkts enthält keinen Hash.
- [ ] Das Cookie `nuxt-auth-session` hat in den Entwicklertools einen Haken bei `HttpOnly`.

**Hinweise**

- `hashPassword(…)` und `setUserSession(event, { user })` stellt das Modul auf dem Server bereit.
- Legen Sie nur in die Sitzung, was die Oberfläche braucht. Der Browser kann `user` über `/api/_auth/session` lesen.
- Nach dem Anmelden mit `$fetch` weiß der Browser noch nichts davon. `fetch()` aus `useUserSession` liest die Sitzung neu.
- Speichern Sie E-Mail-Adressen in Kleinbuchstaben. Sonst gelten `Anna@…` und `anna@…` als zwei Konten.
- **Prisma statt Drizzle:** Fangen Sie beim `create` den Fehler mit dem Code `P2002` ab.

<details>
<summary>Show solution</summary>
<p>

**/server/api/auth/register.post.ts**

```ts
/* Imports */
import { createError, defineHandler, setResponseStatus } from 'nuxt/server';

import { registerSchema } from '#shared/schemas/auth.schema';

import { createUser } from '../../services/auth.service';

/* Handler */
export default defineHandler(async (event) => {
  const { firstName, lastName, email, password } = await readValidatedForm(event, registerSchema);

  const user = await createUser({
    firstName,
    lastName,
    email,
    passwordHash: await hashPassword(password),
  });
  if (!user) {
    throw createError({
      status: 409,
      message: 'Für diese E-Mail-Adresse gibt es bereits ein Konto.',
    });
  }

  await setUserSession(event, { user });
  setResponseStatus(event, 201);
  return user;
});
```

**/server/services/auth.service.ts**

```diff

 import { users } from '../db/drizzle/schemas/users';
 import { db } from '../utils/db';
+
+/* Interfaces / Types */
+
+/** Benutzer mit Passwort-Hash – nur für die Anmeldung, nie an den Client. */
+export interface UserWithPasswordHash extends PublicUser {
+  passwordHash: string;
+}
+
+/** Daten für einen neuen Benutzer; das Passwort ist bereits gehasht. */
+export interface CreateUserInput {
+  firstName: string;
+  lastName: string;
+  email: string;
+  passwordHash: string;
+}

 /* Functions */

…
   if (!row) throw new Error('Das Testkonto fehlt. Bitte pnpm db:seed ausführen.');
   return row;
 }
+
+/**
+ * Legt einen neuen Benutzer an (Registrierung).
+ *
+ * @param input - Name, E-Mail und bereits gehashtes Passwort
+ * @returns Neuer Benutzer ohne Passwort-Hash; `null`, wenn die E-Mail schon vergeben ist
+ */
+export async function createUser(input: CreateUserInput): Promise<PublicUser | null> {
+  const data = { ...input, email: input.email.toLowerCase() };
+
+  const [row] = await db
+    .insert(users)
+    .values(data)
+    .onConflictDoNothing({ target: users.email })
+    .returning(publicColumns);
+  return row ?? null;
+}
```

**/app/components/AppHeader.vue**

```diff
           >
             Anmelden
           </button>
-          <button
-            type="button"
-            class="btn-primary cursor-pointer"
+          <NuxtLink
+            to="/register"
+            class="btn-primary"
           >
             Registrieren
-          </button>
+          </NuxtLink>
       </div>
     </div>
   </header>
```

**/app/pages/(auth)/register.vue**

```diff
 <script setup lang="ts">
-/** Registrierung `/register` – Konto mit Name, E-Mail und Passwort anlegen. */
-
 /* Imports */
 import { useForm } from '@vuehookform/core';

…
 /** Registriert, meldet damit direkt an und führt zum Ziel. */
 async function onSubmit(values: RegisterValues) {
   formError.value = null;
-  // TODO: Werte mit registerSchema prüfen, an POST /api/auth/register senden, Sitzung neu lesen, weiterleiten
-  console.log(Object.keys(values), fetchSession, redirectTo.value);
+  const data = registerSchema.parse(values);
+  try {
+    await $fetch('/api/auth/register', { method: 'POST', body: data });
+    await fetchSession();
+    await navigateTo(redirectTo.value, { replace: true });
+  } catch (error) {
+    formError.value = toServerErrorMessage(error);
+  }
 }

 /** Submit-Handler: prüft mit dem Schema und ruft bei Erfolg `onSubmit` auf. */
```

</p>
</details>

## 14.3 Mit E-Mail und Passwort anmelden

1. Ergänzen Sie in `auth.service.ts` die Funktion `findUserByEmail`.
2. Erstellen Sie `POST /api/auth/login`. Bei unbekannter Adresse **und** bei falschem Passwort lautet die Antwort gleich: Status 401 und „E-Mail oder Passwort ist falsch.“
3. Sorgen Sie dafür, dass beide Fälle auch ungefähr gleich lange dauern.
4. Vervollständigen Sie `onSubmit` in `login.vue` und verlinken Sie „Anmelden“ in der Kopfzeile.

**Akzeptanzkriterien**

- [ ] Die Anmeldung mit dem Konto aus 14.2 funktioniert, auch mit `GROSSBUCHSTABEN@EXAMPLE.COM`.
- [ ] Falsches Passwort und unbekannte Adresse zeigen dieselbe Meldung.
- [ ] Wer angemeldet ist und `/login` öffnet, landet gleich im Katalog.
- [ ] Der Hash kommt weder in der Antwort noch in der Sitzung vor.

**Hinweise**

- Antwortet der Server bei unbekannten Adressen sofort, lässt sich ausprobieren, wer ein Konto hat. Prüfen Sie deshalb auch dann ein Passwort, und zwar gegen einen beliebigen Hash.
- `verifyPassword(hash, passwort)` vergleicht beide. Bei einem ungültigen Hash, wie dem von Anna, kann die Funktion einen Fehler werfen. Behandeln Sie ihn wie ein falsches Passwort.
- Dokumentation: [OWASP: Authentication](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)

<details>
<summary>Show solution</summary>
<p>

**/server/api/auth/login.post.ts**

```ts
/* Imports */
import { createError, defineHandler } from 'nuxt/server';

import { loginSchema } from '#shared/schemas/auth.schema';

import { findUserByEmail } from '../../services/auth.service';

/* Constants */

const INVALID_CREDENTIALS = 'E-Mail oder Passwort ist falsch.';

/** Hash eines Zufallspassworts für den Zeitausgleich bei unbekannter E-Mail. */
let dummyHash: Promise<string> | undefined;

/* Functions */

/** `verifyPassword`, das bei einem ungültigen Hash `false` liefert. */
async function passwordMatches(hash: string, password: string): Promise<boolean> {
  try {
    return await verifyPassword(hash, password);
  } catch {
    return false;
  }
}

/* Handler */
export default defineHandler(async (event) => {
  const { email, password } = await readValidatedForm(event, loginSchema);
  const user = await findUserByEmail(email);

  if (!user) {
    dummyHash ??= hashPassword(crypto.randomUUID());
    await passwordMatches(await dummyHash, password);
    throw createError({ status: 401, message: INVALID_CREDENTIALS });
  }
  if (!(await passwordMatches(user.passwordHash, password))) {
    throw createError({ status: 401, message: INVALID_CREDENTIALS });
  }

  const { passwordHash: _passwordHash, ...publicUser } = user;
  await setUserSession(event, { user: publicUser });
  return publicUser;
});
```

**/server/services/auth.service.ts**

```diff
 }

 /**
+ * Sucht einen Benutzer anhand seiner E-Mail (Anmeldung).
+ *
+ * @param email - E-Mail-Adresse; wird klein geschrieben verglichen
+ * @returns Benutzer mit Passwort-Hash oder `null`
+ */
+export async function findUserByEmail(email: string): Promise<UserWithPasswordHash | null> {
+  const [row] = await db.select().from(users).where(eq(users.email, email.toLowerCase()));
+  return row ?? null;
+}
+
+/**
  * Legt einen neuen Benutzer an (Registrierung).
  *
  * @param input - Name, E-Mail und bereits gehashtes Passwort
```

**/app/components/AppHeader.vue**

```diff
             @success="navigateTo('/wishlist')"
             @close="isAddDialogOpen = false"
           />
-          <button
-            type="button"
-            class="btn-ghost cursor-pointer"
+          <NuxtLink
+            to="/login"
+            class="btn-ghost"
           >
             Anmelden
-          </button>
+          </NuxtLink>
           <NuxtLink
             to="/register"
             class="btn-primary"
```

**/app/pages/(auth)/login.vue**

```diff
 <script setup lang="ts">
-/** Login-Seite `/login` – Anmeldung mit E-Mail und Passwort. */
-
 /* Imports */
 import { useForm } from '@vuehookform/core';

…
 /** Meldet an, liest die Sitzung neu und führt zum Ziel; Fehler erscheinen über dem Formular. */
 async function onSubmit(values: LoginValues) {
   formError.value = null;
-  // TODO: Werte mit loginSchema prüfen, an POST /api/auth/login senden, Sitzung neu lesen, weiterleiten
-  console.log(Object.keys(values), fetchSession, redirectTo.value);
+  // Vue Hook Form prüft mit dem Schema, gibt aber die Rohwerte weiter; erst
+  // `parse` wendet die Umformungen an (E-Mail getrimmt und kleingeschrieben)
+  const data = loginSchema.parse(values);
+  try {
+    await $fetch('/api/auth/login', { method: 'POST', body: data });
+    await fetchSession();
+    await navigateTo(redirectTo.value, { replace: true });
+  } catch (error) {
+    formError.value = toServerErrorMessage(error);
+  }
 }

 /** Submit-Handler: prüft mit dem Schema und ruft bei Erfolg `onSubmit` auf. */
```

</p>
</details>

## Lösung vergleichen

Zeigt alle Änderungen dieser Aufgabe:

```bash
git diff origin/solution-13-wishlist-nach-aenderungen-aktualisieren origin/solution-14-registrierung-und-anmeldung-implementieren
```
