- [15. Benutzerbezogene Navigation erstellen](#15-benutzerbezogene-navigation-erstellen)
  - [15.1 Session erstellen und prüfen](#151-session-erstellen-und-prüfen)
  - [15.2 Navigation anpassen](#152-navigation-anpassen)

Bearbeitungszeit: 60 Minuten

The solution branch for the whole lab is `solution-15-benutzerbezogene-navigation-erstellen`

# 15. Benutzerbezogene Navigation erstellen

In dieser Aufgabe bleiben Benutzer nach dem Login angemeldet. Ein verschlüsseltes Cookie ersetzt das Testkonto Anna, und die Navigation zeigt, wer angemeldet ist.

**Ausgangslage**

- Registrierung und Login prüfen die Daten, merken sich die Anmeldung aber nicht.
- `src/lib/session.ts` liefert immer das Testkonto Anna.
- Kopieren Sie `UserMenu.tsx` aus dem Lab-Ordner in Ihr Projekt. Das Menü zeigt Name und E-Mail und braucht die Action `logout` aus dieser Aufgabe.

## 15.1 Session erstellen und prüfen

1. Erzeugen Sie ein Geheimnis und tragen Sie es als `SESSION_SECRET` in die `.env` ein. Ergänzen Sie die Variable **ohne Wert** in der `.env.example`:

   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
   ```

2. Erstellen Sie `src/lib/session-crypto.ts`. Der Inhalt der Session besteht nur aus `userId` und `expiresAt`:
   - `encryptSession(payload, secret)` verschlüsselt den Inhalt mit `aes-256-gcm`.
   - `decryptSession(value, secret)` liefert den Inhalt. Ist der Wert verändert, ungültig oder abgelaufen, liefert sie `null`.
   - Ein Geheimnis mit weniger als 32 Zeichen lehnen Sie mit einer Fehlermeldung ab.
3. Ersetzen Sie den Inhalt von `src/lib/session.ts`:

   | Funktion | Aufgabe |
   | --- | --- |
   | `createSession(userId, { remember })` | Cookie setzen, sieben Tage gültig |
   | `deleteSession()` | Cookie löschen |
   | `getSession()` | Cookie lesen und entschlüsseln |
   | `getCurrentUser()` | Benutzer aus der Datenbank oder `null` |
   | `verifySession(redirectTo?)` | `{ userId, user }`; ohne Anmeldung zum Login weiterleiten |

4. Rufen Sie `createSession` nach Login und Registrierung auf. Ergänzen Sie die Server Action `logout`.
5. Entfernen Sie das Testkonto aus dem Seed-Skript und löschen Sie Anna in Drizzle Studio.

**Akzeptanzkriterien**

- [ ] Nach dem Login gibt es das Cookie `travel_planner_session`. In den Entwicklertools steht bei `HttpOnly` ein Haken und bei `SameSite` der Wert `Lax`.
- [ ] Der Wert des Cookies ist nicht lesbar. `document.cookie` zeigt ihn in der Konsole nicht an.
- [ ] Mit „Angemeldet bleiben“ hat das Cookie ein Ablaufdatum in sieben Tagen, ohne den Haken steht dort „Sitzung“.
- [ ] Ändern Sie ein Zeichen im Wert des Cookies und laden Sie die Seite neu, sind Sie abgemeldet.
- [ ] Ohne Anmeldung führt `/wishlist` zum Login.
- [ ] `.env` steht nicht in `git status`.

**Hinweise**

- `cookies()` liefert ein Promise. Setzen und löschen können Sie Cookies nur in Server Actions und Route Handlers.
- GCM liefert neben dem verschlüsselten Text ein `authTag`. Speichern Sie `iv`, `authTag` und Text zusammen als `base64url`. Verändert jemand den Wert, schlägt das Entschlüsseln fehl.
- Der Schlüssel muss genau 32 Byte lang sein: `createHash('sha256').update(secret).digest()`.
- Setzen Sie `httpOnly`, `sameSite: 'lax'`, `path: '/'` und in der Produktion `secure`. Ohne `expires` verschwindet das Cookie mit dem Schließen des Browsers.
- Rufen Sie in `getSession` nach `cookies()` auch `await connection()` aus `next/server` auf. Mit Cache Components darf die aktuelle Uhrzeit erst bei der Anfrage gelesen werden. Sonst meldet Next.js einen Fehler zu `Date.now()`.
- Umschließen Sie `getSession` und `getCurrentUser` mit `cache` aus React. Dann fragt eine Seite die Datenbank nur einmal, auch wenn Header und Seite den Benutzer brauchen.
- Nach einer Änderung an der `.env` lädt `pnpm dev` die Werte neu. Zur Sicherheit starten Sie den Server neu.
- Dokumentation: [Session Management](https://nextjs.org/docs/app/guides/authentication#session-management), [cookies](https://nextjs.org/docs/app/api-reference/functions/cookies), [connection](https://nextjs.org/docs/app/api-reference/functions/connection)

<details>
<summary>Show solution</summary>
<p>

**/src/lib/session-crypto.ts**

```ts
/* Imports */
import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto';
import { z } from 'zod';

/* Constants */

const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 12;
const TAG_LENGTH = 16;

/** Mindestlänge des Schlüssels in `SESSION_SECRET`. */
export const SESSION_SECRET_MIN_LENGTH = 32;

/* Schemas */

/** Inhalt der Sitzung im Cookie. */
export const sessionPayloadSchema = z.object({
  /** ID des angemeldeten Benutzers. */
  userId: z.int().positive(),
  /** Ablaufzeitpunkt in Millisekunden seit 1970. */
  expiresAt: z.number().int().positive(),
});

/* Types */

export type SessionPayload = z.infer<typeof sessionPayloadSchema>;

/* Functions */

/** Leitet aus dem Geheimnis einen Schlüssel mit genau 32 Byte ab. */
function toKey(secret: string): Buffer {
  if (secret.length < SESSION_SECRET_MIN_LENGTH) {
    throw new Error(
      `SESSION_SECRET muss mindestens ${SESSION_SECRET_MIN_LENGTH} Zeichen lang sein – siehe .env.example`,
    );
  }
  return createHash('sha256').update(secret).digest();
}

/**
 * Verschlüsselt den Inhalt einer Sitzung.
 *
 * @param payload - Inhalt der Sitzung
 * @param secret - Geheimnis aus `SESSION_SECRET`
 * @returns Cookie-Wert
 */
export function encryptSession(payload: SessionPayload, secret: string): string {
  const iv = randomBytes(IV_LENGTH);
  const cipher = createCipheriv(ALGORITHM, toKey(secret), iv);
  const ciphertext = Buffer.concat([
    cipher.update(JSON.stringify(sessionPayloadSchema.parse(payload)), 'utf8'),
    cipher.final(),
  ]);
  return Buffer.concat([iv, cipher.getAuthTag(), ciphertext]).toString('base64url');
}

/**
 * Entschlüsselt einen Cookie-Wert und prüft den Inhalt.
 *
 * @param value - Cookie-Wert
 * @param secret - Geheimnis aus `SESSION_SECRET`
 * @param now - Aktueller Zeitpunkt (für Tests)
 * @returns Inhalt der Sitzung oder `null`, wenn der Wert ungültig, verändert oder abgelaufen ist
 */
export function decryptSession(
  value: string | undefined,
  secret: string,
  now: number = Date.now(),
): SessionPayload | null {
  if (!value) return null;
  try {
    const data = Buffer.from(value, 'base64url');
    const iv = data.subarray(0, IV_LENGTH);
    const tag = data.subarray(IV_LENGTH, IV_LENGTH + TAG_LENGTH);
    const ciphertext = data.subarray(IV_LENGTH + TAG_LENGTH);

    const decipher = createDecipheriv(ALGORITHM, toKey(secret), iv);
    decipher.setAuthTag(tag);
    const json = Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString('utf8');

    const payload = sessionPayloadSchema.parse(JSON.parse(json));
    return payload.expiresAt > now ? payload : null;
  } catch {
    // Verändert, mit anderem Schlüssel erzeugt oder kaputt: wie „nicht angemeldet“
    return null;
  }
}
```

**/src/lib/session.ts**

```ts
/* Imports */
import 'server-only';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import { cache } from 'react';

import type { PublicUser } from '@/schemas/user.schema';

import { findUserById } from '@/services/auth.service';

import { decryptSession, encryptSession, type SessionPayload } from './session-crypto';

/* Constants */

/** Name des Cookies. */
export const SESSION_COOKIE = 'travel_planner_session';

/** Gültigkeit einer Sitzung: 7 Tage. */
export const SESSION_DURATION_MS = 7 * 24 * 60 * 60 * 1000;

/* Functions */

/** Geheimnis aus der Umgebung; ohne es gibt es keine Anmeldung. */
function getSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret) {
    throw new Error('SESSION_SECRET fehlt – siehe .env.example');
  }
  return secret;
}

/**
 * Startet eine Sitzung, z. B. nach Login oder Registrierung (nur in Server Actions).
 *
 * @param userId - ID des angemeldeten Benutzers
 * @param options - `remember`: Cookie über das Schließen des Browsers hinaus behalten
 */
export async function createSession(
  userId: number,
  { remember = false }: { remember?: boolean } = {},
): Promise<void> {
  const expiresAt = Date.now() + SESSION_DURATION_MS;
  const cookieStore = await cookies();

  cookieStore.set(SESSION_COOKIE, encryptSession({ userId, expiresAt }, getSecret()), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    // Ohne expires ein Sitzungs-Cookie; der Ablauf steht trotzdem im Inhalt
    ...(remember && { expires: new Date(expiresAt) }),
  });
}

