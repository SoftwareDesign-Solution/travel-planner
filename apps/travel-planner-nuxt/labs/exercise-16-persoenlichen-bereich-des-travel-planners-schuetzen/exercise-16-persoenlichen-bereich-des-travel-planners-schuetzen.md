- [16. Persönlichen Bereich des Travel Planners schützen](#16-persönlichen-bereich-des-travel-planners-schützen)
  - [16.1 Seiten mit einer Middleware schützen](#161-seiten-mit-einer-middleware-schützen)
  - [16.2 Nach der Anmeldung zurückkehren](#162-nach-der-anmeldung-zurückkehren)

Bearbeitungszeit: 20 Minuten

The solution branch for the whole lab is `solution-16-persoenlichen-bereich-des-travel-planners-schuetzen`

# 16. Persönlichen Bereich des Travel Planners schützen

In dieser Aufgabe leiten Sie Gäste zum Login, wenn sie eine persönliche Seite öffnen. Nach der Anmeldung kommen sie dorthin zurück.

**Ausgangslage**

- `wishlist.vue` liegt in der Route Group `(protected)`. Trotzdem kann jeder `/wishlist` öffnen.
- Login und Registrierung führen immer zum Katalog.

## 16.1 Seiten mit einer Middleware schützen

1. Erstellen Sie die Middleware `app/middleware/auth.global.ts`. Sie prüft vor jedem Seitenwechsel:
   - Gehört die Seite zur Gruppe `protected`? Wenn nicht, passiert nichts.
   - Ist der Benutzer angemeldet? Wenn nicht, führt sie zu `/login`.
2. Geben Sie die gewünschte Adresse als `redirect` mit, einschließlich der Filter.

**Akzeptanzkriterien**

- [ ] `/wishlist?season=Sommer` führt im privaten Fenster zum Login. Die Adresse enthält `redirect`.
- [ ] Das gilt beim Klick auf den Link und beim direkten Aufruf.
- [ ] Katalog und Detailseiten bleiben für Gäste erreichbar.

**Hinweise**

- Das Suffix `.global` führt die Middleware für alle Seiten aus. Neue Seiten in `(protected)` sind damit automatisch geschützt, niemand kann es vergessen.
- Nuxt schreibt die Namen der Route Groups in `to.meta.groups`.
- `to.fullPath` enthält auch die Suchparameter.
- Die Middleware schützt nur **Seiten**. `/api/wishlist` antwortet weiterhin jedem. Das ändern Sie in Aufgabe 17.
- Dokumentation: [Middleware](https://nuxt.com/docs/4.x/directory-structure/app/middleware), [navigateTo](https://nuxt.com/docs/4.x/api/utils/navigate-to)

<details>
<summary>Show solution</summary>
<p>

**/app/middleware/auth.global.ts**

```ts
export default defineNuxtRouteMiddleware((to) => {
  if (!to.meta.groups?.includes('protected')) return;

  const { loggedIn } = useUserSession();
  if (loggedIn.value) return;

  // `fullPath` enthält Query und Hash
  return navigateTo({ path: '/login', query: { redirect: to.fullPath } });
});
```

</p>
</details>

## 16.2 Nach der Anmeldung zurückkehren

1. Erstellen Sie `app/utils/redirect.ts` mit der Funktion `getRedirectTarget(wert)`. Sie liefert nur Adressen innerhalb des Travel Planners, sonst `/destinations`.
2. Verwenden Sie die Funktion nach Login und Registrierung.
3. Behalten Sie das Ziel, wenn der Benutzer vom Login zur Registrierung wechselt.
4. Klickt ein Gast im Katalog oder auf einer Detailseite auf „+ Zur Wishlist“, führen Sie ihn ebenfalls zum Login.

**Akzeptanzkriterien**

- [ ] Nach der Anmeldung öffnet sich `/wishlist?season=Sommer`, wenn der Gast dort war.
- [ ] `/login?redirect=https://example.com` und `/login?redirect=//example.com` führen nach der Anmeldung zum Katalog.
- [ ] Ein Gast kommt nach dem Klick auf „+ Zur Wishlist“ mit denselben Filtern in den Katalog zurück.

**Hinweise**

- Ohne diese Prüfung könnte ein Link auf Ihre echte Login-Seite nach der Anmeldung zu einer gefälschten Seite führen. Das heißt „Open Redirect“.
- Browser lesen `//example.com` und `/\example.com` als fremde Adresse. Ein Test auf den ersten Schrägstrich genügt deshalb nicht.
- Dokumentation: [OWASP: Unvalidated Redirects](https://cheatsheetseries.owasp.org/cheatsheets/Unvalidated_Redirects_and_Forwards_Cheat_Sheet.html)

<details>
<summary>Show solution</summary>
<p>

**/app/pages/(auth)/login.vue**

```diff

 /* Composables */
 useHead({ title: 'Anmelden' });
+const route = useRoute();
 const { loggedIn, fetch: fetchSession } = useUserSession();
 const { register, handleSubmit, formState } = useForm({
   schema: loginSchema,
…
 /* Computed Properties */

 /** Ziel nach Erfolg. */
-const redirectTo = ref('/destinations');
+const redirectTo = computed(() => getRedirectTarget(route.query.redirect));
 const errors = computed(() => formState.value.errors);
 const isSubmitting = computed(() => formState.value.isSubmitting);

…
       </h1>
       <p class="mt-3 text-[15px] text-ink-soft">
         Noch kein Konto?
+        <!-- Umleitungsziel beim Wechsel zwischen Login und Registrierung behalten -->
         <NuxtLink
-          to="/register"
+          :to="{ path: '/register', query: route.query }"
           class="focus-ring rounded text-coral underline decoration-coral/40 underline-offset-4"
         >
           Jetzt registrieren
```

**/app/pages/(auth)/register.vue**

```diff

 /* Composables */
 useHead({ title: 'Konto erstellen' });
+const route = useRoute();
 const { loggedIn, fetch: fetchSession } = useUserSession();
 const { register, handleSubmit, formState, watch } = useForm({
   schema: registerSchema,
…
 /* Computed Properties */

 /** Ziel nach Erfolg. */
-const redirectTo = ref('/destinations');
+const redirectTo = computed(() => getRedirectTarget(route.query.redirect));
 const errors = computed(() => formState.value.errors);
 const isSubmitting = computed(() => formState.value.isSubmitting);
 const strength = computed(() => passwordStrength(password.value ?? ''));
…
       </h1>
       <p class="mt-3 text-[15px] text-ink-soft">
         Schon dabei?
+        <!-- Umleitungsziel beim Wechsel zwischen Login und Registrierung behalten -->
         <NuxtLink
-          to="/login"
+          :to="{ path: '/login', query: route.query }"
           class="focus-ring rounded text-coral underline decoration-coral/40 underline-offset-4"
         >
           Zum Login
```

**/app/pages/(main)/destinations/[slug].vue**

```diff
 /* Composables */
 const route = useRoute();
 const slug = computed(() => String(route.params.slug));
+const { loggedIn } = useUserSession();

 /* Data */
 const {
…
 async function handleAddToWishlist() {
   const destinationId = destination.value?.id;
   if (!destinationId) return;
+  // Gäste gehen zum Login und kommen danach hierher zurück
+  if (!loggedIn.value) {
+    await navigateTo({ path: '/login', query: { redirect: route.fullPath } });
+    return;
+  }

   wishlistError.value = null;
   isAdding.value = true;
```

**/app/pages/(main)/destinations/index.vue**

```diff
 useHead({ title: 'Ziele entdecken' });
 const route = useRoute();
 const router = useRouter();
+const { loggedIn } = useUserSession();

 /* Data */
 const {
…

 /** Merkt ein Reiseziel und lädt die Wishlist neu. */
 async function handleAddToWishlist(destinationId: number) {
+  // Gäste gehen zum Login und kommen danach mit denselben Filtern zurück
+  if (!loggedIn.value) {
+    await navigateTo({ path: '/login', query: { redirect: route.fullPath } });
+    return;
+  }
+
   wishlistError.value = null;
   pendingIds.value = [...pendingIds.value, destinationId];
   try {
```

**/app/utils/redirect.ts**

```ts
/* Constants */

/** Ziel, wenn kein (gültiges) Umleitungsziel angegeben ist. */
export const DEFAULT_REDIRECT = '/destinations';

/* Functions */

/**
 * Liefert ein sicheres Umleitungsziel.
 *
 * @param value - Wert aus `route.query.redirect`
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

</p>
</details>

## Lösung vergleichen

Zeigt alle Änderungen dieser Aufgabe:

```bash
git diff origin/solution-15-benutzerbezogene-navigation-und-abmeldung-erstellen origin/solution-16-persoenlichen-bereich-des-travel-planners-schuetzen
```
