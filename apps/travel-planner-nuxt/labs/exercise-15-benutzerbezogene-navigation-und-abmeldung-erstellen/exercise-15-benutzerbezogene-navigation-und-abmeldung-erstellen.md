- [15. Benutzerbezogene Navigation und Abmeldung erstellen](#15-benutzerbezogene-navigation-und-abmeldung-erstellen)
  - [15.1 Navigation anpassen](#151-navigation-anpassen)
  - [15.2 Abmelden](#152-abmelden)

Bearbeitungszeit: 20 Minuten

The solution branch for the whole lab is `solution-15-benutzerbezogene-navigation-und-abmeldung-erstellen`

# 15. Benutzerbezogene Navigation und Abmeldung erstellen

In dieser Aufgabe zeigt die Kopfzeile, wer angemeldet ist. Angemeldete Benutzer bekommen ein Menü, in dem sie sich abmelden.

**Ausgangslage**

- Registrierung und Anmeldung funktionieren. Die Kopfzeile zeigt aber immer „Anmelden“ und „Registrieren“.
- Kopieren Sie den Inhalt von `files` aus dem Lab-Ordner in Ihr Projekt. Neu ist die Komponente `UserMenu`. Das Abmelden fehlt noch (`TODO`).

## 15.1 Navigation anpassen

1. Lesen Sie in `AppHeader` die Sitzung mit `useUserSession`.
2. Zeigen Sie je nach Anmeldung:
   - **Gäste:** „Anmelden“ und „Registrieren“, neben „Meine Wishlist“ den Hinweis „Login nötig“
   - **Angemeldete Benutzer:** „+ Ziel hinzufügen“ und `UserMenu`
3. Begrüßen Sie den Benutzer auf der Wishlist-Seite mit seinem Vornamen.
4. Erstellen Sie den Endpunkt `GET /api/auth/me`. Er liefert den angemeldeten Benutzer oder den Status 401.

**Akzeptanzkriterien**

- [ ] Nach der Anmeldung wechselt die Kopfzeile ohne Neuladen der Seite.
- [ ] Laden Sie die Seite neu, blitzen „Anmelden“ und „Registrieren“ nicht kurz auf.
- [ ] `/api/auth/me` liefert im privaten Fenster den Status 401.

**Hinweise**

- Der Server kennt das Cookie schon beim Rendern. Deshalb stimmt die Kopfzeile im ersten HTML.
- `requireUserSession(event)` liefert die Sitzung und antwortet ohne Anmeldung selbst mit 401.
- Ausgeblendete Buttons sind kein Schutz. Seiten und Daten sichern Sie in den Aufgaben 16 und 17.
- Dokumentation: [Nuxt Auth Utils](https://nuxt.com/modules/auth-utils)

<details>
<summary>Show solution</summary>
<p>

**/server/api/auth/me.get.ts**

```ts
/* Imports */
import { defineHandler } from 'nuxt/server';

/* Handler */
export default defineHandler(async (event) => {
  const { user } = await requireUserSession(event);
  return user;
});
```

**/app/components/AppHeader.vue**

```diff
 <script setup lang="ts">
 /* Composables */
 const { brand } = useAppConfig();
+const { loggedIn, user } = useUserSession();
 const { ids: comparisonIds } = useComparison();

 /* State */
…
               @click="navigate"
             >
               Meine Wishlist
+              <span
+                v-if="!loggedIn"
+                class="ml-1.5 rounded bg-shell px-1.5 py-0.5 font-mono text-[10px] text-ink-mute"
+              >
+                Login nötig
+              </span>
             </a>
           </NuxtLink>
           <button
…
         >
           <span aria-hidden="true">✦ </span>KI-Vorschläge
         </button>
+        <template v-if="loggedIn && user">
           <button
             type="button"
             class="btn-primary cursor-pointer"
…
             @success="navigateTo('/wishlist')"
             @close="isAddDialogOpen = false"
           />
+          <UserMenu :user="user" />
+        </template>
+        <template v-else>
           <NuxtLink
             to="/login"
             class="btn-ghost"
…
           >
             Registrieren
           </NuxtLink>
+        </template>
       </div>
     </div>
   </header>
```

**/app/pages/(main)/(protected)/wishlist.vue**

```diff
 useHead({ title: 'Meine Wishlist' });
 const route = useRoute();
 const router = useRouter();
+const { user } = useUserSession();

 /* Data */
 const { data: entries, status, refresh } = await useWishlist();
…
         Meine Wishlist
       </h1>
       <p class="mt-2 text-[15px] text-ink-soft">
-        Hier sammelst du deine Reiseziele.
+        Hallo {{ user?.firstName }}, hier sammelst du deine Reiseziele.
       </p>
     </header>

```

</p>
</details>

## 15.2 Abmelden

1. Erstellen Sie den Endpunkt `POST /api/auth/logout`. Er löscht die Sitzung.
2. Vervollständigen Sie `handleLogout` in `UserMenu`. Nach dem Abmelden sieht der Benutzer den Katalog.

**Akzeptanzkriterien**

- [ ] Nach dem Abmelden zeigt die Kopfzeile wieder „Anmelden“ und „Registrieren“.
- [ ] Auch nach dem Neuladen bleibt der Benutzer abgemeldet.
- [ ] Mit `curl -i http://localhost:3000/api/auth/logout` lässt sich niemand abmelden: Der Status ist nicht 200.

**Hinweise**

- Abmelden ändert etwas und gehört deshalb zu `POST`. Ein Link oder ein Bild auf einer fremden Seite könnte `GET` ungewollt aufrufen.
- Im Browser genügt `clear()` aus `useUserSession`. Die Funktion löscht die Sitzung auf dem Server und im Browser. Den eigenen Endpunkt brauchen Clients ohne Browser.
- Wechseln Sie zuerst zum Katalog und löschen Sie danach die Sitzung. Sonst verliert die Wishlist-Seite ihren Benutzer, während sie noch sichtbar ist.

<details>
<summary>Show solution</summary>
<p>

**/server/api/auth/logout.post.ts**

```ts
/* Imports */
import { defineHandler } from 'nuxt/server';

/* Handler */
export default defineHandler(async (event) => {
  await clearUserSession(event);
  return { loggedOut: true };
});
```

**/app/components/UserMenu.vue**

```diff
 <script setup lang="ts">
-/** UserMenu – Avatar mit Aufklappmenü für angemeldete Benutzer (Name, Wishlist, Abmelden). */
-
 /* Imports */
 import type { User } from '#auth-utils';

…
  */
 async function handleLogout() {
   close();
-  // TODO: zum Katalog wechseln, danach die Sitzung löschen
-  console.log(clearSession);
+  await navigateTo('/destinations');
+  await clearSession();
 }

 function handleKeyDown(event: KeyboardEvent) {
```

</p>
</details>

## Lösung vergleichen

Zeigt alle Änderungen dieser Aufgabe:

```bash
git diff origin/solution-14-registrierung-und-anmeldung-implementieren origin/solution-15-benutzerbezogene-navigation-und-abmeldung-erstellen
```