/** Beendet die Sitzung („Abmelden“, nur in Server Actions). */
export async function deleteSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}

/**
 * Liest die Sitzung aus dem Cookie.
 *
 * @returns Inhalt der Sitzung oder `null`, wenn niemand angemeldet ist
 */
export const getSession = cache(async (): Promise<SessionPayload | null> => {
  const cookieStore = await cookies();
  // Der Ablauf wird mit der aktuellen Uhrzeit verglichen: erst bei der Anfrage, nie beim Vorbereiten
  await connection();
  return decryptSession(cookieStore.get(SESSION_COOKIE)?.value, getSecret());
});

/**
 * Liefert den angemeldeten Benutzer, frisch aus der Datenbank.
 *
 * @returns Benutzer ohne Passwort-Hash oder `null`
 */
export const getCurrentUser = cache(async (): Promise<PublicUser | null> => {
  const session = await getSession();
  return session ? findUserById(session.userId) : null;
});

/** Geprüfte Sitzung: ID und Daten des angemeldeten Benutzers. */
export interface VerifiedSession {
  userId: number;
  user: PublicUser;
}

/**
 * Verlangt eine Anmeldung, z. B. in geschützten Seiten oder in Server Actions.
 *
 * @param redirectTo - Seite, auf die nach dem Login zurückgeleitet wird
 * @returns Geprüfte Sitzung; ohne Anmeldung leitet die Funktion zum Login weiter
 */
