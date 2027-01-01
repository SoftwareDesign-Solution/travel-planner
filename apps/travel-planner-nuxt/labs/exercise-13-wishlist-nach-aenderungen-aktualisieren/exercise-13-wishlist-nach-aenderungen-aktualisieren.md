- [13. Wishlist nach Änderungen aktualisieren](#13-wishlist-nach-änderungen-aktualisieren)
  - [13.1 Wishlist gemeinsam nutzen](#131-wishlist-gemeinsam-nutzen)
  - [13.2 Nach Änderungen neu laden](#132-nach-änderungen-neu-laden)
  - [13.3 Katalog auf dem Server zwischenspeichern](#133-katalog-auf-dem-server-zwischenspeichern)

Bearbeitungszeit: 20 Minuten

The solution branch for the whole lab is `solution-13-wishlist-nach-aenderungen-aktualisieren`

# 13. Wishlist nach Änderungen aktualisieren

In dieser Aufgabe sorgen Sie dafür, dass alle Seiten nach einer Änderung denselben Stand zeigen. Außerdem entlasten Sie die Datenbank beim Katalog.

**Ausgangslage**

- Legen Sie auf `/wishlist` ein eigenes Ziel an, erscheint es erst nach dem Neuladen.
- Katalog, Detailseite und Wishlist laden `/api/wishlist` jeweils selbst mit `useFetch`.

## 13.1 Wishlist gemeinsam nutzen

1. Erstellen Sie das Composable `app/composables/useWishlist.ts`. Es lädt die Wishlist mit `useAsyncData` unter dem Schlüssel `wishlist`.
2. Verwenden Sie es auf allen drei Seiten statt `useFetch('/api/wishlist')`.

**Akzeptanzkriterien**

- [ ] `/api/wishlist` wird nur noch an einer Stelle geladen.
- [ ] Merken, Löschen und Filtern funktionieren wie vorher.

**Hinweise**

- Alle Aufrufe mit demselben Schlüssel teilen sich Daten, Status und Fehler.
- `useFetch` erzeugt den Schlüssel selbst. Um die Daten von anderer Stelle aus neu zu laden, brauchen Sie einen Schlüssel, den Sie kennen.
- Dokumentation: [useAsyncData](https://nuxt.com/docs/4.x/api/composables/use-async-data)

<details>
<summary>Show solution</summary>
<p>

**/app/composables/useWishlist.ts**

```ts
/**
 * @returns Wishlist (leer ohne Daten), Status und `refresh`
 */
export function useWishlist() {
  return useAsyncData('wishlist', () => $fetch('/api/wishlist'), { default: () => [] });
}
```

**/app/pages/(main)/(protected)/wishlist.vue**

```diff
 const router = useRouter();

 /* Data */
-const { data: entries, status, refresh } = await useFetch('/api/wishlist', {
-  default: () => [],
-});
+const { data: entries, status, refresh } = await useWishlist();

 /* State */

```

**/app/pages/(main)/destinations/[slug].vue**

```diff
   () => `/api/destinations/${slug.value}/similar`,
   { lazy: true, default: () => [] },
 );
-const { data: wishlist, refresh: refreshWishlist } = await useFetch('/api/wishlist', {
-  default: () => [],
-});
+const { data: wishlist, refresh: refreshWishlist } = await useWishlist();

 /* State */

```

**/app/pages/(main)/destinations/index.vue**

```diff
   // Ohne Daten (z. B. nach einem Fehler) eine leere Liste statt `undefined`
   default: () => [],
 });
-const { data: wishlist, refresh: refreshWishlist } = await useFetch('/api/wishlist', {
-  default: () => [],
-});
+const { data: wishlist, refresh: refreshWishlist } = await useWishlist();

 /* State */

```

</p>
</details>

## 13.2 Nach Änderungen neu laden

1. Laden Sie die Wishlist nach dem Anlegen und nach dem Bearbeiten in den beiden Dialogen neu.

**Akzeptanzkriterien**

- [ ] Ein neues Ziel erscheint auf `/wishlist`, ohne dass Sie die Seite neu laden.
- [ ] Ein geänderter Titel erscheint sofort auf der Karte.
- [ ] Der Dialog schließt sich erst, wenn die neuen Daten da sind.

**Hinweise**

- Die Dialoge kennen die Seite nicht, auf der sie geöffnet sind. `refreshNuxtData('wishlist')` lädt alle Daten mit diesem Schlüssel neu.
- Dokumentation: [refreshNuxtData](https://nuxt.com/docs/4.x/api/utils/refresh-nuxt-data)

<details>
<summary>Show solution</summary>
<p>

**/app/components/AddWishlistEntryDialog.vue**

```diff
   formError.value = null;
   try {
     await $fetch('/api/wishlist', { method: 'POST', body: values });
+    await refreshNuxtData('wishlist');
     emit('success');
     emit('close');
   } catch (error) {
```

**/app/components/EditWishlistEntryDialog.vue**

```diff
   formError.value = null;
   try {
     await $fetch(`/api/wishlist/${props.entry.id}`, { method: 'PUT', body: values });
+    await refreshNuxtData('wishlist');
     emit('close');
   } catch (error) {
     formError.value = toServerErrorMessage(error);
```

</p>
</details>

## 13.3 Katalog auf dem Server zwischenspeichern

Der Katalog ist für alle Besucher gleich und ändert sich selten. Trotzdem fragt jede Anfrage die Datenbank.

1. Legen Sie in der `nuxt.config.ts` eine Route Rule für `/api/destinations` an. Die Antwort gilt 60 Sekunden und wird danach im Hintergrund erneuert.
2. Erstellen Sie einen Build und starten Sie ihn mit `pnpm preview`. Ändern Sie in Drizzle Studio einen Preis und rufen Sie `/api/destinations` mehrmals auf.
3. Überlegen Sie: Warum darf `/api/wishlist` keine solche Regel bekommen?

**Akzeptanzkriterien**

- [ ] Der neue Preis erscheint frühestens nach 60 Sekunden.
- [ ] Die Antwort enthält die Kopfzeile `cache-control` mit `s-maxage=60`.
- [ ] Neue Einträge in der Wishlist erscheinen weiterhin sofort.

**Hinweise**

- `swr` steht für „stale-while-revalidate“: Die erste Anfrage nach Ablauf bekommt noch die alte Antwort, die nächste die neue.
- Der Zwischenspeicher liegt im Arbeitsspeicher des Servers. Ein Neustart leert ihn.
- Dokumentation: [Route Rules](https://nuxt.com/docs/4.x/guide/concepts/rendering)

<details>
<summary>Show solution</summary>
<p>

**/nuxt.config.ts**

```diff
   // Nur auf dem Server lesbar; die Werte kommen aus der .env (NUXT_DATABASE_URL, …)
   runtimeConfig: {
     databaseUrl: '',
+  },
+  routeRules: {
+    // Öffentlicher Katalog: 60 Sekunden aus dem Zwischenspeicher, danach im Hintergrund erneuern
+    '/api/destinations': {
+      swr: 60,
+    },
   },
   compatibilityDate: '2026-12-01',
   typescript: {
```

Die Wishlist ist persönlich. Der Zwischenspeicher unterscheidet nicht zwischen Benutzern: Wer zuerst fragt, dessen Einträge sähen danach alle.

</p>
</details>

## Lösung vergleichen

Zeigt alle Änderungen dieser Aufgabe:

```bash
git diff origin/solution-12-formular-fuer-eigene-ziele-mit-validierung-erstellen origin/solution-13-wishlist-nach-aenderungen-aktualisieren
```
