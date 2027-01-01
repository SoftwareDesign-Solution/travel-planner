- [8. Ladezustände und Fehlerseiten implementieren](#8-ladezustände-und-fehlerseiten-implementieren)
  - [8.1 Ladezustand und Fehler im Katalog anzeigen](#81-ladezustand-und-fehler-im-katalog-anzeigen)
  - [8.2 Unbekannte Reiseziele melden](#82-unbekannte-reiseziele-melden)
  - [8.3 Globale Fehlerseite erstellen](#83-globale-fehlerseite-erstellen)

Bearbeitungszeit: 25 Minuten

The solution branch for the whole lab is `solution-8-ladezustaende-und-fehlerseiten-implementieren`

# 8. Ladezustände und Fehlerseiten implementieren

In dieser Aufgabe behandeln Sie, was beim Laden passieren kann: Die Daten sind noch unterwegs, der Server antwortet mit einem Fehler, oder es gibt das Gesuchte nicht.

**Ausgangslage**

- Katalog und Detailseite laden ihre Daten mit `useFetch`.
- `LoadingState`, `ErrorState` und `EmptyState` liegen unter `app/components`.
- Kopieren Sie den Inhalt von `files` aus dem Lab-Ordner in Ihr Projekt. Neu ist die Komponente `NotFoundState`.

## 8.1 Ladezustand und Fehler im Katalog anzeigen

1. Zeigen Sie im Katalog genau einen dieser Zustände an:
   - Die Daten werden geladen: `LoadingState`
   - Die Anfrage ist fehlgeschlagen: `ErrorState` mit „Erneut versuchen“
   - Es gibt noch keine Reiseziele: `EmptyState`
   - Sonst: Filter und Liste

**Akzeptanzkriterien**

- [ ] Werfen Sie zum Test im Endpunkt `index.get.ts` einen Fehler, zeigt der Katalog „Reiseziele konnten nicht geladen werden“.
- [ ] Entfernen Sie den Fehler wieder und klicken auf „Erneut versuchen“, erscheinen die Ziele ohne Neuladen der Seite.

**Hinweise**

- `useFetch` liefert `status` (`idle`, `pending`, `success`, `error`) und `refresh`.
- Mit `await useFetch(…)` wartet der Seitenwechsel auf die Daten. Den Ladezustand sehen Sie deshalb vor allem nach „Erneut versuchen“.
- Dokumentation: [Status beim Laden](https://nuxt.com/docs/4.x/getting-started/data-fetching)

<details>
<summary>Show solution</summary>
<p>

**/app/pages/(main)/destinations/index.vue**

```diff
 /* Data */
 const {
   data: destinations,
+  status,
+  refresh,
 } = await useFetch('/api/destinations', {
   // Ohne Daten (z. B. nach einem Fehler) eine leere Liste statt `undefined`
   default: () => [],
…
       Ziele entdecken
     </h1>

+    <LoadingState
+      v-if="status === 'pending'"
+      message="Reiseziele werden geladen …"
+    />
+
+    <ErrorState
+      v-else-if="status === 'error'"
+      title="Reiseziele konnten nicht geladen werden"
+      message="Bitte versuche es in einem Moment noch einmal."
+      @retry="refresh()"
+    />
+
+    <EmptyState
+      v-else-if="destinations.length === 0"
+      title="Noch keine Reiseziele"
+      description="Sobald Reiseziele im Katalog stehen, erscheinen sie hier."
+    />
+
+    <template v-else>
       <DestinationFilters
         v-model="filter"
         :available-tags="availableTags"
…
           </DestinationCard>
         </li>
       </ul>
+    </template>
   </section>
 </template>
```

</p>
</details>

## 8.2 Unbekannte Reiseziele melden

1. Unterscheiden Sie auf der Detailseite drei Fälle:
   - Das Reiseziel wird geladen.
   - Es gibt das Reiseziel nicht: `NotFoundState` mit der Meldung „Reiseziel nicht gefunden“.
   - Ein anderer Fehler: `ErrorState`.
2. Senden Sie bei einem unbekannten Reiseziel auch den Status 404.
3. Passen Sie den Seitentitel an.

**Akzeptanzkriterien**

- [ ] `/destinations/gibt-es-nicht` zeigt „Reiseziel nicht gefunden“ und einen Weg zurück zum Katalog.
- [ ] Im Netzwerk-Tab hat die neu geladene Seite den Status 404.
- [ ] Die Kopfzeile bleibt sichtbar.

**Hinweise**

- Den Status der API finden Sie in `error.value?.statusCode`.
- Nur der Server kann den Status der Seite setzen. Prüfen Sie das mit `import.meta.server`.
- Ohne den richtigen Status nehmen Suchmaschinen die Seite als gültig auf.
- Dokumentation: [Fehlerbehandlung](https://nuxt.com/docs/4.x/getting-started/error-handling)

<details>
<summary>Show solution</summary>
<p>

**/app/pages/(main)/destinations/[slug].vue**

```diff
 /* Data */
 const {
   data: destination,
+  status,
+  error,
+  refresh,
 } = await useFetch(() => `/api/destinations/${slug.value}`);

 // lazy: Die Seite wartet nicht auf die ähnlichen Ziele, der Abschnitt erscheint später
…

 /* Computed Properties */
 const details = computed(() => destination.value?.details);
+
+/** Unbekannter Slug: Das ist kein Fehler zum Wiederholen. */
+const isNotFound = computed(() => error.value?.statusCode === 404);

 /** Einträge der Faktenleiste unter der Beschreibung. */
 const facts = computed(() =>
…
 useSeoMeta({
   title: () => {
     if (destination.value) return `${destination.value.title}, ${destination.value.country}`;
-    return undefined;
+    return isNotFound.value ? 'Reiseziel nicht gefunden' : undefined;
   },
   description: () => destination.value?.description,
   ogTitle: () => destination.value?.title,
…
   ogType: 'website',
   twitterCard: 'summary_large_image',
 });
+
+// Beim Server-Rendern den echten Statuscode senden (Suchmaschinen, Tests)
+if (import.meta.server && isNotFound.value) {
+  setResponseStatus(useRequestEvent()!, 404);
+}
 </script>

 <template>
…
     >
       ← Alle Reiseziele
     </NuxtLink>
+
+    <LoadingState
+      v-if="status === 'pending' && !destination"
+      message="Reiseziel wird geladen …"
+    />
+
+    <NotFoundState
+      v-else-if="isNotFound"
+      title="Reiseziel nicht gefunden"
+      :description="`Zu „${slug}“ gibt es kein Reiseziel. Vielleicht hat sich die Adresse geändert.`"
+    />
+
+    <ErrorState
+      v-else-if="status === 'error' && !destination"
+      title="Reiseziel konnte nicht geladen werden"
+      message="Bitte versuche es in einem Moment noch einmal."
+      @retry="refresh()"
+    />

     <article v-if="destination && details">
       <div class="slot relative aspect-[21/9] overflow-hidden rounded-xl border border-line">
```

</p>
</details>

## 8.3 Globale Fehlerseite erstellen

1. Erstellen Sie `app/error.vue`. Die Seite erscheint bei unbekannten Adressen und bei unerwarteten Fehlern.
2. Bei Status 404 zeigt sie „Seite nicht gefunden“, sonst „Etwas ist schiefgelaufen“ mit der Möglichkeit, es noch einmal zu versuchen.
3. Die Fehlerseite verwendet dasselbe Layout wie die übrigen Seiten.

**Akzeptanzkriterien**

- [ ] `/gibt-es-nicht` zeigt „Seite nicht gefunden“ mit Kopfzeile und Status 404.
- [ ] Der Link „Zu allen Reisezielen“ führt von dort zum Katalog.

**Hinweise**

- `error.vue` ersetzt die ganze Anwendung, nicht nur den Seiteninhalt. Sie liegt neben `app.vue`, nicht in `app/pages`, und braucht `NuxtLayout` selbst.
- Zeigen Sie technische Einzelheiten nie im Browser an.
- Dokumentation: [Fehlerseite](https://nuxt.com/docs/4.x/getting-started/error-handling)

<details>
<summary>Show solution</summary>
<p>

**/app/error.vue**

```vue
<script setup lang="ts">
/* Imports */
import type { NuxtError } from '#app';

/* Props */
const props = defineProps<{
  /** Der aufgetretene Fehler mit `statusCode`. */
  error: NuxtError;
}>();

/* Computed Properties */
const isNotFound = computed(() => props.error.statusCode === 404);

/* Composables */
useHead({
  title: () => (isNotFound.value ? 'Seite nicht gefunden' : 'Fehler'),
});
</script>

<template>
  <NuxtLayout>
    <section class="page-container py-10">
      <NotFoundState
        v-if="isNotFound"
        title="Seite nicht gefunden"
        description="Diese Adresse gibt es nicht. Vielleicht hat sich der Link geändert."
      />
      <ErrorState
        v-else
        title="Etwas ist schiefgelaufen"
        message="Bitte versuche es in einem Moment noch einmal."
        @retry="reloadNuxtApp()"
      />
    </section>
  </NuxtLayout>
</template>
```

</p>
</details>

## Lösung vergleichen

Zeigt alle Änderungen dieser Aufgabe:

```bash
git diff origin/solution-7-reiseziele-ueber-die-rest-api-laden origin/solution-8-ladezustaende-und-fehlerseiten-implementieren
```