export async function verifySession(redirectTo?: string): Promise<VerifiedSession> {
  const user = await getCurrentUser();
  if (!user) {
    redirect(redirectTo ? `/login?redirect=${encodeURIComponent(redirectTo)}` : '/login');
  }
  return { userId: user.id, user };
}
```

**/src/actions/auth.actions.ts**

```diff
 
 import { hashPassword, verifyPassword } from '@/lib/password';
+import { createSession, deleteSession } from '@/lib/session';
 import { loginSchema, registerSchema } from '@/schemas/auth.schema';
 import { createUser, findUserByEmail } from '@/services/auth.service';
…
   }
 
+  await createSession(user.id, { remember });
   // redirect wirft intern – deshalb außerhalb von try/catch
   redirect('/destinations');
…
   if (!user) return { values, error: EMAIL_TAKEN };
 
+  await createSession(user.id, { remember: false });
   // redirect wirft intern – deshalb außerhalb von try/catch
   redirect('/destinations');
 }
+
+/** Meldet den Benutzer ab und führt zum Katalog. */
+export async function logout(): Promise<void> {
+  await deleteSession();
+  redirect('/destinations');
+}
```

**/src/db/drizzle/seed.ts**

```diff
 import { destinationSchema } from '../../schemas/destination.schema';
 import { destinations } from './schemas/destinations';
