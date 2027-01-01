- [1. Grundgerüst des Travel Planners erstellen](#1-grundgerüst-des-travel-planners-erstellen)
  - [1.1 Layout einbinden](#11-layout-einbinden)
  - [1.2 Startseite und Katalogseite anlegen](#12-startseite-und-katalogseite-anlegen)

Bearbeitungszeit: 25 Minuten

The solution branch for the whole lab is `solution-1-grundgeruest-des-travel-planners-erstellen`

# 1. Grundgerüst des Travel Planners erstellen

In dieser Aufgabe legen Sie den Seitenrahmen des Travel Planners und die ersten beiden Routen an.

**Ausgangslage**

- Sie haben das Projekt aus GitHub geklont, `pnpm install` ausgeführt und arbeiten auf dem Branch `main`.
- `app/app.vue` zeigt unter <http://localhost:3000> nur die Überschrift „Travel Planner“.
- Die Kopfzeile `AppHeader` liegt unter `app/components`. Ihre Buttons haben noch keine Funktion. In den nächsten Aufgaben ersetzen Sie einen nach dem anderen.
- Es fehlen die Ordner `app/layouts` und `app/pages`.

Starten Sie den Entwicklungsserver mit `pnpm dev`.

## 1.1 Layout einbinden

1. Erstellen Sie das Layout `app/layouts/default.vue`:
   - Oben steht die Kopfzeile `AppHeader`.
   - Darunter steht ein `<main>`-Element mit dem Inhalt der Seite.
   - Der Inhaltsbereich füllt mindestens die Höhe des Fensters.
2. Ersetzen Sie in `app/app.vue` die Überschrift durch `NuxtLayout` und `NuxtPage`. `UApp` bleibt außen herum stehen.

**Akzeptanzkriterien**

- [ ] `app.vue` enthält keinen eigenen Seiteninhalt mehr.
- [ ] `AppHeader` wird ohne `import` verwendet.

Solange es keine Seiten gibt, bleibt der Inhaltsbereich leer, und das Terminal kann einen Hinweis dazu zeigen. Das Ergebnis sehen Sie nach Teilaufgabe 1.2.

**Hinweise**

- Das Layout gibt den Seiteninhalt mit `<slot />` aus.
- Nuxt importiert Komponenten aus `app/components` automatisch. Der Dateiname ist der Name der Komponente.
- Legen Sie den Ordner `app/pages` zum ersten Mal an, erkennt Nuxt ihn manchmal erst nach einem Neustart von `pnpm dev`.
- Dokumentation: [Layouts](https://nuxt.com/docs/4.x/directory-structure/app/layouts), [Automatische Importe](https://nuxt.com/docs/4.x/guide/concepts/auto-imports)

<details>
<summary>Show solution</summary>
<p>

**/app/app.vue**

```diff
     :locale="de"
     :toaster="null"
   >
-    <h1 class="page-container py-10 font-display text-4xl">
-      Travel Planner
-    </h1>
+    <NuxtLayout>
+      <NuxtPage />
+    </NuxtLayout>
   </UApp>
 </template>
```

**/app/layouts/default.vue**

```vue
<script setup lang="ts">
</script>

<template>
  <div class="flex min-h-screen flex-col">
    <!-- Sprunglink für Tastaturnutzer: erst bei Fokus sichtbar -->
    <a
      href="#main-content"
      class="btn-primary sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50"
    >
      Zum Inhalt springen
    </a>

    <AppHeader />

    <main
      id="main-content"
      class="flex-1"
    >
      <slot />
    </main>
  </div>
</template>
```

</p>
</details>

## 1.2 Startseite und Katalogseite anlegen

1. Erstellen Sie die Katalogseite unter `/destinations`. Sie enthält vorerst nur die Überschrift „Ziele entdecken“.
2. Legen Sie die Datei in der Route Group `(main)` ab: `app/pages/(main)/destinations/index.vue`.
3. Erstellen Sie die Startseite `app/pages/index.vue`. Sie leitet auf `/destinations` weiter.

**Akzeptanzkriterien**

- [ ] <http://localhost:3000> führt zu `/destinations`.
- [ ] Die Seite zeigt die Kopfzeile und die Überschrift „Ziele entdecken“.
- [ ] In der Kopfzeile ist „Ziele entdecken“ unterstrichen.
- [ ] In der Konsole des Browsers steht keine Warnung.

**Hinweise**

- Die Klammern in `(main)` kennzeichnen eine Route Group. Sie erscheint nicht in der Adresse. In Aufgabe 16 schützen Sie mit einer weiteren Gruppe den persönlichen Bereich.
- `definePageMeta` kennt die Option `redirect`. So braucht die Startseite keinen Code im Browser.
- Jede Seite braucht genau ein Wurzelelement im Template, sonst funktionieren Übergänge zwischen Seiten nicht.
- Die Klassen `page-container` und `font-display` stehen in `app/assets/css/styles.css`.
- Dokumentation: [Seiten](https://nuxt.com/docs/4.x/directory-structure/app/pages), [definePageMeta](https://nuxt.com/docs/4.x/api/utils/define-page-meta)

<details>
<summary>Show solution</summary>
<p>

**/app/pages/(main)/destinations/index.vue**

```vue
<script setup lang="ts">
</script>

<template>
  <section class="page-container py-10">
    <h1 class="mb-8 font-display text-4xl">
      Ziele entdecken
    </h1>
  </section>
</template>
```

**/app/pages/index.vue**

```vue
<script setup lang="ts">
/**
 * Startseite `/` – leitet auf den Katalog `/destinations` weiter.
 *
 * @remarks
 * `redirect` in `definePageMeta` leitet weiter, bevor die Seite rendert – beim
 * Server-Rendern mit einer echten HTTP-Weiterleitung.
 */

definePageMeta({
  redirect: '/destinations',
});
</script>

<template>
  <div />
</template>
```

</p>
</details>

## Lösung vergleichen

Zeigt alle Änderungen dieser Aufgabe:

```bash
git diff origin/main origin/solution-1-grundgeruest-des-travel-planners-erstellen
```
