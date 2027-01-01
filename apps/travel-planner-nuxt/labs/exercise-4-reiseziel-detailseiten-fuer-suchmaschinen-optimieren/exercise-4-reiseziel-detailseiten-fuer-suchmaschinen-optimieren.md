- [4. Reiseziel-Detailseiten für Suchmaschinen optimieren](#4-reiseziel-detailseiten-für-suchmaschinen-optimieren)
  - [4.1 Seitentitel vergeben](#41-seitentitel-vergeben)
  - [4.2 Beschreibung und Vorschaukarte ergänzen](#42-beschreibung-und-vorschaukarte-ergänzen)

Bearbeitungszeit: 25 Minuten

The solution branch for the whole lab is `solution-4-reiseziel-detailseiten-fuer-suchmaschinen-optimieren`

# 4. Reiseziel-Detailseiten für Suchmaschinen optimieren

In dieser Aufgabe geben Sie jeder Seite einen eigenen Titel. Detailseiten bekommen außerdem eine Beschreibung und eine Vorschaukarte für soziale Netzwerke.

**Ausgangslage**

- Alle Seiten haben bisher denselben oder keinen Titel.
- Der Name der Anwendung steht in `app/app.config.ts` unter `brand.name`.

## 4.1 Seitentitel vergeben

1. Legen Sie in `app/app.vue` eine Vorlage für alle Seitentitel fest: „Ziele entdecken · Travel Planner“. Ohne eigenen Titel erscheint nur „Travel Planner“.
2. Geben Sie der Katalogseite den Titel „Ziele entdecken“.
3. Der Titel einer Detailseite besteht aus Ort und Land.

**Akzeptanzkriterien**

- [ ] Der Tab zeigt auf `/destinations` „Ziele entdecken · Travel Planner“.
- [ ] `/destinations/kyoto-jp` hat den Titel „Kyoto, Japan · Travel Planner“.
- [ ] Der Titel wechselt auch, wenn Sie über Links navigieren.

**Hinweise**

- Die Vorlage ist eine Funktion. In der `nuxt.config.ts` sind dafür keine Funktionen erlaubt, deshalb steht sie in `app.vue`.
- Übergeben Sie den Titel der Detailseite als Funktion. Nur dann ändert er sich mit dem Reiseziel.
- Dokumentation: [SEO und Meta-Angaben](https://nuxt.com/docs/4.x/getting-started/seo-meta)

<details>
<summary>Show solution</summary>
<p>

**/app/app.vue**

```diff
 <script setup lang="ts">
 /* Imports */
 import { de } from '@nuxt/ui/locale';
+
+/* Composables */
+const { brand } = useAppConfig();
+
+// Vorlage für alle Seitentitel: „Ziele entdecken · Travel Planner“
+useHead({
+  titleTemplate: (title) => (title ? `${title} · ${brand.name}` : brand.name),
+});
 </script>

 <template>
```

**/app/pages/(main)/destinations/[slug].vue**

```diff
       ]
     : [],
 );
+
+/* SEO */
+useHead({
+  title: () =>
+    destination.value && `${destination.value.title}, ${destination.value.country}`,
+});
 </script>

 <template>
```

**/app/pages/(main)/destinations/index.vue**

```diff
 import { destinationSchema } from '#shared/schemas/destination.schema';
 import data from '~~/server/db/seed/destinations.json';

+/* Composables */
+useHead({ title: 'Ziele entdecken' });
 const route = useRoute();
 const router = useRouter();

```

</p>
</details>

## 4.2 Beschreibung und Vorschaukarte ergänzen

1. Ersetzen Sie auf der Detailseite `useHead` durch `useSeoMeta`.
2. Ergänzen Sie die Beschreibung des Reiseziels, Titel, Beschreibung und Bild für Open Graph sowie eine große Karte für X (`summary_large_image`).

**Akzeptanzkriterien**

- [ ] Im Seitenquelltext von `/destinations/lissabon-pt` stehen `og:title`, `og:description` und `og:image`.
- [ ] Die Werte ändern sich mit dem Reiseziel.
- [ ] `/destinations` enthält kein `og:image` eines Reiseziels, auch nicht nach dem Zurücknavigieren.

**Hinweise**

- Suchmaschinen und soziale Netzwerke lesen oft nur das HTML vom Server. Prüfen Sie deshalb den Seitenquelltext, nicht die Entwicklertools.
- `og:image` braucht eine vollständige Adresse mit `https://`. Die Bilder der Reiseziele haben sie schon.
- Dokumentation: [useSeoMeta](https://nuxt.com/docs/4.x/api/composables/use-seo-meta), [Open Graph](https://ogp.me)

<details>
<summary>Show solution</summary>
<p>

**/app/pages/(main)/destinations/[slug].vue**

```diff
 );

 /* SEO */
-useHead({
-  title: () =>
-    destination.value && `${destination.value.title}, ${destination.value.country}`,
+useSeoMeta({
+  title: () => {
+    if (destination.value) return `${destination.value.title}, ${destination.value.country}`;
+    return undefined;
+  },
+  description: () => destination.value?.description,
+  ogTitle: () => destination.value?.title,
+  ogDescription: () => destination.value?.description,
+  ogImage: () => destination.value?.imageUrl,
+  ogType: 'website',
+  twitterCard: 'summary_large_image',
 });
 </script>

```

</p>
</details>

## Lösung vergleichen

Zeigt alle Änderungen dieser Aufgabe:

```bash
git diff origin/solution-3-rendering-strategien-fuer-reiseziele-konfigurieren origin/solution-4-reiseziel-detailseiten-fuer-suchmaschinen-optimieren
```