-import { users } from './schemas/users';
 
 /* Verbindung */
…
 }
 
-// Testkonto für die Wishlist, bis es die Anmeldung gibt. Der Hash passt zu keinem Passwort
-async function seedTestUser() {
-  await db
-    .insert(users)
-    .values({
-      email: 'anna@example.com',
-      firstName: 'Anna',
-      lastName: 'Test',
-      passwordHash: 'kein-passwort',
-    })
-    .onConflictDoNothing({ target: users.email });
-}
-
 try {
   const count = await seedDestinations();
   console.log(`${count} Reiseziele eingespielt.`);
-  await seedTestUser();
-  console.log('Testkonto Anna ist vorhanden.');
 } finally {
   await db.$client.end();
```

**/.env.example** (Ergänzung)

```bash
# Geheimnis zum Verschlüsseln der Session, mindestens 32 Zeichen
SESSION_SECRET=
```

</p>
</details>

## 15.2 Navigation anpassen

1. Zeigen Sie im `AppHeader` je nach Anmeldung:
   - **angemeldet:** „+ Ziel hinzufügen“ und das `UserMenu`
   - **nicht angemeldet:** „Anmelden“ und „Registrieren“, dazu den Hinweis „Login nötig“ neben „Meine Wishlist“
2. Geben Sie dem `AddToWishlistButton` die Prop `isAuthenticated`. Gäste führt der Klick zu `/login?redirect=…`. Der Parameter enthält die aktuelle Adresse samt Filter.
3. Wer schon angemeldet ist und `/login` oder `/register` aufruft, landet im Katalog. Legen Sie den Teil der Seite, der die Session liest, in eine eigene Suspense-Grenze.

**Akzeptanzkriterien**

- [ ] Nach dem Login zeigt der Header sofort die Initialen. Im Menü stehen Name und E-Mail.
- [ ] „Abmelden“ führt zum Katalog. Der Header zeigt wieder „Anmelden“ und „Registrieren“.
- [ ] Klicken Sie als Gast unter `/destinations?season=Sommer` auf „+ Zur Wishlist“, steht `redirect=%2Fdestinations%3Fseason%3DSommer` in der Adresse des Logins.
- [ ] Angemeldet führt `/login` direkt zum Katalog.
- [ ] Im Terminal und in der Konsole des Browsers stehen keine Fehler. `pnpm build` läuft durch.

**Hinweise**

- Der `AppHeader` darf den Benutzer selbst laden, weil er eine Server Component ist. Die Suspense-Grenze dafür gibt es seit Aufgabe 12.
- Eine Suspense-Grenze im Layout reicht für `/login` und `/register` nicht. Beim Wechsel zwischen den beiden Seiten bleibt das Layout stehen, die Grenze muss deshalb in der Seite liegen.
- `usePathname` und `useSearchParams` liefern die aktuelle Adresse, `encodeURIComponent` macht sie sicher für die URL.
- Das Ziel in `redirect` wertet der Login erst in Aufgabe 16 aus.
- Dokumentation: [Suspense](https://react.dev/reference/react/Suspense)

<details>
<summary>Show solution</summary>
<p>

**/src/components/AppHeader.tsx**

```diff
 import Link from 'next/link';
 
+import { getCurrentUser } from '@/lib/session';
+
 import { NavLink } from './ui/NavLink';
+import { UserMenu } from './UserMenu';
 import { AddWishlistEntryButton } from './wishlist/AddWishlistEntryButton';
 
 /* Component */
-export function AppHeader() {
+export async function AppHeader() {
+  const user = await getCurrentUser();
+
   /* Render */
   return (
…
           >
             <NavLink href="/destinations">Ziele entdecken</NavLink>
-            <NavLink href="/wishlist">Meine Wishlist</NavLink>
+            <NavLink href="/wishlist">
+              Meine Wishlist
+              {/* Hinweis nur ohne Anmeldung */}
+              {!user && (
+                <span className="ml-1.5 rounded bg-shell px-1.5 py-0.5 font-mono text-[10px] text-ink-mute">
+                  Login nötig
+                </span>
+              )}
+            </NavLink>
             <button
               type="button"
               className="focus-ring cursor-pointer rounded border-b-2 border-transparent pb-1 hover:text-ink"
             >
               Meine Reisen
             </button>
           </nav>
         </div>
…
         {/* `flex-wrap`: Ohne Anmeldung stehen hier mehrere Buttons, zu breit für kleine Handys */}
         <div className="flex flex-wrap items-center gap-2.5">
           <button type="button" className="btn-ghost cursor-pointer">
             <span aria-hidden="true">✦ </span>KI-Vorschläge
           </button>
-          <AddWishlistEntryButton />
-          <Link href="/login" className="btn-ghost">
-            Anmelden
-          </Link>
-          <Link href="/register" className="btn-primary">
-            Registrieren
-          </Link>
+          {user ? (
+            <>
+              <AddWishlistEntryButton />
+              <UserMenu user={user} />
+            </>
+          ) : (
+            <>
+              <Link href="/login" className="btn-ghost">
+                Anmelden
+              </Link>
+              <Link href="/register" className="btn-primary">
+                Registrieren
+              </Link>
+            </>
+          )}
         </div>
       </div>
```

**/src/components/wishlist/AddToWishlistButton.tsx**

```diff
 
 /* Imports */
+import { usePathname, useRouter, useSearchParams } from 'next/navigation';
 import { useState, useTransition } from 'react';
 
…
   /** Reiseziel ist schon in der Wishlist. */
   added: boolean;
+  /** Benutzer ist angemeldet; sonst führt der Klick zum Login. */
+  isAuthenticated: boolean;
 }
 
 /* Component */
-export function AddToWishlistButton({ destinationId, title, added }: AddToWishlistButtonProps) {
+export function AddToWishlistButton({
+  destinationId,
+  title,
+  added,
+  isAuthenticated,
+}: AddToWishlistButtonProps) {
   /* Hooks */
+  const router = useRouter();
+  const pathname = usePathname();
+  const searchParams = useSearchParams();
   const [isPending, startTransition] = useTransition();
 
…
   /* Functions / Event Handlers */
   function handleAdd() {
+    if (!isAuthenticated) {
+      // Gäste zum Login schicken; danach geht es mit denselben Filtern hierher zurück
+      const query = searchParams.toString();
+      const from = query ? `${pathname}?${query}` : pathname;
+      router.push(`/login?redirect=${encodeURIComponent(from)}`);
+      return;
+    }
+
     setError(null);
     startTransition(async () => {
```

**/src/app/(main)/destinations/(overview)/page.tsx**

```diff
                   title={destination.title}
                   added={wishlistIds.has(destination.id)}
+                  isAuthenticated={user !== null}
                 />
               )}
```

**/src/app/(main)/destinations/[slug]/_components/DestinationDetail.tsx**

```diff
                 title={destination.title}
                 added={wishlistEntry !== null}
+                isAuthenticated={user !== null}
               />
             </div>
```

**/src/app/(auth)/login/page.tsx** (`/register` entsprechend)

```diff
 
 import Link from 'next/link';
+import { redirect } from 'next/navigation';
+import { Suspense } from 'react';
+
+import { getCurrentUser } from '@/lib/session';
 
 import { LoginForm } from './_components/LoginForm';
…
 /* Component */
 export default function LoginPage() {
+  // Render
+  return (
+    <Suspense>
+      <LoginContent />
+    </Suspense>
+  );
+}
+
+// Braucht die Session, deshalb getrennt von der Seite in einer Suspense-Grenze
+async function LoginContent() {
+  // Schon angemeldet: Formular überspringen
+  if (await getCurrentUser()) redirect('/destinations');
+
   /* Render */
   return (
```

</p>
</details>

## Lösung vergleichen

Zeigt alle Änderungen dieser Aufgabe:

```bash
git diff origin/solution-14-login-und-registrierung-implementieren origin/solution-15-benutzerbezogene-navigation-erstellen
```
