- [16. Persönlichen Bereich des Travel Planners schützen](#16-persönlichen-bereich-des-travel-planners-schützen)
  - [16.1 Proxy einrichten](#161-proxy-einrichten)
  - [16.2 Nach der Anmeldung zurückkehren](#162-nach-der-anmeldung-zurückkehren)

Bearbeitungszeit: 30 Minuten

The solution branch for the whole lab is `solution-16-persoenlichen-bereich-des-travel-planners-schuetzen`

# 16. Persönlichen Bereich des Travel Planners schützen

In dieser Aufgabe schützen Sie den persönlichen Bereich an zwei Stellen: früh im Proxy und verbindlich auf dem Server. Nach dem Login geht es zur gewünschten Seite zurück.

**Ausgangslage**

- `verifySession()` schützt die Wishlist-Seite und die Server Actions.
- Gäste landen beim Aufruf von `/wishlist` auf `/login`, kommen danach aber immer zum Katalog.

## 16.1 Proxy einrichten

1. Erstellen Sie `src/proxy.ts`. Der Proxy läuft vor jeder Anfrage an `/wishlist` und alle Seiten darunter.
2. Er liest das Session-Cookie und entschlüsselt es. Ohne gültige Session leitet er zu `/login?redirect=…` weiter. Der Parameter enthält Pfad und Suchparameter der gewünschten Seite.
3. Der Proxy fragt **nicht** die Datenbank ab.

**Akzeptanzkriterien**

- [ ] Rufen Sie `/wishlist?search=kyoto` ohne Anmeldung auf, landen Sie auf `/login?redirect=%2Fwishlist%3Fsearch%3Dkyoto`.
- [ ] Der Katalog ist weiterhin ohne Anmeldung erreichbar.
- [ ] Die Ausgabe von `pnpm build` enthält `ƒ Proxy (Middleware)`.

**Hinweise**

- `matcher: ['/wishlist/:path*']` gilt für `/wishlist` und alles darunter.
- Bis Next.js 15 hieß die Datei `middleware.ts`. In älteren Anleitungen finden Sie noch diesen Namen.
- Der Proxy ist nur eine Vorprüfung. Er merkt zum Beispiel nicht, wenn ein Benutzer gelöscht wurde. Deshalb bleibt `verifySession` in jeder Seite und jeder Action.
- Ein Layout eignet sich nicht für die Prüfung. Es wird beim Wechsel zwischen Unterseiten nicht neu ausgeführt.
- Dokumentation: [proxy.js](https://nextjs.org/docs/app/api-reference/file-conventions/proxy)

<details>
<summary>Show solution</summary>
<p>

**/src/proxy.ts**

```ts
/* Imports */
import { type NextRequest, NextResponse } from 'next/server';

import { SESSION_COOKIE } from '@/lib/session';
import { decryptSession } from '@/lib/session-crypto';

/* Proxy */
export function proxy(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  // Ohne SESSION_SECRET liefert decryptSession null – dann gilt niemand als angemeldet
  const session = decryptSession(token, process.env.SESSION_SECRET ?? '');

  if (!session) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('redirect', request.nextUrl.pathname + request.nextUrl.search);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

/* Config */
export const config = {
  // Nur geschützte Seiten; neue Bereiche unter (protected) hier ergänzen
  matcher: ['/wishlist/:path*'],
};
```

</p>
</details>

## 16.2 Nach der Anmeldung zurückkehren

1. Erstellen Sie `src/lib/redirect.ts` mit der Funktion `getRedirectTarget(value)`. Sie erlaubt nur Pfade innerhalb des Travel Planners. Alles andere ergibt `/destinations`.
2. Geben Sie das Ziel aus der Adresse an `LoginForm` und `RegisterForm` weiter. Die Formulare schicken es in einem versteckten Feld mit.
3. Verwenden Sie `getRedirectTarget` in `login` und `register` sowie auf beiden Seiten für bereits angemeldete Benutzer.
4. Behalten Sie das Ziel, wenn jemand zwischen Login und Registrierung wechselt.
5. Geben Sie `verifySession` in der Wishlist-Seite und in den Wishlist-Actions das passende Ziel mit.

**Akzeptanzkriterien**

- [ ] Rufen Sie als Gast `/wishlist?search=kyoto` auf und melden Sie sich an, landen Sie wieder dort.
- [ ] Merken Sie als Gast ein Reiseziel aus einem gefilterten Katalog, sind die Filter nach dem Login noch gesetzt.
- [ ] `/login?redirect=https://example.com` und `/login?redirect=//example.com` führen nach dem Login zum Katalog.

**Hinweise**

- Ohne die Prüfung könnte jemand einen Link verschicken, der nach dem echten Login auf eine gefälschte Seite führt. Das nennt man Open Redirect.
- Browser behandeln `//example.com` und `/\example.com` wie eine fremde Adresse. Ein Test auf `/` am Anfang reicht deshalb nicht.
- Ein versteckter Wert im Formular ist nicht vertrauenswürdig. Prüfen Sie ihn in der Action, nicht nur auf der Seite.
- Dokumentation: [OWASP: Unvalidated Redirects](https://cheatsheetseries.owasp.org/cheatsheets/Unvalidated_Redirects_and_Forwards_Cheat_Sheet.html)

<details>
<summary>Show solution</summary>
<p>

**/src/lib/redirect.ts**

```ts
/* Constants */

/** Ziel, wenn kein (gültiges) Umleitungsziel angegeben ist. */
export const DEFAULT_REDIRECT = '/destinations';

/* Functions */

/**
 * Liefert ein sicheres Umleitungsziel.
 *
 * @param value - Wert aus `?redirect=` bzw. dem Formular
 * @returns Interner Pfad, sonst {@link DEFAULT_REDIRECT}
 */
export function getRedirectTarget(value: unknown): string {
  if (typeof value !== 'string') return DEFAULT_REDIRECT;
  // Nur „/pfad“, nicht „//fremde-seite.de“ oder „/\fremde-seite.de“ (Browser werten beides als Host)
  if (!value.startsWith('/') || value.startsWith('//') || value.startsWith('/\\')) {
    return DEFAULT_REDIRECT;
  }
  return value;
}
```

**/src/actions/auth.actions.ts**

```diff
 
 import { hashPassword, verifyPassword } from '@/lib/password';
+import { getRedirectTarget } from '@/lib/redirect';
 import { createSession, deleteSession } from '@/lib/session';
 import { loginSchema, registerSchema } from '@/schemas/auth.schema';
…
   await createSession(user.id, { remember });
   // redirect wirft intern – deshalb außerhalb von try/catch
-  redirect('/destinations');
+  redirect(getRedirectTarget(formData.get('redirect')));
 }
 
…
   await createSession(user.id, { remember: false });
   // redirect wirft intern – deshalb außerhalb von try/catch
-  redirect('/destinations');
+  redirect(getRedirectTarget(formData.get('redirect')));
 }
 
```

**/src/app/(auth)/login/page.tsx**

```diff
 import { Suspense } from 'react';
 
+import { getRedirectTarget } from '@/lib/redirect';
 import { getCurrentUser } from '@/lib/session';
 
…
 };
 
+/* Props */
+interface LoginPageProps {
+  /** Suchparameter; `redirect` ist das Ziel nach dem Login. */
+  searchParams: Promise<{ redirect?: string | string[] }>;
+}
+
 /* Component */
-export default function LoginPage() {
-  // Render
+export default function LoginPage({ searchParams }: LoginPageProps) {
+  /* Render */
   return (
     <Suspense>
-      <LoginContent />
+      <LoginContent searchParams={searchParams} />
     </Suspense>
   );
 }
 
-// Braucht die Session, deshalb getrennt von der Seite in einer Suspense-Grenze
-async function LoginContent() {
+/** Braucht Adresse und Session, deshalb getrennt von der Seite in einer Suspense-Grenze. */
+async function LoginContent({ searchParams }: LoginPageProps) {
+  /* Daten */
+  const { redirect: redirectParam } = await searchParams;
+  const redirectTo = typeof redirectParam === 'string' ? redirectParam : undefined;
   // Schon angemeldet: Formular überspringen
-  if (await getCurrentUser()) redirect('/destinations');
+  if (await getCurrentUser()) redirect(getRedirectTarget(redirectTo));
 
   /* Render */
…
           Noch kein Konto?{' '}
           <Link
-            href="/register"
+            // Umleitungsziel beim Wechsel zur Registrierung behalten
+            href={redirectTo ? `/register?redirect=${encodeURIComponent(redirectTo)}` : '/register'}
             className="focus-ring rounded text-coral underline decoration-coral/40 underline-offset-4"
           >
…
       </div>
 
-      <LoginForm />
+      <LoginForm redirectTo={redirectTo} />
     </>
   );
```

**/src/app/(auth)/login/_components/LoginForm.tsx** (`RegisterForm` und die Seite `/register` entsprechend)

```diff
 import { PasswordField } from '@/components/ui/PasswordField';
 
+/* Props */
+export interface LoginFormProps {
+  /** Seite, auf die nach dem Login weitergeleitet wird (aus `?redirect=`). */
+  redirectTo?: string;
+}
+
 /* Component */
-export function LoginForm() {
+export function LoginForm({ redirectTo }: LoginFormProps) {
   /* Hooks (Formular) */
   const [state, formAction, isPending] = useActionState<LoginState, FormData>(login, {});
…
     <form action={formAction} className="flex flex-col gap-6">
       <FormError message={state.error} />
+
+      {redirectTo && <input type="hidden" name="redirect" value={redirectTo} />}
 
       <InputField
```

**/src/actions/wishlist.actions.ts**

```diff
   destinationId: number,
 ): Promise<WishlistActionResult> {
-  const { userId } = await verifySession();
+  const { userId } = await verifySession('/destinations');
 
   try {
…
  */
 export async function removeWishlistEntry(id: number): Promise<WishlistActionResult> {
-  const { userId } = await verifySession();
+  const { userId } = await verifySession('/wishlist');
 
   try {
…
   input: WishlistFormInput,
 ): Promise<WishlistFormState> {
-  const { userId } = await verifySession();
+  const { userId } = await verifySession('/wishlist');
 
   const parsed = wishlistFormSchema.safeParse(input);
…
   input: WishlistFormInput,
 ): Promise<WishlistFormState> {
-  const { userId } = await verifySession();
+  const { userId } = await verifySession('/wishlist');
 
   const parsed = wishlistFormSchema.safeParse(input);
```

**/src/app/(main)/(protected)/wishlist/page.tsx**

```diff
 export default async function WishlistPage({ searchParams }: WishlistPageProps) {
   /* Daten */
-  const { userId, user } = await verifySession();
+  const { userId, user } = await verifySession('/wishlist');
   const [entries, params] = await Promise.all([getWishlist(userId), searchParams]);
 
```

</p>
</details>

## Lösung vergleichen

Zeigt alle Änderungen dieser Aufgabe:

```bash
git diff origin/solution-15-benutzerbezogene-navigation-erstellen origin/solution-16-persoenlichen-bereich-des-travel-planners-schuetzen
```
